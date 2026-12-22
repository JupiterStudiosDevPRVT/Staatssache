import { PARTIES } from '../data/parties.js';
import { REGIONS } from '../data/regions.js';
import { SECRET_OBJECTIVES } from '../data/objectives.js';
import { STAT_KEYS, STAT_META, PHASES } from './gameState.js';
import {
    getPartyById,
    getLawById,
    getEventById,
    getCurrentPlayer,
    getPlayerById,
    computeEffectiveLaw,
    calculateRoundIncome
} from './rules.js';
import { calculateFinalScores } from './scoring.js';

export function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((el) => {
        el.classList.toggle('active', el.id === `screen-${screenId}`);
    });
}

export function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.add('hidden'), 2600);
}

export function openModal(html) {
    const backdrop = document.getElementById('modal-backdrop');
    const content = document.getElementById('modal-content');
    content.innerHTML = html;
    backdrop.classList.remove('hidden');
}

export function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
}

export function renderSetupPlayers(playerCount, currentConfigs) {
    const list = document.getElementById('players-setup-list');
    document.getElementById('player-count-label').textContent = String(playerCount);
    list.innerHTML = '';

    for (let i = 0; i < playerCount; i++) {
        const cfg = currentConfigs[i] || {
            name: `Spieler ${i + 1}`,
            partyId: PARTIES[i % PARTIES.length].id
        };
        const row = document.createElement('div');
        row.className = 'player-setup-row';

        const optionsHtml = PARTIES.map(
            (p) =>
                `<option value="${p.id}" ${p.id === cfg.partyId ? 'selected' : ''}>${p.symbol} ${p.name}</option>`
        ).join('');

        row.innerHTML = `
            <input type="text" class="input-field setup-name" data-idx="${i}" value="${cfg.name}" placeholder="Name" maxlength="18" />
            <select class="select-field setup-party" data-idx="${i}">${optionsHtml}</select>
        `;
        list.appendChild(row);
    }
}

export function renderGame(state, handlers) {
    if (!state) return;

    if (state.gameOver || state.phase === 'gameover') {
        renderGameOver(state, handlers);
        showScreen('gameover');
        return;
    }

    // HUD
    document.getElementById('hud-round').textContent = `Runde ${state.round}/${state.maxRounds}`;
    const phaseMeta = PHASES.find((p) => p.id === state.phase);
    document.getElementById('hud-phase').textContent = phaseMeta ? phaseMeta.label : state.phase;
    document.getElementById('hud-budget').textContent = String(state.budget);

    const agendaBadge = document.getElementById('badge-agenda');
    if (state.agenda.length > 0) {
        agendaBadge.textContent = String(state.agenda.length);
        agendaBadge.classList.remove('hidden');
    } else {
        agendaBadge.classList.add('hidden');
    }

    renderActiveBanner(state, handlers);
    renderStatsStrip(state);
    renderPhaseCard(state, handlers);
    renderNovaraMap(state, handlers);
    renderLawsTab(state, handlers);
    renderParliamentTab(state, handlers);
    renderLogTab(state);
}

function renderActiveBanner(state, handlers) {
    const banner = document.getElementById('active-player-banner');
    const current = getCurrentPlayer(state);

    if (state.phase === 'actions' && current) {
        const party = getPartyById(current.partyId);
        banner.innerHTML = `
            <div class="player-chip">
                <span class="party-dot" style="background:${party.color}"></span>
                <span>${party.symbol} ${current.name} (${party.name})</span>
            </div>
            <div class="resource-pills">
                <span class="res-pill">⚡ ${current.ap} AP</span>
                <span class="res-pill">⭐ ${current.influence}/5 Einfluss</span>
                <button id="btn-secret-goal" class="btn btn-sm btn-ghost">🔒 Ziel</button>
            </div>
        `;
        document.getElementById('btn-secret-goal').onclick = () => handlers.onShowSecretGoal(current);
    } else if (state.phase === 'voting') {
        const voterId = state.turnOrder[state.currentVotePlayerPos];
        const voter = getPlayerById(state, voterId);
        const party = voter ? getPartyById(voter.partyId) : null;
        banner.innerHTML = `
            <div class="player-chip">
                <span>🗳️ Abstimmung:</span>
                ${party ? `<span class="party-dot" style="background:${party.color}"></span><strong>${voter.name}</strong>` : ''}
            </div>
            <span class="res-pill">Gesetz ${state.currentVoteIndex + 1}/${state.agenda.length}</span>
        `;
    } else {
        const startP = state.players[state.startPlayerIndex];
        const startParty = getPartyById(startP.partyId);
        banner.innerHTML = `
            <div class="player-chip">
                <span>Startpartei:</span>
                <span class="party-dot" style="background:${startParty.color}"></span>
                <strong>${startP.name} (${startParty.name})</strong>
            </div>
            ${state.crises.length > 0 ? `<span class="res-pill" style="color:#fca5a5">⚠️ ${state.crises.length} Krise(n)</span>` : ''}
        `;
    }
}

function renderStatsStrip(state) {
    const strip = document.getElementById('stats-strip');
    strip.innerHTML = STAT_KEYS.map((key) => {
        const meta = STAT_META[key];
        const val = state.stats[key];
        const isCrisis = val <= 2;
        return `
            <div class="stat-box ${isCrisis ? 'crisis' : ''}">
                <div class="stat-head"><span>${meta.icon}</span><span>${meta.label}</span></div>
                <div class="stat-val">${val}</div>
                <div class="stat-bar">
                    <div class="stat-bar-fill" style="width:${val * 10}%; background:${isCrisis ? '#ef4444' : meta.color}"></div>
                </div>
            </div>
        `;
    }).join('');
}

function renderPhaseCard(state, handlers) {
    const card = document.getElementById('phase-action-card');

    if (state.phase === 'event') {
        const ev = getEventById(state.currentEventId);
        const crisisExtra = state.crises.length >= 2 && !state.familyMode ? 1 : 0;
        const costA = (ev.optionA.costHp || 0) + (ev.optionA.costHp > 0 ? crisisExtra : 0);
        const costB = (ev.optionB.costHp || 0) + (ev.optionB.costHp > 0 ? crisisExtra : 0);

        if (!state.eventResolved) {
            card.innerHTML = `
                <h3>📰 Ereignis: ${ev.title}</h3>
                <p class="law-meta">${ev.description}</p>
                ${crisisExtra ? '<p class="tag" style="color:#fca5a5">⚠️ 2+ Krisen aktiv: HP-Kosten +1</p>' : ''}
                <div class="law-actions" style="flex-direction:column; margin-top:10px;">
                    <button id="btn-ev-a" class="btn btn-primary full-width" ${costA > state.budget ? 'disabled' : ''}>
                        Option A: ${ev.optionA.label} (${ev.optionA.summary})
                    </button>
                    <button id="btn-ev-b" class="btn btn-secondary full-width" ${costB > state.budget ? 'disabled' : ''}>
                        Option B: ${ev.optionB.label} (${ev.optionB.summary})
                    </button>
                </div>
            `;
            document.getElementById('btn-ev-a').onclick = () => handlers.onResolveEvent('A');
            document.getElementById('btn-ev-b').onclick = () => handlers.onResolveEvent('B');
        } else {
            card.innerHTML = `
                <h3>✅ Ereignis „${ev.title}“ geklärt</h3>
                <p class="law-meta">Weiter zur Haushaltsphase.</p>
                <button id="btn-to-budget" class="btn btn-gold full-width">💰 Haushalt berechnen</button>
            `;
            document.getElementById('btn-to-budget').onclick = () => handlers.onAdvanceBudget();
        }
        return;
    }

    if (state.phase === 'budget') {
        const nextIncome = calculateRoundIncome(state);
        card.innerHTML = `
            <h3>💰 Haushaltsphase abgeschlossen</h3>
            <p class="law-meta">Aktueller Staatshaushalt: <strong>${state.budget} HP</strong> (Einkommensniveau: +${nextIncome} HP bei aktuellem Wohlstand).</p>
            <button id="btn-start-actions" class="btn btn-gold full-width">▶ Spielerzüge starten</button>
        `;
        document.getElementById('btn-start-actions').onclick = () => handlers.onStartActions();
        return;
    }

    if (state.phase === 'actions') {
        const player = getCurrentPlayer(state);
        const party = getPartyById(player.partyId);

        if (state.needsHandoff) {
            card.innerHTML = `
                <h3>📱 Gerät weitergeben an: ${player.name}</h3>
                <p class="law-meta">${party.symbol} <strong>${party.name}</strong> · Fähigkeit: ${party.abilityDesc}</p>
                <button id="btn-confirm-handoff" class="btn btn-gold full-width">✓ Ich bin ${player.name} – Zug starten</button>
            `;
            document.getElementById('btn-confirm-handoff').onclick = () => handlers.onConfirmHandoff();
            return;
        }

        card.innerHTML = `
            <div class="row-between">
                <h3>🎯 Zug von ${player.name}</h3>
                <span class="tag">${party.abilityName}</span>
            </div>
            <p class="law-meta">${party.abilityDesc}</p>
            <div class="action-grid">
                <button id="act-visit" class="btn action-btn">
                    <span>🗺️ Region besuchen</span>
                    <small>${player.partyId === 'freiraum' && !player.abilityUsedRound ? '0 AP (Fähigkeit)' : '1 AP'} · +1 Zustimmung</small>
                </button>
                <button id="act-pr" class="btn action-btn">
                    <span>📢 Öffentlichkeitsarbeit</span>
                    <small>1 AP · +1 Einfluss</small>
                </button>
                <button id="act-law" class="btn action-btn">
                    <span>📜 Gesetz einbringen</span>
                    <small>1 AP · Auf Tagesordnung</small>
                </button>
                <button id="act-amend" class="btn action-btn">
                    <span>✏️ Änderungsantrag</span>
                    <small>1 AP + 1 Einfluss</small>
                </button>
                <button id="act-negotiate" class="btn action-btn">
                    <span>🤝 Verhandeln</span>
                    <small>${player.partyId === 'buergerbund' && !player.abilityUsedRound ? '0 AP (Fähigkeit)' : '1 AP'} · Koalition</small>
                </button>
                <button id="act-crisis" class="btn action-btn" ${state.crises.length === 0 ? 'disabled' : ''}>
                    <span>🚨 Krisenmaßnahme</span>
                    <small>2 AP · Krise +1</small>
                </button>
            </div>
            <button id="btn-end-turn" class="btn btn-gold full-width" style="margin-top:10px;">
                ⏭️ Zug beenden (${player.ap} AP übrig)
            </button>
        `;

        document.getElementById('act-visit').onclick = () => handlers.onOpenVisitModal();
        document.getElementById('act-pr').onclick = () => handlers.onPublicRelations();
        document.getElementById('act-law').onclick = () => handlers.onSwitchTab('laws');
        document.getElementById('act-amend').onclick = () => handlers.onSwitchTab('laws');
        document.getElementById('act-negotiate').onclick = () => handlers.onOpenNegotiateModal();
        document.getElementById('act-crisis').onclick = () => handlers.onOpenCrisisModal();
        document.getElementById('btn-end-turn').onclick = () => handlers.onEndTurn();
        return;
    }

    if (state.phase === 'voting') {
        const agendaItem = state.agenda[state.currentVoteIndex];
        const eff = computeEffectiveLaw(state, agendaItem);
        const voterId = state.turnOrder[state.currentVotePlayerPos];
        const voter = getPlayerById(state, voterId);
        const voterParty = getPartyById(voter.partyId);

        card.innerHTML = `
            <h3>🗳️ Abstimmung: ${eff.base.title}</h3>
            <p class="law-meta">Kosten: <strong>${eff.cost} HP</strong> (Verfügbar: ${state.budget} HP) · Wirkung: ${formatEffects(eff.effects)}</p>
            <p class="law-meta">Stimmabgabe für: <strong style="color:${voterParty.color}">${voterParty.symbol} ${voter.name}</strong></p>
            <div class="law-actions">
                <button id="vote-yes" class="btn btn-success" style="flex:1">👍 Ja</button>
                <button id="vote-no" class="btn btn-danger" style="flex:1">👎 Nein</button>
                <button id="vote-abstain" class="btn btn-secondary" style="flex:1">✋ Enthaltung</button>
            </div>
        `;
        document.getElementById('vote-yes').onclick = () => handlers.onCastVote('yes');
        document.getElementById('vote-no').onclick = () => handlers.onCastVote('no');
        document.getElementById('vote-abstain').onclick = () => handlers.onCastVote('abstain');
        return;
    }

    if (state.phase === 'evaluation') {
        const isLast = state.round >= state.maxRounds;
        card.innerHTML = `
            <h3>📊 Rundenauswertung (Runde ${state.round})</h3>
            <p class="law-meta">
                ${state.crises.length > 0 ? `Aktive Krisen: ${state.crises.join(', ')}. ` : 'Keine akuten Krisen. '}
                ${state.followUpCosts.length > 0 ? `Offene Folgekosten: ${state.followUpCosts.length}.` : ''}
            </p>
            <button id="btn-next-round" class="btn btn-gold full-width">
                ${isLast ? '🏆 Endauswertung anzeigen' : `➡️ Weiter zu Runde ${state.round + 1}`}
            </button>
        `;
        document.getElementById('btn-next-round').onclick = () => handlers.onNextRound();
    }
}

function renderNovaraMap(state, handlers) {
    const map = document.getElementById('novara-map');
    map.innerHTML = `
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M 24 22 L 50 44 L 74 24 M 28 66 L 50 44 L 76 64 M 24 22 L 28 66 M 74 24 L 76 64"
                  stroke="rgba(226, 183, 106, 0.25)" stroke-width="0.9" stroke-dasharray="2 2" fill="none" />
        </svg>
    `;

    for (const region of REGIONS) {
        const node = document.createElement('button');
        node.type = 'button';
        node.className = 'region-node';
        node.style.left = `${region.mapPos.x}%`;
        node.style.top = `${region.mapPos.y}%`;

        const pips = state.players
            .filter((p) => (p.support[region.id] || 0) > 0)
            .map((p) => {
                const party = getPartyById(p.partyId);
                return `<span class="support-pip" style="background:${party.color}">${party.shortName} ${p.support[region.id]}</span>`;
            })
            .join('');

        node.innerHTML = `
            <div class="region-title"><span>${region.icon}</span><span>${region.name}</span></div>
            <div class="region-markers">${pips || '<span class="tag">Neutral</span>'}</div>
        `;
        node.onclick = () => handlers.onOpenRegionDetail(region);
        map.appendChild(node);
    }
}

function renderLawsTab(state, handlers) {
    const container = document.getElementById('laws-container');
    const isActionPhase = state.phase === 'actions' && !state.needsHandoff;
    const current = getCurrentPlayer(state);

    let html = '';

    if (state.agenda.length > 0) {
        html += `<h3>🗳️ Tagesordnung dieser Runde (${state.agenda.length})</h3>`;
        for (const item of state.agenda) {
            const eff = computeEffectiveLaw(state, item);
            const proposer = getPlayerById(state, item.proposerId);
            const canAmend =
                isActionPhase &&
                current &&
                current.ap >= 1 &&
                current.influence >= 1 &&
                !item.amendmentsApplied.some((a) => a.playerId === current.id);

            const amendButtons = canAmend
                ? (eff.base.amendments || [])
                      .filter((am) => !item.amendmentsApplied.some((a) => a.amendmentId === am.id))
                      .map(
                          (am) =>
                              `<button class="btn btn-sm btn-secondary btn-amend" data-law="${eff.base.id}" data-amend="${am.id}">✏️ ${am.label}</button>`
                      )
                      .join('')
                : '';

            html += `
                <div class="law-card on-agenda">
                    <div class="law-top">
                        <h4 class="law-title">${eff.base.title}</h4>
                        <span class="cost-badge">${eff.cost} HP</span>
                    </div>
                    <div class="law-meta">Eingebracht von <strong>${proposer?.name || '?'}</strong> · Wirkung: ${formatEffects(eff.effects)}</div>
                    <div class="law-meta">Regionen: ${eff.regions.join(', ')}</div>
                    ${amendButtons ? `<div class="law-actions">${amendButtons}</div>` : ''}
                </div>
            `;
        }
    }

    html += `<h3>📜 Offene Gesetzesvorschläge</h3>`;
    for (const lawId of state.openLaws) {
        const law = getLawById(lawId);
        const alreadyOnAgenda = state.agenda.some((a) => a.lawId === lawId);
        const canPropose = isActionPhase && !alreadyOnAgenda && current && current.ap >= 1;

        html += `
            <div class="law-card">
                <div class="law-top">
                    <h4 class="law-title">${law.title}</h4>
                    <span class="cost-badge">${law.cost} HP</span>
                </div>
                <div class="law-meta">${law.description}</div>
                <div class="law-meta"><strong>Wirkung:</strong> ${formatEffects(law.immediateEffects)} · <strong>Hinweis:</strong> ${law.sideEffectText}</div>
                <div class="law-meta"><strong>Regionen:</strong> ${law.regionalEffects.join(', ')}</div>
                <div class="law-actions">
                    <button class="btn btn-sm btn-primary btn-propose" data-law="${law.id}" ${canPropose ? '' : 'disabled'}>
                        ${alreadyOnAgenda ? '✓ Auf Tagesordnung' : '📥 Einbringen (1 AP)'}
                    </button>
                </div>
            </div>
        `;
    }

    container.innerHTML = html;

    container.querySelectorAll('.btn-propose').forEach((btn) => {
        btn.onclick = () => handlers.onProposeLaw(btn.dataset.law);
    });
    container.querySelectorAll('.btn-amend').forEach((btn) => {
        btn.onclick = () => handlers.onAmendLaw(btn.dataset.law, btn.dataset.amend);
    });
}

function renderParliamentTab(state, handlers) {
    const container = document.getElementById('parliament-container');
    const current = getCurrentPlayer(state);
    const neutralSeats = 100 - state.players.reduce((sum, p) => sum + p.seats, 0);

    const partiesHtml = state.players
        .map((p) => {
            const party = getPartyById(p.partyId);
            return `
            <div class="law-card" style="border-left: 4px solid ${party.color}">
                <div class="law-top">
                    <h4 class="law-title">${party.symbol} ${p.name} (${party.name})</h4>
                    <span class="tag">${p.seats} Sitze</span>
                </div>
                <div class="law-meta">Einfluss: <strong>${p.influence}/5</strong> · Gesetze: ${p.lawsParticipated}</div>
                <div class="law-meta"><strong>Öffentliches Ziel:</strong> ${party.publicGoal.description}</div>
            </div>
        `;
        })
        .join('');

    const activeContracts = state.contracts.filter((c) => c.status === 'active');
    const contractsHtml =
        activeContracts.length === 0
            ? '<p class="law-meta">Aktuell keine aktiven Koalitionsverträge.</p>'
            : activeContracts
                  .map((c) => {
                      const pA = getPlayerById(state, c.partyAId);
                      const pB = getPlayerById(state, c.partyBId);
                      const canCancel =
                          state.phase === 'actions' &&
                          current &&
                          (current.id === c.partyAId || current.id === c.partyBId) &&
                          current.influence >= 1;
                      return `
                        <div class="law-card">
                            <div class="law-top">
                                <h4 class="law-title">🤝 ${pA?.name} &amp; ${pB?.name}</h4>
                                <span class="tag">Bis Runde ${c.expiresRound}</span>
                            </div>
                            <div class="law-meta">${c.rewardText}</div>
                            ${canCancel ? `<button class="btn btn-sm btn-danger btn-cancel-contract" data-id="${c.id}">Offen kündigen (-1 Einfluss)</button>` : ''}
                        </div>
                    `;
                  })
                  .join('');

    container.innerHTML = `
        <div class="board-surface card-pad">
            <h3>🏛️ Sitzverteilung &amp; Parteien</h3>
            <p class="law-meta">Neutrale Abgeordnete: ${neutralSeats} Sitze (enthalten sich bei Abstimmungen).</p>
            <div class="party-grid">${partiesHtml}</div>
        </div>
        <div class="board-surface card-pad">
            <h3>🤝 Koalitionsverträge</h3>
            ${contractsHtml}
        </div>
    `;

    container.querySelectorAll('.btn-cancel-contract').forEach((btn) => {
        btn.onclick = () => handlers.onCancelContract(btn.dataset.id);
    });
}

function renderLogTab(state) {
    const list = document.getElementById('game-log-list');
    list.innerHTML = state.log.map((entry) => `<li>${entry}</li>`).join('');
}

function renderGameOver(state, handlers) {
    const container = document.getElementById('gameover-content');
    const result = calculateFinalScores(state);

    if (result.collapsed) {
        container.innerHTML = `
            <h2>💥 Gemeinsame Niederlage</h2>
            <p class="law-meta">${result.collapseReason}</p>
            <p class="law-meta">Die Republik Novara ist in Runde ${state.round} handlungsunfähig geworden. Niemand gewinnt die Partie.</p>
            <button id="btn-gameover-menu" class="btn btn-gold full-width">Zurück zum Hauptmenü</button>
        `;
    } else {
        const winnerNames = result.winners.map((w) => `${w.party.symbol} ${w.playerName}`).join(' & ');
        const rowsHtml = result.rankings
            .map(
                (r, idx) => `
                <div class="law-card" style="border-left: 4px solid ${r.party.color}">
                    <div class="law-top">
                        <h4 class="law-title">#${idx + 1} ${r.party.symbol} ${r.playerName} (${r.party.name})</h4>
                        <span class="cost-badge">${r.total} MP</span>
                    </div>
                    <div class="law-meta">
                        Geheimes Ziel (${r.breakdown.secret.title}): +${r.breakdown.secret.points} ·
                        Öffentliches Ziel: +${r.breakdown.public.points} ·
                        Regionen: +${r.breakdown.regions.points} ·
                        Gesetze: +${r.breakdown.laws.points} ·
                        Krise: +${r.breakdown.crisis.points} ·
                        Koalition: +${r.breakdown.contracts.points}
                    </div>
                </div>
            `
            )
            .join('');

        container.innerHTML = `
            <h2>🏆 Wahlsieg: ${winnerNames}</h2>
            <p class="law-meta">Endstand nach ${state.maxRounds} Runden in der Republik Novara:</p>
            <div class="party-grid">${rowsHtml}</div>
            <button id="btn-gameover-menu" class="btn btn-gold full-width">Zurück zum Hauptmenü</button>
        `;
    }

    document.getElementById('btn-gameover-menu').onclick = () => handlers.onBackToMenu();
}

export function formatEffects(effects) {
    if (!effects || Object.keys(effects).length === 0) return 'Keine direkte Änderung';
    return Object.entries(effects)
        .filter(([, v]) => v !== 0)
        .map(([k, v]) => `${STAT_META[k]?.label || k} ${v > 0 ? `+${v}` : v}`)
        .join(', ');
}

export function getSecretObjectiveText(objectiveId) {
    const obj = SECRET_OBJECTIVES.find((o) => o.id === objectiveId);
    return obj ? `<strong>${obj.title}</strong><br/>${obj.description}` : '';
}
