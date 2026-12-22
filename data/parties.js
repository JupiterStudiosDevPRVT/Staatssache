/**
 * Die sechs spielbaren Parteien der Republik Novara.
 */
export const PARTIES = [
    {
        id: 'buergerbund',
        name: 'Bürgerbund',
        shortName: 'BÜR',
        color: '#4E8DF5',
        colorSoft: 'rgba(78, 141, 245, 0.18)',
        symbol: '🤝',
        style: 'Ausgleich und breite Koalitionen',
        description: 'Sucht tragfähige Kompromisse zwischen Regionen und Fraktionen.',
        abilityName: 'Brückenbauer',
        abilityDesc: 'Einmal pro Runde eine Verhandlung ohne AP- und Einflusskosten beginnen.',
        publicGoal: {
            id: 'pub_buergerbund',
            title: 'Breite Verankerung',
            description: 'Am Ende mindestens 3 Regionen mit Zustimmung 2+ erreichen.',
            type: 'regions_min_2',
            target: 3
        },
        startingSupport: {
            nordhafen: 1,
            waldmark: 0,
            industrieguertel: 0,
            hochland: 1,
            metropole: 0
        }
    },
    {
        id: 'zukunftswerk',
        name: 'Zukunftswerk',
        shortName: 'ZUK',
        color: '#A855F7',
        colorSoft: 'rgba(168, 85, 247, 0.18)',
        symbol: '⚡',
        style: 'Innovation und langfristige Investitionen',
        description: 'Setzt auf moderne Infrastruktur, Forschung und digitale Verwaltung.',
        abilityName: 'Innovationsbonus',
        abilityDesc: 'Einmal pro Runde kostet ein unterstütztes Investitionsgesetz 1 HP weniger.',
        publicGoal: {
            id: 'pub_zukunftswerk',
            title: 'Zukunftsprojekte',
            description: 'Mindestens 2 Investitionsgesetze erfolgreich verabschieden.',
            type: 'laws_category',
            category: 'investition',
            target: 2
        },
        startingSupport: {
            nordhafen: 0,
            waldmark: 0,
            industrieguertel: 1,
            hochland: 0,
            metropole: 1
        }
    },
    {
        id: 'freiraum',
        name: 'Freiraum',
        shortName: 'FRE',
        color: '#F59E0B',
        colorSoft: 'rgba(245, 158, 11, 0.18)',
        symbol: '🧭',
        style: 'Regionale Selbstbestimmung',
        description: 'Stärkt die Eigenständigkeit der Regionen und dezentrale Lösungen.',
        abilityName: 'Vor Ort aktiv',
        abilityDesc: 'Einmal pro Runde eine regionale Maßnahme („Region besuchen“) für 0 AP ausführen.',
        publicGoal: {
            id: 'pub_freiraum',
            title: 'Starke Regionen',
            description: 'In 3 verschiedenen Regionen mindestens Zustimmung 2 erreichen.',
            type: 'regions_min_2',
            target: 3
        },
        startingSupport: {
            nordhafen: 0,
            waldmark: 1,
            industrieguertel: 0,
            hochland: 1,
            metropole: 0
        }
    },
    {
        id: 'sozialpakt',
        name: 'Sozialpakt',
        shortName: 'SOZ',
        color: '#EF4444',
        colorSoft: 'rgba(239, 68, 68, 0.18)',
        symbol: '🛡️',
        style: 'Öffentliche Dienste und Zusammenhalt',
        description: 'Kämpft für Bildung, bezahlbaren Wohnraum und verlässliche Versorgung.',
        abilityName: 'Verlässlicher Staat',
        abilityDesc: 'Bei einem verabschiedeten Dienstleistungs-Gesetz +1 Vertrauen (1x pro Runde).',
        publicGoal: {
            id: 'pub_sozialpakt',
            title: 'Starke Daseinsvorsorge',
            description: 'Öffentliche Dienste am Spielende auf mindestens 6 bringen.',
            type: 'stat_min',
            stat: 'dienste',
            target: 6
        },
        startingSupport: {
            nordhafen: 0,
            waldmark: 0,
            industrieguertel: 1,
            hochland: 0,
            metropole: 1
        }
    },
    {
        id: 'marktforum',
        name: 'Marktforum',
        shortName: 'MAR',
        color: '#06B6D4',
        colorSoft: 'rgba(6, 182, 212, 0.18)',
        symbol: '📈',
        style: 'Wirtschaft und Unternehmertum',
        description: 'Fördert Wettbewerbsfähigkeit, Arbeitsplätze und solide Finanzen.',
        abilityName: 'Wachstumsimpuls',
        abilityDesc: 'Bei erfolgreicher Wirtschaftsmaßnahme +1 Wohlstand (1x pro Runde).',
        publicGoal: {
            id: 'pub_marktforum',
            title: 'Stabile Prosperität',
            description: 'Wohlstand auf mindestens 7 bringen, ohne Stabilität unter 4 fallen zu lassen.',
            type: 'stat_min_with_guard',
            stat: 'wohlstand',
            target: 7,
            guardStat: 'stabilitaet',
            guardMin: 4
        },
        startingSupport: {
            nordhafen: 1,
            waldmark: 0,
            industrieguertel: 1,
            hochland: 0,
            metropole: 0
        }
    },
    {
        id: 'gruenlinie',
        name: 'Grünlinie',
        shortName: 'GRÜ',
        color: '#10B981',
        colorSoft: 'rgba(16, 185, 129, 0.18)',
        symbol: '🌿',
        style: 'Umwelt und nachhaltige Entwicklung',
        description: 'Schützt Klima, Wälder und setzt auf ökologische Transformation.',
        abilityName: 'Öko-Effizienz',
        abilityDesc: 'Einmal pro Partie kostet ein unterstütztes Umweltgesetz 1 HP weniger.',
        publicGoal: {
            id: 'pub_gruenlinie',
            title: 'Ökologische Wende',
            description: 'Umweltwert am Spielende auf mindestens 7 bringen.',
            type: 'stat_min',
            stat: 'umwelt',
            target: 7
        },
        startingSupport: {
            nordhafen: 0,
            waldmark: 1,
            industrieguertel: 0,
            hochland: 1,
            metropole: 0
        }
    }
];
