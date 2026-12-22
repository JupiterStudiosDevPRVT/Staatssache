import { getCurrentPlayer, getPlayerById, applyStatChanges, checkStateCollapse, clamp, addLog } from './rules.js';

/**
 * Aktion: Verhandeln & Koalitionsvertrag schließen.
 * Standardkosten: 1 AP (Bürgerbund 1x/Runde 0 AP).
 */
export function createCoalitionContract(state, { partnerId, type, targetLawId = null, targetStat = null, targetMin = 4, rewardText = '' }) {
    if (state.phase !== 'actions') return { ok: false, message: 'Verhandlungen finden in der Zugphase statt.' };
    const player = getCurrentPlayer(state);
    const partner = getPlayerById(state, partnerId);

    if (!player || !partner || player.id === partner.id) {
        return { ok: false, message: 'Bitte einen gültigen Koalitionspartner wählen.' };
    }

    const freeForBuergerbund = player.partyId === 'buergerbund' && !player.abilityUsedRound;
    const apCost = freeForBuergerbund ? 0 : 1;

    if (player.ap < apCost) {
        return { ok: false, message: 'Nicht genügend Aktionspunkte für eine Verhandlung.' };
    }

    player.ap -= apCost;
    if (freeForBuergerbund) player.abilityUsedRound = true;

    const contract = {
        id: `c_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        partyAId: player.id,
        partyBId: partner.id,
        type, // 'law_support' | 'stat_guard' | 'deal_note'
        targetLawId,
        targetStat,
        targetMin,
        rewardText: rewardText.trim() || 'Gegenseitige politische Unterstützung',
        expiresRound: Math.min(state.maxRounds, state.round + 1),
        status: 'active', // 'active' | 'fulfilled' | 'broken' | 'cancelled'
        brokenById: null
    };

    state.contracts.push(contract);
    const freeNote = freeForBuergerbund ? ' (Bürgerbund-Fähigkeit: 0 AP)' : '';
    addLog(state, `${player.name} und ${partner.name} schließen einen Koalitionsvertrag${freeNote}.`);

    return { ok: true, message: `Koalitionsvertrag mit ${partner.name} geschlossen${freeNote}.`, contract };
}

/**
 * Offene Kündigung eines Vertrags: -1 Einfluss, kein Vertrauensverlust.
 */
export function cancelContract(state, contractId) {
    const player = getCurrentPlayer(state);
    const contract = state.contracts.find((c) => c.id === contractId);
    if (!player || !contract || contract.status !== 'active') {
        return { ok: false, message: 'Vertrag nicht aktiv.' };
    }
    if (contract.partyAId !== player.id && contract.partyBId !== player.id) {
        return { ok: false, message: 'Nur Vertragspartner können kündigen.' };
    }
    if (player.influence < 1) {
        return { ok: false, message: 'Mindestens 1 Einfluss nötig, um offen zu kündigen.' };
    }

    player.influence = clamp(player.influence - 1, 0, 5);
    contract.status = 'cancelled';
    addLog(state, `${player.name} kündigt einen Koalitionsvertrag offen (-1 Einfluss).`);
    return { ok: true, message: 'Vertrag offen gekündigt (-1 Einfluss, kein Vertrauensverlust).' };
}

/**
 * Prüft bei einer Gesetzesabstimmung auf Vertragsbruch (-2 Einfluss, -1 Vertrauen).
 */
export function checkLawVoteContracts(state, lawId, votes) {
    for (const contract of state.contracts) {
        if (contract.status !== 'active' || contract.type !== 'law_support') continue;
        if (contract.targetLawId !== lawId) continue;

        const voteA = votes[contract.partyAId];
        const voteB = votes[contract.partyBId];

        let breakerId = null;
        if (voteA === 'no') breakerId = contract.partyAId;
        else if (voteB === 'no') breakerId = contract.partyBId;

        if (breakerId) {
            const breaker = getPlayerById(state, breakerId);
            contract.status = 'broken';
            contract.brokenById = breakerId;
            if (breaker) {
                breaker.influence = clamp(breaker.influence - 2, 0, 5);
                breaker.contractsBroken += 1;
                applyStatChanges(state, { vertrauen: -1 });
                checkStateCollapse(state);
                addLog(state, `Vertragsbruch durch ${breaker.name}! (-2 Einfluss, Vertrauen -1).`);
            }
        }
    }
}

/**
 * Wertet ablaufende Koalitionsverträge am Rundenende aus.
 */
export function evaluateContractsAtRoundEnd(state) {
    for (const contract of state.contracts) {
        if (contract.status !== 'active') continue;

        if (contract.type === 'stat_guard' && contract.targetStat) {
            if (state.stats[contract.targetStat] < contract.targetMin) {
                contract.status = 'broken';
                const pA = getPlayerById(state, contract.partyAId);
                const pB = getPlayerById(state, contract.partyBId);
                if (pA) pA.influence = clamp(pA.influence - 1, 0, 5);
                if (pB) pB.influence = clamp(pB.influence - 1, 0, 5);
                applyStatChanges(state, { vertrauen: -1 });
                addLog(state, `Koalitionsziel (${contract.targetStat} ≥ ${contract.targetMin}) verfehlt: Vertrauen -1.`);
                continue;
            }
        }

        if (state.round >= contract.expiresRound) {
            contract.status = 'fulfilled';
            const pA = getPlayerById(state, contract.partyAId);
            const pB = getPlayerById(state, contract.partyBId);
            if (pA) pA.contractsFulfilled += 1;
            if (pB) pB.contractsFulfilled += 1;
            addLog(state, `Koalitionsvertrag zwischen ${pA?.name} und ${pB?.name} erfolgreich erfüllt!`);
        }
    }
}
