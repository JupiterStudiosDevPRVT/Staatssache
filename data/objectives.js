/**
 * Geheime Parteiziele (+5 Mandatspunkte bei Erfüllung am Spielende).
 * Jedes Ziel ist erreichbar und verlangt niemals, den Staat zu sabotieren.
 */
export const SECRET_OBJECTIVES = [
    {
        id: 'sec_stabiler_kurs',
        title: 'Stabiler Kurs',
        description: 'Am Spielende liegen alle fünf Staatswerte bei mindestens 4.',
        check: (state) => Object.values(state.stats).every((v) => v >= 4)
    },
    {
        id: 'sec_regionale_macht',
        title: 'Regionale Verankerung',
        description: 'Erreiche in mindestens 2 Regionen die höchste Zustimmung (Stufe 3).',
        check: (state, player) =>
            Object.values(player.support).filter((v) => v >= 3).length >= 2
    },
    {
        id: 'sec_haushaltsdisziplin',
        title: 'Solide Staatskasse',
        description: 'Beende die Partie mit mindestens 4 HP im Staatshaushalt.',
        check: (state) => state.budget >= 4
    },
    {
        id: 'sec_koalitionstreue',
        title: 'Verlässlicher Partner',
        description: 'Erfülle mindestens einen Koalitionsvertrag und brich keinen einzigen.',
        check: (state, player) => player.contractsFulfilled >= 1 && player.contractsBroken === 0
    },
    {
        id: 'sec_gesetzgeber',
        title: 'Aktive Gesetzgebung',
        description: 'Bringe mindestens 2 verabschiedete Gesetze ein oder unterstütze 3 verabschiedete Gesetze.',
        check: (state, player) => player.lawsParticipated >= 3
    },
    {
        id: 'sec_vertrauensanker',
        title: 'Bürgernähe',
        description: 'Vertrauen und Öffentliche Dienste liegen am Spielende jeweils bei mindestens 6.',
        check: (state) => state.stats.vertrauen >= 6 && state.stats.dienste >= 6
    },
    {
        id: 'sec_gruenes_wachstum',
        title: 'Nachhaltiger Aufschwung',
        description: 'Wohlstand und Umwelt liegen am Spielende jeweils bei mindestens 6.',
        check: (state) => state.stats.wohlstand >= 6 && state.stats.umwelt >= 6
    },
    {
        id: 'sec_einflussreich',
        title: 'Politisches Gewicht',
        description: 'Beende die Partie mit mindestens 4 Einflussmarkern und mind. 1 Region auf Stufe 2+.',
        check: (state, player) =>
            player.influence >= 4 && Object.values(player.support).some((v) => v >= 2)
    }
];
