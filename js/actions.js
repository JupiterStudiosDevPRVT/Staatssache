import {
    getCurrentPlayer,
    getLawById,
    applyStatChanges,
    checkStateCollapse,
    clamp,
    addLog
} from './rules.js';
import { REGIONS } from '../data/regions.js';

function getRegionName(regionId) {
    return REGIONS.find((r) => r.id === regionId)?.name || regionId;
}

/**
 * Aktion 1: Region besuchen (1 AP, für Freiraum 1x/Runde 0 AP).
 */
export function actionVisitRegion(state, regionId) {
    if (state.phase !== 'actions') return { ok: false, message: 'Aktionen sind nur in der Zugphase erlaubt.' };
    const player = getCurrentPlayer(state);
    if (!player) return { ok: false, message: 'Kein aktiver Spieler.' };

    const freeAbility = player.partyId === 'freiraum' && !player.abilityUsedRound;
    const apCost = freeAbility ? 0 : 1;

    if (player.ap < apCost) return { ok: false, message: 'Nicht genügend Aktionspunkte.' };

    const currentSupport = player.support[regionId] ?? 0;
    if (currentSupport >= 3) {
        return { ok: false, message: `${getRegionName(regionId)} ist bereits auf maximaler Zustimmung (3).` };
    }

    player.ap -= apCost;
    if (freeAbility) player.abilityUsedRound = true;
    player.support[regionId] = clamp(currentSupport + 1, 0, 3);

    const extraNote = freeAbility ? ' (Freiraum-Fähigkeit: 0 AP)' : '';
    addLog(state, `${player.name} besucht ${getRegionName(regionId)} (+1 Zustimmung)${extraNote}.`);
    return {
        ok: true,
        message: `Zustimmung in ${getRegionName(regionId)} auf ${player.support[regionId]} erhöht${extraNote}.`
    };
}

/**
 * Aktion 2: Öffentlichkeitsarbeit (1 AP) -> +1 Einfluss oder +1 regionale Zustimmung.
 */
export function actionPublicRelations(state, mode = 'influence', regionId = null) {
    if (state.phase !== 'actions') return { ok: false, message: 'Aktionen sind nur in der Zugphase erlaubt.' };
    const player = getCurrentPlayer(state);
    if (!player) return { ok: false, message: 'Kein aktiver Spieler.' };
    if (player.ap < 1) return { ok: false, message: 'Nicht genügend Aktionspunkte.' };

    if (mode === 'influence') {
        if (player.influence >= 5) {
            return { ok: false, message: 'Einfluss ist bereits auf dem Maximum (5).' };
        }
        player.ap -= 1;
        player.influence = clamp(player.influence + 1, 0, 5);
        addLog(state, `${player.name} betreibt Öffentlichkeitsarbeit (+1 Einfluss).`);
        return { ok: true, message: 'Öffentlichkeitsarbeit erfolgreich: +1 Einfluss.' };
    }

    if (mode === 'region' && regionId) {
        if ((player.support[regionId] ?? 0) >= 3) {
            return { ok: false, message: `${getRegionName(regionId)} hat bereits maximale Zustimmung.` };
        }
        player.ap -= 1;
        player.support[regionId] = clamp((player.support[regionId] ?? 0) + 1, 0, 3);
        addLog(state, `${player.name} wirbt in ${getRegionName(regionId)} (+1 Zustimmung).`);
        return { ok: true, message: `Zustimmung in ${getRegionName(regionId)} um +1 erhöht.` };
    }

    return { ok: false, message: 'Ungültige Öffentlichkeitsarbeit-Option.' };
}

/**
 * Aktion 3: Gesetz einbringen (1 AP) -> setzt eines der 3 offenen Gesetze auf die Tagesordnung.
 */
export function actionProposeLaw(state, lawId) {
    if (state.phase !== 'actions') return { ok: false, message: 'Aktionen sind nur in der Zugphase erlaubt.' };
    const player = getCurrentPlayer(state);
    if (!player) return { ok: false, message: 'Kein aktiver Spieler.' };
    if (player.ap < 1) return { ok: false, message: 'Nicht genügend Aktionspunkte.' };

    if (!state.openLaws.includes(lawId)) {
        return { ok: false, message: 'Dieses Gesetz liegt nicht offen aus.' };
    }
    if (state.agenda.some((item) => item.lawId === lawId)) {
        return { ok: false, message: 'Dieses Gesetz steht bereits auf der Tagesordnung.' };
    }

    const law = getLawById(lawId);
    if (!law) return { ok: false, message: 'Gesetz nicht gefunden.' };

    if (law.oncePerGame && state.passedLaws.includes(lawId)) {
        return { ok: false, message: 'Dieses Gesetz darf nur einmal pro Partie verabschiedet werden.' };
    }
    if (law.condition?.type === 'crisis_active' && state.crises.length === 0) {
        return { ok: false, message: 'Katastrophenschutz ist nur bei aktiver Krise spielbar.' };
    }

    player.ap -= 1;
    state.agenda.push({
        lawId,
        proposerId: player.id,
        amendmentsApplied: [],
        votes: {}
    });

    addLog(state, `${player.name} bringt „${law.title}“ auf die Tagesordnung.`);
    return { ok: true, message: `„${law.title}“ steht nun auf der Tagesordnung.` };
}

/**
 * Aktion 4: Änderungsantrag stellen (1 AP + 1 Einfluss).
 */
export function actionAmendLaw(state, lawId, amendmentId) {
    if (state.phase !== 'actions') return { ok: false, message: 'Aktionen sind nur in der Zugphase erlaubt.' };
    const player = getCurrentPlayer(state);
    if (!player) return { ok: false, message: 'Kein aktiver Spieler.' };
    if (player.ap < 1) return { ok: false, message: 'Nicht genügend Aktionspunkte.' };
    if (player.influence < 1) return { ok: false, message: 'Mindestens 1 Einfluss erforderlich.' };

    const agendaItem = state.agenda.find((a) => a.lawId === lawId);
    if (!agendaItem) {
        return { ok: false, message: 'Das Gesetz muss zuerst auf die Tagesordnung gesetzt werden.' };
    }
    if (agendaItem.amendmentsApplied.some((a) => a.playerId === player.id)) {
        return { ok: false, message: 'Du hast für dieses Gesetz bereits einen Änderungsantrag gestellt.' };
    }
    if (agendaItem.amendmentsApplied.some((a) => a.amendmentId === amendmentId)) {
        return { ok: false, message: 'Diese Änderung wurde bereits beantragt.' };
    }

    const law = getLawById(lawId);
    const amendment = (law?.amendments || []).find((a) => a.id === amendmentId);
    if (!amendment) return { ok: false, message: 'Ungültiger Änderungsantrag.' };

    player.ap -= 1;
    player.influence = clamp(player.influence - 1, 0, 5);
    agendaItem.amendmentsApplied.push({
        playerId: player.id,
        amendmentId
    });

    addLog(state, `${player.name} ändert „${law.title}“: ${amendment.label}.`);
    return { ok: true, message: `Änderungsantrag übernommen: ${amendment.label}` };
}

/**
 * Aktion 5: Krisenmaßnahme (2 AP) -> +1 auf einen kriselnden Staatswert (<= 2) oder Stabilität +1.
 */
export function actionCrisisMeasure(state, targetStat) {
    if (state.phase !== 'actions') return { ok: false, message: 'Aktionen sind nur in der Zugphase erlaubt.' };
    const player = getCurrentPlayer(state);
    if (!player) return { ok: false, message: 'Kein aktiver Spieler.' };
    if (player.ap < 2) return { ok: false, message: 'Krisenmaßnahme kostet 2 AP.' };

    if (state.crises.length === 0) {
        return { ok: false, message: 'Aktuell ist keine Krisenmarkierung (Wert ≤ 2) aktiv.' };
    }

    const statToHeal = state.crises.includes(targetStat) ? targetStat : state.crises[0];
    player.ap -= 2;
    player.crisisActionsDone += 1;

    applyStatChanges(state, { [statToHeal]: 1 });
    checkStateCollapse(state);

    addLog(state, `${player.name} führt eine Krisenmaßnahme durch (${statToHeal} +1).`);
    return { ok: true, message: `Krisenmaßnahme erfolgreich: ${statToHeal} +1.` };
}
