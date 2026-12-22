import { PARTIES } from '../data/parties.js';
import { REGIONS } from '../data/regions.js';
import { createInitialGameState, STAT_META } from './gameState.js';
import {
    saveGameState,
    loadGameState,
    hasSavedGame,
    clearSavedGame,
    loadSettings,
    saveSettings
} from './storage.js';
import { getCurrentPlayer, getLawById, getPartyById } from './rules.js';
import {
    actionVisitRegion,
    actionPublicRelations,
    actionProposeLaw,
    actionAmendLaw,
    actionCrisisMeasure
} from './actions.js';
import { createCoalitionContract, cancelContract } from './negotiations.js';
import { castVote } from './voting.js';
import {
    resolveCurrentEvent,
    advanceFromEventToBudget,
    startActionPhase,
    endPlayerTurn,
    enterEvaluationPhase,
    advanceToNextRound
} from './turnManager.js';
import {
    showScreen,
    showToast,
    openModal,
    closeModal,
    renderSetupPlayers,
    renderGame,
    getSecretObjectiveText
} from './ui.js';

let state = null;
let settings = loadSettings();

// Setup-Konfiguration
let setupRounds = 6;
let setupPlayerCount = 4;
let setupPlayers = PARTIES.slice(0, 6).map((p, idx) => ({
    name: `Spieler ${idx + 1}`,
    partyId: p.id
}));

function refreshMenuSaveButton() {
    const btnContinue = document.getElementById('btn-continue-game');
    const preview = document.getElementById('save-preview');
    if (hasSavedGame()) {
        const saved = loadGameState();
        btnContinue.classList.remove('hidden');
        preview.classList.remove('hidden');
        preview.textContent = `Gespeicherte Partie: Runde ${saved.round}/${saved.maxRounds} · ${saved.players.length} Parteien`;
    } else {
        btnContinue.classList.add('hidden');
        preview.classList.add('hidden');
    }
}

function persistAndRender() {
    if (state) {
        saveGameState(state);
        renderGame(state, handlers);
    }
}

function switchTab(tabId) {
    document.querySelectorAll('.nav-tab').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-view').forEach((view) => {
        view.classList.toggle('active', view.id === `tab-${tabId}`);
    });
}

const handlers = {
    onResolveEvent(optionKey) {
        const res = resolveCurrentEvent(state, optionKey);
        showToast(res.message);
        persistAndRender();
    },
    onAdvanceBudget() {
        advanceFromEventToBudget(state);
        persistAndRender();
    },
    onStartActions() {
        startActionPhase(state);
        if (!settings.hotseatPrivacyScreen) {
            state.needsHandoff = false;
        }
        persistAndRender();
    },
    onConfirmHandoff() {
        state.needsHandoff = false;
        persistAndRender();
    },
    onShowSecretGoal(player) {
        const party = getPartyById(player.partyId);
        openModal(`
            <h3>🔒 Geheimes Parteiziel</h3>
            <p class="law-meta">${party.symbol} <strong>${player.name}</strong> (${party.name})</p>
            <div class="law-card">${getSecretObjectiveText(player.secretObjectiveId)}</div>
            <p class="law-meta">Bei Erfüllung am Spielende: <strong>+5 Mandatspunkte</strong>.</p>
            <button id="modal-close" class="btn btn-gold full-width">Verbergen</button>
        `);
        document.getElementById('modal-close').onclick = closeModal;
    },
    onOpenRegionDetail(region) {
        const current = getCurrentPlayer(state);
        const canVisit = state.phase === 'actions' && !state.needsHandoff && current;
        const freeVisit = current?.partyId === 'freiraum' && !current.abilityUsedRound;

        const supportRows = state.players
            .map((p) => {
                const party = getPartyById(p.partyId);
                return `<div class="row-between"><span>${party.symbol} ${p.name}</span><strong>${p.support[region.id] || 0} / 3</strong></div>`;
            })
            .join('');

        openModal(`
            <h3>${region.icon} ${region.name}</h3>
            <p class="law-meta">${region.shortDesc}</p>
            <p class="law-meta"><strong>Interessen:</strong> ${region.interests.join(', ')}</p>
            <p class="law-meta"><strong>Typischer Konflikt:</strong> ${region.conflict}</p>
            <div class="law-card">${supportRows}</div>
            ${
                canVisit
                    ? `<button id="btn-modal-visit" class="btn btn-primary full-width">🗺️ Region besuchen (${freeVisit ? '0 AP' : '1 AP'})</button>`
                    : ''
            }
            <button id="modal-close" class="btn btn-ghost full-width">Schließen</button>
        `);

        if (canVisit) {
            document.getElementById('btn-modal-visit').onclick = () => {
                const res = actionVisitRegion(state, region.id);
                showToast(res.message);
                closeModal();
                persistAndRender();
            };
        }
        document.getElementById('modal-close').onclick = closeModal;
    },
    onOpenVisitModal() {
        const buttons = REGIONS.map(
            (r) => `<button class="btn btn-secondary full-width btn-pick-reg" data-id="${r.id}">${r.icon} ${r.name}</button>`
        ).join('');
        openModal(`
            <h3>🗺️ Region besuchen</h3>
            <p class="law-meta">Wähle eine Region für +1 Zustimmung (max. 3):</p>
            ${buttons}
            <button id="modal-close" class="btn btn-ghost full-width">Abbrechen</button>
        `);
        document.querySelectorAll('.btn-pick-reg').forEach((btn) => {
            btn.onclick = () => {
                const res = actionVisitRegion(state, btn.dataset.id);
                showToast(res.message);
                closeModal();
                persistAndRender();
            };
        });
        document.getElementById('modal-close').onclick = closeModal;
    },
    onPublicRelations() {
        const res = actionPublicRelations(state, 'influence');
        showToast(res.message);
        persistAndRender();
    },
    onSwitchTab(tabId) {
        switchTab(tabId);
    },
    onProposeLaw(lawId) {
        const res = actionProposeLaw(state, lawId);
        showToast(res.message);
        persistAndRender();
    },
    onAmendLaw(lawId, amendmentId) {
        const res = actionAmendLaw(state, lawId, amendmentId);
        showToast(res.message);
        persistAndRender();
    },
    onOpenNegotiateModal() {
        const current = getCurrentPlayer(state);
        const others = state.players.filter((p) => p.id !== current.id);
        const partnerOpts = others.map((p) => `<option value="${p.id}">${p.name} (${getPartyById(p.partyId).name})</option>`).join('');
        const lawOpts = state.openLaws
            .map((id) => {
                const l = getLawById(id);
                return `<option value="${id}">${l.title}</option>`;
            })
            .join('');

        let timerSec = 60;
        let timerInterval = null;

        openModal(`
            <div class="row-between">
                <h3>🤝 Koalitionsverhandlung</h3>
                ${settings.negotiationTimer ? `<span id="neg-timer" class="tag">⏱️ 60s</span>` : ''}
            </div>
            <label class="field-label">Koalitionspartner</label>
            <select id="neg-partner" class="select-field">${partnerOpts}</select>
            <label class="field-label">Vertragsart</label>
            <select id="neg-type" class="select-field">
                <option value="law_support">Gemeinsame Gesetzesunterstützung</option>
                <option value="stat_guard">Gemeinsamer Staatswert-Schutz (min. 4)</option>
                <option value="deal_note">Freie politische Vereinbarung</option>
            </select>
            <div id="neg-law-wrap">
                <label class="field-label">Gesetz</label>
                <select id="neg-law" class="select-field">${lawOpts}</select>
            </div>
            <label class="field-label">Notiz / Gegenleistung</label>
            <input id="neg-note" class="input-field" placeholder="z. B. Gegenseitige Unterstützung" maxlength="60" />
            <button id="neg-confirm" class="btn btn-gold full-width">🤝 Vertrag besiegeln</button>
            <button id="modal-close" class="btn btn-ghost full-width">Abbrechen</button>
        `);

        if (settings.negotiationTimer) {
            const timerEl = document.getElementById('neg-timer');
            timerInterval = setInterval(() => {
                timerSec -= 1;
                if (timerEl) timerEl.textContent = `⏱️ ${Math.max(0, timerSec)}s`;
                if (timerSec <= 0) clearInterval(timerInterval);
            }, 1000);
        }

        const closeAndStop = () => {
            if (timerInterval) clearInterval(timerInterval);
            closeModal();
        };

        document.getElementById('neg-confirm').onclick = () => {
            const partnerId = document.getElementById('neg-partner').value;
            const type = document.getElementById('neg-type').value;
            const targetLawId = document.getElementById('neg-law').value;
            const rewardText = document.getElementById('neg-note').value;

            const res = createCoalitionContract(state, {
                partnerId,
                type,
                targetLawId,
                targetStat: 'stabilitaet',
                targetMin: 4,
                rewardText
            });
            showToast(res.message);
            closeAndStop();
            persistAndRender();
        };
        document.getElementById('modal-close').onclick = closeAndStop;
    },
    onCancelContract(contractId) {
        const res = cancelContract(state, contractId);
        showToast(res.message);
        persistAndRender();
    },
    onOpenCrisisModal() {
        const buttons = state.crises
            .map(
                (stat) =>
                    `<button class="btn btn-danger full-width btn-heal-crisis" data-stat="${stat}">${STAT_META[stat].icon} ${STAT_META[stat].label} +1 (2 AP)</button>`
            )
            .join('');
        openModal(`
            <h3>🚨 Krisenmaßnahme</h3>
            <p class="law-meta">Wähle einen kriselnden Staatswert (≤ 2), um ihn sofort zu stabilisieren:</p>
            ${buttons}
            <button id="modal-close" class="btn btn-ghost full-width">Abbrechen</button>
        `);
        document.querySelectorAll('.btn-heal-crisis').forEach((btn) => {
            btn.onclick = () => {
                const res = actionCrisisMeasure(state, btn.dataset.stat);
                showToast(res.message);
                closeModal();
                persistAndRender();
            };
        });
        document.getElementById('modal-close').onclick = closeModal;
    },
    onEndTurn() {
        const current = getCurrentPlayer(state);
        const finish = () => {
            endPlayerTurn(state);
            if (state.phase === 'actions' && !settings.hotseatPrivacyScreen) {
                state.needsHandoff = false;
            }
            persistAndRender();
        };

        if (current && current.ap > 0) {
            openModal(`
                <h3>⏭️ Zug wirklich beenden?</h3>
                <p class="law-meta">Du hast noch <strong>${current.ap} Aktionspunkt(e)</strong> übrig. Nicht genutzte AP verfallen!</p>
                <button id="confirm-end-turn" class="btn btn-gold full-width">Ja, Zug beenden</button>
                <button id="modal-close" class="btn btn-ghost full-width">Weiter spielen</button>
            `);
            document.getElementById('confirm-end-turn').onclick = () => {
                closeModal();
                finish();
            };
            document.getElementById('modal-close').onclick = closeModal;
        } else {
            finish();
        }
    },
    onCastVote(choice) {
        const res = castVote(state, choice);
        if (res.lawFinished && res.resolution) {
            showToast(`${res.resolution.title}: ${res.resolution.passed ? 'Angenommen!' : 'Abgelehnt'}`);
        }
        if (res.allDone && !state.gameOver) {
            enterEvaluationPhase(state);
        }
        persistAndRender();
    },
    onNextRound() {
        advanceToNextRound(state);
        persistAndRender();
    },
    onBackToMenu() {
        clearSavedGame();
        state = null;
        refreshMenuSaveButton();
        showScreen('menu');
    }
};

// Initialisierung & Event-Listener
function init() {
    refreshMenuSaveButton();

    document.getElementById('btn-new-game').onclick = () => {
        renderSetupPlayers(setupPlayerCount, setupPlayers);
        showScreen('setup');
    };

    document.getElementById('btn-continue-game').onclick = () => {
        const loaded = loadGameState();
        if (loaded) {
            state = loaded;
            renderGame(state, handlers);
            showScreen('game');
        }
    };

    document.getElementById('btn-rules').onclick = () => {
        openModal(`
            <h3>📜 Spielregeln (Kurzübersicht)</h3>
            <p class="law-meta"><strong>Ziel:</strong> Sammle die meisten Mandatspunkte durch geheime &amp; öffentliche Ziele, regionale Unterstützung, verabschiedete Gesetze und Vertragstreue.</p>
            <p class="law-meta"><strong>Gemeinsame Niederlage:</strong> Sinkt Vertrauen oder Stabilität auf 0, verlieren alle gemeinsam!</p>
            <p class="law-meta"><strong>Rundenablauf:</strong> 1. Ereignis → 2. Haushalt → 3. Spielerzüge (2 AP, bei 2 Spielern 3 AP) → 4. Abstimmung → 5. Auswertung.</p>
            <button id="modal-close" class="btn btn-gold full-width">Verstanden</button>
        `);
        document.getElementById('modal-close').onclick = closeModal;
    };

    document.getElementById('btn-settings').onclick = () => {
        openModal(`
            <h3>⚙️ Einstellungen</h3>
            <label class="toggle-row">
                <input type="checkbox" id="set-timer" ${settings.negotiationTimer ? 'checked' : ''} />
                <span>60-Sekunden-Verhandlungstimer anzeigen</span>
            </label>
            <label class="toggle-row">
                <input type="checkbox" id="set-privacy" ${settings.hotseatPrivacyScreen ? 'checked' : ''} />
                <span>Hot-Seat-Übergangsbildschirm vor jedem Zug</span>
            </label>
            <button id="set-reset-save" class="btn btn-danger full-width">🗑️ Gespeicherten Spielstand löschen</button>
            <button id="modal-close" class="btn btn-gold full-width">Speichern &amp; Schließen</button>
        `);
        document.getElementById('set-reset-save').onclick = () => {
            clearSavedGame();
            refreshMenuSaveButton();
            showToast('Spielstand gelöscht.');
        };
        document.getElementById('modal-close').onclick = () => {
            settings.negotiationTimer = document.getElementById('set-timer').checked;
            settings.hotseatPrivacyScreen = document.getElementById('set-privacy').checked;
            saveSettings(settings);
            closeModal();
        };
    };

    document.getElementById('btn-about').onclick = () => {
        openModal(`
            <h3>ℹ️ Über STAATSSACHE</h3>
            <p class="law-meta">Ein rundenbasiertes Politik-Brettspiel in der fiktiven Republik Novara für 2–6 Personen im lokalen Hot-Seat-Modus.</p>
            <p class="law-meta">Entwickelt mit HTML5, CSS3 und reinem ES6+ JavaScript – vollständig offline und ohne Server spielbar.</p>
            <button id="modal-close" class="btn btn-gold full-width">Schließen</button>
        `);
        document.getElementById('modal-close').onclick = closeModal;
    };

    document.querySelectorAll('[data-nav="menu"]').forEach((btn) => {
        btn.onclick = () => {
            refreshMenuSaveButton();
            showScreen('menu');
        };
    });

    // Setup-Steuerung
    document.querySelectorAll('#mode-selector .seg-btn').forEach((btn) => {
        btn.onclick = () => {
            document.querySelectorAll('#mode-selector .seg-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            setupRounds = Number(btn.dataset.rounds);
        };
    });

    document.querySelectorAll('#player-count-selector .seg-btn').forEach((btn) => {
        btn.onclick = () => {
            syncSetupInputs();
            document.querySelectorAll('#player-count-selector .seg-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            setupPlayerCount = Number(btn.dataset.count);
            renderSetupPlayers(setupPlayerCount, setupPlayers);
        };
    });

    document.getElementById('btn-randomize-parties').onclick = () => {
        syncSetupInputs();
        const shuffled = [...PARTIES].sort(() => Math.random() - 0.5);
        for (let i = 0; i < setupPlayerCount; i++) {
            setupPlayers[i].partyId = shuffled[i].id;
        }
        renderSetupPlayers(setupPlayerCount, setupPlayers);
    };

    document.getElementById('btn-start-match').onclick = () => {
        syncSetupInputs();
        const chosen = setupPlayers.slice(0, setupPlayerCount);
        const uniqueParties = new Set(chosen.map((p) => p.partyId));
        if (uniqueParties.size < chosen.length) {
            showToast('Jede Partei darf nur einmal gewählt werden!');
            return;
        }
        const familyMode = document.getElementById('setup-family-mode').checked;
        state = createInitialGameState({
            players: chosen,
            maxRounds: setupRounds,
            familyMode
        });
        saveGameState(state);
        switchTab('board');
        renderGame(state, handlers);
        showScreen('game');
    };

    document.getElementById('btn-game-menu').onclick = () => {
        openModal(`
            <h3>☰ Spielmenü</h3>
            <button id="gm-rules" class="btn btn-secondary full-width">📜 Spielregeln</button>
            <button id="gm-save-exit" class="btn btn-gold full-width">💾 Speichern &amp; zum Hauptmenü</button>
            <button id="modal-close" class="btn btn-ghost full-width">Weiterspielen</button>
        `);
        document.getElementById('gm-rules').onclick = () => {
            closeModal();
            document.getElementById('btn-rules').click();
        };
        document.getElementById('gm-save-exit').onclick = () => {
            saveGameState(state);
            closeModal();
            refreshMenuSaveButton();
            showScreen('menu');
        };
        document.getElementById('modal-close').onclick = closeModal;
    };

    document.querySelectorAll('.nav-tab').forEach((btn) => {
        btn.onclick = () => switchTab(btn.dataset.tab);
    });
}

function syncSetupInputs() {
    document.querySelectorAll('.setup-name').forEach((input) => {
        const idx = Number(input.dataset.idx);
        setupPlayers[idx].name = input.value.trim() || `Spieler ${idx + 1}`;
    });
    document.querySelectorAll('.setup-party').forEach((sel) => {
        const idx = Number(sel.dataset.idx);
        setupPlayers[idx].partyId = sel.value;
    });
}

init();
