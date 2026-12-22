import {
    computeEffectiveLaw,
    applyStatChanges,
    checkStateCollapse,
    clamp,
    addLog
} from './rules.js';
import { checkLawVoteContracts } from './negotiations.js';

/**
 * Gibt eine Stimme ('yes' | 'no' | 'abstain') für den aktuellen Abstimmungs-Spieler ab.
 */
export function castVote(state, voteChoice) {
    if (state.phase !== 'voting') return { ok: false, message: 'Keine aktive Abstimmungsphase.' };
    const agendaItem = state.agenda[state.currentVoteIndex];
    if (!agendaItem) return { ok: false, message: 'Kein Gesetz zur Abstimmung vorhanden.' };

    const voterId = state.turnOrder[state.currentVotePlayerPos];
    if (!voterId) return { ok: false, message: 'Ungültiger Abstimmungs-Spieler.' };

    agendaItem.votes[voterId] = voteChoice;

    if (state.currentVotePlayerPos + 1 < state.turnOrder.length) {
        state.currentVotePlayerPos += 1;
        return { ok: true, lawFinished: false };
    }

    // Alle Spieler haben abgestimmt -> Gesetz auswerten
    const resolution = resolveAgendaItem(state, agendaItem);
    state.currentVoteIndex += 1;
    state.currentVotePlayerPos = 0;

    const allDone = state.currentVoteIndex >= state.agenda.length;
    return {
        ok: true,
        lawFinished: true,
        allDone,
        resolution
    };
}

/**
 * Wertet die Stimmen eines Gesetzes aus und wendet Effekte & Kosten an.
 */
export function resolveAgendaItem(state, agendaItem) {
    const votes = agendaItem.votes;
    let yesCount = 0;
    let noCount = 0;
    let abstainCount = 0;

    for (const v of Object.values(votes)) {
        if (v === 'yes') yesCount++;
        else if (v === 'no') noCount++;
        else abstainCount++;
    }

    // Prüfe Koalitionsverträge auf Vertragsbruch
    checkLawVoteContracts(state, agendaItem.lawId, votes);

    const effective = computeEffectiveLaw(state, agendaItem);
    const { base, cost, effects, regions, zukunftDiscount, gruenDiscount } = effective;

    if (yesCount <= noCount) {
        addLog(state, `„${base.title}“ abgelehnt (${yesCount} Ja / ${noCount} Nein / ${abstainCount} Enth.).`);
        return {
            passed: false,
            title: base.title,
            reason: `Keine Mehrheit (${yesCount} Ja, ${noCount} Nein).`
        };
    }

    if (base.condition?.type === 'min_yes_votes' && yesCount < base.condition.value) {
        addLog(state, `„${base.title}“ gescheitert: Benötigt mind. ${base.condition.value} Ja-Stimmen.`);
        return {
            passed: false,
            title: base.title,
            reason: `Bedingung verfehlt (nur ${yesCount}/${base.condition.value} Ja-Stimmen).`
        };
    }

    if (state.budget < cost) {
        applyStatChanges(state, { vertrauen: -1 });
        checkStateCollapse(state);
        addLog(state, `„${base.title}“ nicht finanzierbar (${cost} HP benötigt, ${state.budget} vorhanden) -> Vertrauen -1.`);
        return {
            passed: false,
            title: base.title,
            reason: `Nicht finanzierbar (${cost} HP benötigt). Vertrauen -1.`
        };
    }

    if (base.condition?.type === 'max_remaining_hp' && state.budget - cost > base.condition.value) {
        addLog(state, `„${base.title}“ gescheitert: Rest-Haushalt wäre über ${base.condition.value} HP.`);
        return {
            passed: false,
            title: base.title,
            reason: `Bedingung verfehlt: Nach Zahlung dürfen max. ${base.condition.value} HP übrig bleiben.`
        };
    }

    // Gesetz wird verabschiedet!
    state.budget -= cost;

    if (zukunftDiscount) {
        const z = state.players.find((p) => p.partyId === 'zukunftswerk');
        if (z) z.abilityUsedRound = true;
    }
    if (gruenDiscount) {
        const g = state.players.find((p) => p.partyId === 'gruenlinie');
        if (g) g.abilityUsedGame = true;
    }

    applyStatChanges(state, effects);

    // Nebenwirkung: Nahverkehr bei Haushalt 0
    if (base.sideEffectCheck === 'budget_zero_wohlstand_minus_1' && state.budget === 0) {
        applyStatChanges(state, { wohlstand: -1 });
    }

    // Parteifähigkeiten bei Annahme: Sozialpakt & Marktforum
    const sozialpakt = state.players.find((p) => p.partyId === 'sozialpakt');
    if (
        sozialpakt &&
        !sozialpakt.abilityUsedRound &&
        base.category === 'dienstleistung' &&
        (agendaItem.proposerId === sozialpakt.id || votes[sozialpakt.id] === 'yes')
    ) {
        sozialpakt.abilityUsedRound = true;
        applyStatChanges(state, { vertrauen: 1 });
    }

    const marktforum = state.players.find((p) => p.partyId === 'marktforum');
    if (
        marktforum &&
        !marktforum.abilityUsedRound &&
        base.category === 'wirtschaft' &&
        (agendaItem.proposerId === marktforum.id || votes[marktforum.id] === 'yes')
    ) {
        marktforum.abilityUsedRound = true;
        applyStatChanges(state, { wohlstand: 1 });
    }

    // Regionale Auswirkungen & Beteiligungspunkte für Unterstützer
    for (const player of state.players) {
        const participated = agendaItem.proposerId === player.id || votes[player.id] === 'yes';
        if (participated) {
            player.lawsParticipated += 1;
            if (base.category === 'investition') {
                player.investmentLawsPassed += 1;
            }
            for (const regId of regions) {
                player.support[regId] = clamp((player.support[regId] ?? 0) + 1, 0, 3);
            }
        }
    }

    // Folgekosten eintragen (im Familienmodus entfallen Folgekosten)
    if (base.followUpCost && !state.familyMode) {
        state.followUpCosts.push({
            amount: base.followUpCost.amount,
            dueRound: state.round + base.followUpCost.delayRounds,
            label: base.followUpCost.label
        });
    }

    // Gesetz aus offenen Gesetzen entfernen & als verabschiedet markieren
    state.openLaws = state.openLaws.filter((id) => id !== base.id);
    state.passedLaws.push(base.id);

    checkStateCollapse(state);
    addLog(state, `„${base.title}“ verabschiedet! (${cost} HP, ${yesCount} Ja / ${noCount} Nein).`);

    return {
        passed: true,
        title: base.title,
        reason: `Angenommen (${yesCount} Ja, ${noCount} Nein) für ${cost} HP.`
    };
}
