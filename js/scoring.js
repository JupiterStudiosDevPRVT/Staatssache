import { getPartyById } from './rules.js';
import { SECRET_OBJECTIVES } from '../data/objectives.js';

/**
 * Bewertet das öffentliche Parteiziel (+1 bis +3 Punkte).
 */
export function evaluatePublicGoal(state, player) {
    const party = getPartyById(player.partyId);
    const goal = party.publicGoal;
    let points = 0;
    let statusText = 'Nicht erreicht';

    if (goal.type === 'regions_min_2') {
        const count = Object.values(player.support).filter((v) => v >= 2).length;
        if (count >= goal.target) {
            points = 3;
            statusText = `Erfüllt (${count}/${goal.target} Regionen auf 2+)`;
        } else if (count >= goal.target - 1) {
            points = 1;
            statusText = `Teilweise (${count}/${goal.target} Regionen auf 2+)`;
        }
    } else if (goal.type === 'laws_category') {
        const count = player.investmentLawsPassed || 0;
        if (count >= goal.target) {
            points = 3;
            statusText = `Erfüllt (${count}/${goal.target} Projekte)`;
        } else if (count >= 1) {
            points = 1;
            statusText = `Teilweise (${count}/${goal.target} Projekte)`;
        }
    } else if (goal.type === 'stat_min') {
        const val = state.stats[goal.stat];
        if (val >= goal.target) {
            points = 3;
            statusText = `Erfüllt (${val}/${goal.target})`;
        } else if (val >= goal.target - 1) {
            points = 1;
            statusText = `Knapp verfehlt (${val}/${goal.target})`;
        }
    } else if (goal.type === 'stat_min_with_guard') {
        const val = state.stats[goal.stat];
        const guardVal = state.stats[goal.guardStat];
        if (val >= goal.target && guardVal >= goal.guardMin) {
            points = 3;
            statusText = `Erfüllt (Wohlstand ${val}, Stabilität ${guardVal})`;
        } else if (val >= goal.target - 1 && guardVal >= goal.guardMin) {
            points = 1;
            statusText = `Teilweise (Wohlstand ${val}, Stabilität ${guardVal})`;
        }
    }

    return { points, statusText, title: goal.title };
}

/**
 * Berechnet die vollständige Mandatspunkte-Aufschlüsselung für alle Spieler.
 */
export function calculateFinalScores(state) {
    if (state.collapseReason) {
        return {
            collapsed: true,
            collapseReason: state.collapseReason,
            rankings: []
        };
    }

    const rankings = state.players.map((player) => {
        const party = getPartyById(player.partyId);
        const secretObj = SECRET_OBJECTIVES.find((o) => o.id === player.secretObjectiveId);
        const secretMet = secretObj ? secretObj.check(state, player) : false;
        const secretPoints = secretMet ? 5 : 0;

        const publicEval = evaluatePublicGoal(state, player);
        const publicPoints = publicEval.points;

        const strongRegions = Object.values(player.support).filter((v) => v >= 3).length;
        const regionPoints = Math.min(3, strongRegions);

        const lawPoints = Math.min(3, player.lawsParticipated || 0);

        const crisisPoints =
            (player.crisisActionsDone > 0 || state.crises.length === 0) &&
            state.stats.stabilitaet >= 3 &&
            state.stats.vertrauen >= 3
                ? 2
                : 0;

        const contractPoints = player.contractsFulfilled > 0 ? 2 : 0;

        const total =
            secretPoints +
            publicPoints +
            regionPoints +
            lawPoints +
            crisisPoints +
            contractPoints;

        return {
            playerId: player.id,
            playerName: player.name,
            party,
            total,
            breakdown: {
                secret: { points: secretPoints, met: secretMet, title: secretObj?.title || '' },
                public: publicEval,
                regions: { points: regionPoints, count: strongRegions },
                laws: { points: lawPoints, count: player.lawsParticipated || 0 },
                crisis: { points: crisisPoints },
                contracts: { points: contractPoints, count: player.contractsFulfilled || 0 }
            }
        };
    });

    rankings.sort((a, b) => b.total - a.total);

    const topScore = rankings[0]?.total ?? 0;
    const winners = rankings.filter((r) => r.total === topScore);

    return {
        collapsed: false,
        winners,
        rankings
    };
}
