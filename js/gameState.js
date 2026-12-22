import { PARTIES } from '../data/parties.js';
import { LAWS } from '../data/laws.js';
import { EVENTS } from '../data/events.js';
import { SECRET_OBJECTIVES } from '../data/objectives.js';
import { REGIONS } from '../data/regions.js';

export const STAT_KEYS = ['wohlstand', 'vertrauen', 'stabilitaet', 'umwelt', 'dienste'];

export const STAT_META = {
    wohlstand: { label: 'Wohlstand', icon: '💼', color: '#38BDF8' },
    vertrauen: { label: 'Vertrauen', icon: '🤝', color: '#A78BFA' },
    stabilitaet: { label: 'Stabilität', icon: '🏛️', color: '#FBBF24' },
    umwelt: { label: 'Umwelt', icon: '🌿', color: '#34D399' },
    dienste: { label: 'Öff. Dienste', icon: '🏥', color: '#F87171' }
};

export const PHASES = [
    { id: 'event', label: '1. Ereignis' },
    { id: 'budget', label: '2. Haushalt' },
    { id: 'actions', label: '3. Spielerzüge' },
    { id: 'voting', label: '4. Abstimmung' },
    { id: 'evaluation', label: '5. Auswertung' }
];

function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

/**
 * Erzeugt eine neue, konsistente Spielpartie.
 * @param {Object} config
 * @param {Array<{name: string, partyId: string}>} config.players
 * @param {number} config.maxRounds 4 | 6 | 8
 * @param {boolean} config.familyMode
 */
export function createInitialGameState({ players, maxRounds = 6, familyMode = false }) {
    const shuffledObjectives = shuffle(SECRET_OBJECTIVES);
    const shuffledLaws = shuffle(LAWS);
    const shuffledEvents = shuffle(EVENTS);

    const seatsPerParty = Math.floor(100 / 6);

    const initializedPlayers = players.map((p, index) => {
        const party = PARTIES.find((item) => item.id === p.partyId) || PARTIES[index];
        const objective = shuffledObjectives[index % shuffledObjectives.length];
        return {
            id: `p_${index + 1}`,
            name: (p.name || '').trim() || `Spieler ${index + 1}`,
            partyId: party.id,
            seats: seatsPerParty,
            influence: 3,
            ap: 0,
            maxAp: players.length === 2 ? 3 : 2,
            support: { ...party.startingSupport },
            secretObjectiveId: objective.id,
            abilityUsedRound: false,
            abilityUsedGame: false,
            lawsParticipated: 0,
            investmentLawsPassed: 0,
            crisisActionsDone: 0,
            contractsFulfilled: 0,
            contractsBroken: 0
        };
    });

    const startPlayerIndex = Math.floor(Math.random() * initializedPlayers.length);

    const regionNeeds = {};
    REGIONS.forEach((r) => {
        regionNeeds[r.id] = [...r.needs];
    });

    const openLaws = shuffledLaws.slice(0, 3).map((l) => l.id);
    const lawDeck = shuffledLaws.slice(3).map((l) => l.id);

    const currentEventId = shuffledEvents[0].id;
    const eventDeck = shuffledEvents.slice(1).map((e) => e.id);

    return {
        version: 1,
        createdAt: Date.now(),
        round: 1,
        maxRounds,
        familyMode,
        phase: 'event', // 'event' | 'budget' | 'actions' | 'voting' | 'evaluation' | 'gameover'
        stats: {
            wohlstand: 5,
            vertrauen: 5,
            stabilitaet: 5,
            umwelt: 5,
            dienste: 5
        },
        budget: 5,
        maxBudget: 8,
        followUpCosts: [], // { amount, dueRound, label }
        crises: [], // array of stat keys currently <= 2
        players: initializedPlayers,
        startPlayerIndex,
        turnOrder: [],
        currentTurnPos: 0,
        needsHandoff: false,
        openLaws,
        lawDeck,
        passedLaws: [],
        agenda: [], // { lawId, proposerId, amendmentsApplied: [{ playerId, amendmentId }], votes: {} }
        currentVoteIndex: 0,
        currentVotePlayerPos: 0,
        currentEventId,
        eventResolved: false,
        eventDeck,
        nextStartPlayerApPenalty: 0,
        contracts: [], // { id, partyAId, partyBId, type, targetLawId, targetStat, targetMin, rewardText, expiresRound, status }
        regionNeeds,
        gameOver: false,
        collapseReason: null,
        log: [
            `Neue Partie gestartet (${maxRounds} Runden, ${initializedPlayers.length} Parteien).`,
            `Startpartei der Runde 1: ${initializedPlayers[startPlayerIndex].name}.`
        ]
    };
}
