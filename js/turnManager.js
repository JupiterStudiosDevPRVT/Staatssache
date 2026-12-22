import {
    getEventById,
    getLawById,
    applyStatChanges,
    checkStateCollapse,
    calculateRoundIncome,
    clamp,
    addLog
} from './rules.js';
import { evaluateContractsAtRoundEnd } from './negotiations.js';

/**
 * Phase 1: Ereigniskarte auflösen (Option A oder B).
 */
export function resolveCurrentEvent(state, optionKey) {
    if (state.phase !== 'event' || state.eventResolved) {
        return { ok: false, message: 'Kein offenes Ereignis.' };
    }

    const event = getEventById(state.currentEventId);
    if (!event) return { ok: false, message: 'Ereignis nicht gefunden.' };

    const option = optionKey === 'A' ? event.optionA : event.optionB;
    const extraCrisisCost = state.crises.length >= 2 && !state.familyMode ? 1 : 0;
    const totalHpCost = (option.costHp || 0) + (option.costHp > 0 ? extraCrisisCost : 0);

    if (totalHpCost > 0 && state.budget < totalHpCost) {
        return {
            ok: false,
            message: `Nicht genug Haushaltspunkte (${totalHpCost} HP benötigt, ${state.budget} vorhanden).`
        };
    }

    state.budget = clamp(state.budget - totalHpCost, 0, state.maxBudget);
    applyStatChanges(state, option.effects);

    if (option.nextPlayerApPenalty) {
        state.nextStartPlayerApPenalty = option.nextPlayerApPenalty;
    }

    // Marktforum-Fähigkeit bei wirtschaftsfreundlicher Ereignisoption
    if (option.economicAction) {
        const marktforum = state.players.find((p) => p.partyId === 'marktforum');
        if (marktforum && !marktforum.abilityUsedRound) {
            marktforum.abilityUsedRound = true;
            applyStatChanges(state, { wohlstand: 1 });
        }
    }

    state.eventResolved = true;
    addLog(state, `Ereignis „${event.title}“: ${option.label}.`);
    checkStateCollapse(state);

    return { ok: true, message: `Ereignis gelöst: ${option.summary}` };
}

/**
 * Übergang Phase 1 -> Phase 2 (Haushalt) -> Phase 3 (Spielerzüge).
 */
export function advanceFromEventToBudget(state) {
    if (state.gameOver) return;
    state.phase = 'budget';

    const income = calculateRoundIncome(state);
    let dueCosts = 0;
    const remainingCosts = [];
    for (const fc of state.followUpCosts) {
        if (fc.dueRound <= state.round) {
            dueCosts += fc.amount;
        } else {
            remainingCosts.push(fc);
        }
    }
    state.followUpCosts = remainingCosts;

    const rawBudget = state.budget + income - dueCosts;
    if (rawBudget < 0) {
        state.budget = 0;
        applyStatChanges(state, { stabilitaet: -1 });
        addLog(state, `Haushaltsdefizit! Folgekosten (${dueCosts} HP) nicht voll gedeckt -> Stabilität -1.`);
    } else {
        state.budget = clamp(rawBudget, 0, state.maxBudget);
        addLog(state, `Haushalt: +${income} HP Einnahmen, -${dueCosts} HP Folgekosten -> ${state.budget} HP.`);
    }

    checkStateCollapse(state);
}

/**
 * Startet Phase 3 (Spielerzüge) in Rotationsreihenfolge.
 */
export function startActionPhase(state) {
    if (state.gameOver) return;
    state.phase = 'actions';

    const count = state.players.length;
    const order = [];
    for (let i = 0; i < count; i++) {
        const idx = (state.startPlayerIndex + i) % count;
        const p = state.players[idx];
        p.abilityUsedRound = false;
        order.push(p.id);
    }
    state.turnOrder = order;
    state.currentTurnPos = 0;
    preparePlayerTurn(state, true);
}

function preparePlayerTurn(state, isFirstOfRound = false) {
    const playerId = state.turnOrder[state.currentTurnPos];
    const player = state.players.find((p) => p.id === playerId);
    if (!player) return;

    player.influence = clamp(player.influence + 1, 0, 5);
    let ap = player.maxAp;
    if (isFirstOfRound && state.nextStartPlayerApPenalty > 0) {
        ap = Math.max(1, ap - state.nextStartPlayerApPenalty);
        state.nextStartPlayerApPenalty = 0;
    }
    player.ap = ap;
    state.needsHandoff = true;
}

/**
 * Beendet den Zug des aktuellen Spielers und wechselt zum nächsten oder in Phase 4.
 */
export function endPlayerTurn(state) {
    if (state.phase !== 'actions') return { ok: false };

    if (state.currentTurnPos + 1 < state.turnOrder.length) {
        state.currentTurnPos += 1;
        preparePlayerTurn(state, false);
        return { ok: true, phaseChanged: false };
    }

    // Alle Spieler haben gezogen -> Phase 4 (Abstimmung) oder direkt Phase 5
    if (state.agenda.length > 0) {
        state.phase = 'voting';
        state.currentVoteIndex = 0;
        state.currentVotePlayerPos = 0;
        return { ok: true, phaseChanged: true, nextPhase: 'voting' };
    }

    addLog(state, 'Keine Gesetze auf der Tagesordnung – Abstimmungsphase entfällt.');
    enterEvaluationPhase(state);
    return { ok: true, phaseChanged: true, nextPhase: state.phase };
}

/**
 * Phase 5: Auswertung der Runde.
 */
export function enterEvaluationPhase(state) {
    if (state.gameOver) return;
    state.phase = 'evaluation';
    evaluateContractsAtRoundEnd(state);

    // Offene Gesetze wieder auf 3 auffüllen
    while (state.openLaws.length < 3 && state.lawDeck.length > 0) {
        const nextId = state.lawDeck.shift();
        const law = getLawById(nextId);
        if (law && !(law.oncePerGame && state.passedLaws.includes(nextId))) {
            state.openLaws.push(nextId);
        }
    }

    // Falls Deck leer, unverabschiedete Gesetze neu mischen
    if (state.openLaws.length < 3) {
        const used = new Set([...state.openLaws, ...state.passedLaws]);
        // Fallback falls nötig
        if (state.lawDeck.length === 0 && used.size < 10) {
            // nichts weiter nötig
        }
    }

    checkStateCollapse(state);
}

/**
 * Beendet die aktuelle Runde und startet die nächste (oder beendet das Spiel).
 */
export function advanceToNextRound(state) {
    if (state.gameOver) return;

    if (state.round >= state.maxRounds) {
        state.gameOver = true;
        state.phase = 'gameover';
        addLog(state, 'Reguläres Spielende erreicht! Mandatspunkte werden ausgewertet.');
        return;
    }

    state.round += 1;
    state.startPlayerIndex = (state.startPlayerIndex + 1) % state.players.length;
    state.agenda = [];
    state.phase = 'event';
    state.eventResolved = false;

    if (state.eventDeck.length > 0) {
        state.currentEventId = state.eventDeck.shift();
    }

    addLog(state, `Runde ${state.round} beginnt. Startpartei: ${state.players[state.startPlayerIndex].name}.`);
}
