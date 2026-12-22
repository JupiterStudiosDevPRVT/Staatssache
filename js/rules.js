import { PARTIES } from '../data/parties.js';
import { LAWS } from '../data/laws.js';
import { EVENTS } from '../data/events.js';
import { STAT_KEYS } from './gameState.js';

export function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

export function getPartyById(partyId) {
    return PARTIES.find((p) => p.id === partyId) || null;
}

export function getLawById(lawId) {
    return LAWS.find((l) => l.id === lawId) || null;
}

export function getEventById(eventId) {
    return EVENTS.find((e) => e.id === eventId) || null;
}

export function getCurrentPlayer(state) {
    if (!state.turnOrder || state.turnOrder.length === 0) return null;
    const playerId = state.turnOrder[state.currentTurnPos];
    return state.players.find((p) => p.id === playerId) || null;
}

export function getPlayerById(state, playerId) {
    return state.players.find((p) => p.id === playerId) || null;
}

/**
 * Wendet Veränderungen auf die 5 Staatswerte an und klemmt auf 0..10.
 */
export function applyStatChanges(state, changes) {
    if (!changes) return;
    for (const key of STAT_KEYS) {
        if (typeof changes[key] === 'number' && changes[key] !== 0) {
            state.stats[key] = clamp(state.stats[key] + changes[key], 0, 10);
        }
    }
    updateCrises(state);
}

/**
 * Aktualisiert aktive Krisenmarkierungen (Staatswert <= 2).
 */
export function updateCrises(state) {
    state.crises = STAT_KEYS.filter((k) => state.stats[k] <= 2);
}

/**
 * Prüft auf sofortige gemeinsame Niederlage (Vertrauen === 0 oder Stabilität === 0).
 */
export function checkStateCollapse(state) {
    if (state.stats.vertrauen <= 0) {
        state.gameOver = true;
        state.phase = 'gameover';
        state.collapseReason = 'Das Vertrauen der Bevölkerung in die Institutionen ist auf 0 gesunken.';
        return true;
    }
    if (state.stats.stabilitaet <= 0) {
        state.gameOver = true;
        state.phase = 'gameover';
        state.collapseReason = 'Die staatliche Stabilität ist auf 0 kollabiert.';
        return true;
    }
    return false;
}

/**
 * Berechnet effektive Gesetzeskosten & -wirkungen inkl. angewandter Änderungsanträge.
 */
export function computeEffectiveLaw(state, agendaItem) {
    const base = getLawById(agendaItem.lawId);
    let cost = base.cost;
    const effects = { ...base.immediateEffects };
    let regions = [...base.regionalEffects];

    for (const applied of agendaItem.amendmentsApplied || []) {
        const am = (base.amendments || []).find((a) => a.id === applied.amendmentId);
        if (!am) continue;
        cost = Math.max(0, cost + (am.costDelta || 0));
        if (am.effectDelta) {
            for (const [stat, delta] of Object.entries(am.effectDelta)) {
                effects[stat] = (effects[stat] || 0) + delta;
            }
        }
        if (am.regionsOverride) {
            regions = [...am.regionsOverride];
        }
    }

    // Parteifähigkeit: Zukunftswerk (-1 HP bei Investitionsgesetz, 1x/Runde)
    const zukunft = state.players.find((p) => p.partyId === 'zukunftswerk');
    const zukunftSupports =
        zukunft &&
        !zukunft.abilityUsedRound &&
        base.category === 'investition' &&
        (agendaItem.proposerId === zukunft.id || agendaItem.votes[zukunft.id] === 'yes');

    let zukunftDiscount = false;
    if (zukunftSupports && cost > 0) {
        cost = Math.max(0, cost - 1);
        zukunftDiscount = true;
    }

    // Parteifähigkeit: Grünlinie (-1 HP bei Umweltgesetz, 1x/Partie)
    const gruen = state.players.find((p) => p.partyId === 'gruenlinie');
    const gruenSupports =
        gruen &&
        !gruen.abilityUsedGame &&
        base.category === 'umwelt' &&
        (agendaItem.proposerId === gruen.id || agendaItem.votes[gruen.id] === 'yes');

    let gruenDiscount = false;
    if (gruenSupports && cost > 0) {
        cost = Math.max(0, cost - 1);
        gruenDiscount = true;
    }

    return {
        base,
        cost,
        effects,
        regions,
        zukunftDiscount,
        gruenDiscount
    };
}

/**
 * Berechnet das erwartete Haushaltseinkommen für die aktuelle Runde.
 */
export function calculateRoundIncome(state) {
    const w = state.stats.wohlstand;
    let bonus = 0;
    if (w >= 7) bonus = 2;
    else if (w >= 4) bonus = 1;
    return 4 + bonus;
}

export function addLog(state, message) {
    state.log.unshift(`R${state.round}: ${message}`);
    if (state.log.length > 60) {
        state.log.length = 60;
    }
}
