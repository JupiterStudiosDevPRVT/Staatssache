/**
 * Die zehn Startgesetze aus dem Spielkonzept mit Kosten, Wirkungen,
 * Nebenwirkungen, regionalen Effekten, Folgekosten und Änderungsanträgen.
 */
export const LAWS = [
    {
        id: 'nahverkehr',
        title: 'Nahverkehr ausbauen',
        category: 'dienstleistung',
        cost: 3,
        description: 'Ausbau von Bahn- und Busverbindungen zwischen Stadt und Umland.',
        immediateEffects: { dienste: 1 },
        sideEffectText: 'Wohlstand -1, falls der Haushalt nach Zahlung auf 0 HP fällt',
        sideEffectCheck: 'budget_zero_wohlstand_minus_1',
        regionalEffects: ['metropole', 'hochland'],
        followUpCost: { amount: 1, delayRounds: 2, label: 'Betriebskosten Nahverkehr' },
        condition: null,
        amendments: [
            {
                id: 'nahverkehr_spar',
                label: 'Sparvariante (-1 HP, nur Metropole profitiert)',
                costDelta: -1,
                effectDelta: {},
                regionsOverride: ['metropole']
            },
            {
                id: 'nahverkehr_elektro',
                label: 'Elektrifizierung (+1 HP, zusätzlich Umwelt +1)',
                costDelta: 1,
                effectDelta: { umwelt: 1 }
            }
        ]
    },
    {
        id: 'berufsschul_offensive',
        title: 'Berufsschul-Offensive',
        category: 'investition',
        cost: 2,
        description: 'Moderne Werkstätten und duale Ausbildung gegen Fachkräftemangel.',
        immediateEffects: { dienste: 1, wohlstand: 1 },
        sideEffectText: 'Folgekosten: 1 HP in zwei Runden',
        regionalEffects: ['industrieguertel', 'metropole'],
        followUpCost: { amount: 1, delayRounds: 2, label: 'Ausbildungsfonds' },
        condition: null,
        amendments: [
            {
                id: 'berufsschul_digital',
                label: 'Digital-Campus (+1 HP, zusätzlich Stabilität +1)',
                costDelta: 1,
                effectDelta: { stabilitaet: 1 }
            },
            {
                id: 'berufsschul_fokussiert',
                label: 'Schlankes Programm (-1 HP, nur Dienste +1)',
                costDelta: -1,
                effectDelta: { wohlstand: -1 }
            }
        ]
    },
    {
        id: 'waldschutzprogramm',
        title: 'Waldschutzprogramm',
        category: 'umwelt',
        cost: 2,
        description: 'Ausweisung neuer Schutzgebiete und nachhaltige Forstwirtschaft.',
        immediateEffects: { umwelt: 2, wohlstand: -1 },
        sideEffectText: 'Wohlstand -1 durch Nutzungsbeschränkungen',
        regionalEffects: ['waldmark', 'hochland'],
        followUpCost: null,
        condition: null,
        amendments: [
            {
                id: 'wald_kompromiss',
                label: 'Ökotourismus-Klausel (+1 HP, verhindert Wohlstand -1)',
                costDelta: 1,
                effectDelta: { wohlstand: 1 }
            },
            {
                id: 'wald_buerger',
                label: 'Bürgerforst (Vertrauen +1, aber Umwelt nur +1)',
                costDelta: 0,
                effectDelta: { umwelt: -1, vertrauen: 1 }
            }
        ]
    },
    {
        id: 'hafenmodernisierung',
        title: 'Hafenmodernisierung',
        category: 'wirtschaft',
        cost: 3,
        description: 'Automatisierte Terminals und tiefere Fahrrinnen für den Seehandel.',
        immediateEffects: { wohlstand: 2, umwelt: -1 },
        sideEffectText: 'Umwelt -1 durch Ausbaggerung und Schiffsverkehr',
        regionalEffects: ['nordhafen'],
        followUpCost: null,
        condition: null,
        amendments: [
            {
                id: 'hafen_gruen',
                label: 'Landstrom-Pflicht (+1 HP, verhindert Umwelt -1)',
                costDelta: 1,
                effectDelta: { umwelt: 1 }
            },
            {
                id: 'hafen_abgabe',
                label: 'Hafenabgabe (-1 HP, aber Wohlstand nur +1)',
                costDelta: -1,
                effectDelta: { wohlstand: -1 }
            }
        ]
    },
    {
        id: 'kommunaler_wohnfonds',
        title: 'Kommunaler Wohnfonds',
        category: 'dienstleistung',
        cost: 3,
        description: 'Bezahlbarer Wohnraum und Mietstabilität in wachsenden Städten.',
        immediateEffects: { vertrauen: 1, dienste: 1 },
        sideEffectText: 'Darf nur beschlossen werden, wenn max. 1 HP Rest bleibt (oder exakt passt)',
        condition: { type: 'max_remaining_hp', value: 1, label: 'Haushalt danach max. 1 HP Rest' },
        regionalEffects: ['metropole', 'nordhafen'],
        followUpCost: null,
        amendments: [
            {
                id: 'wohnfonds_klima',
                label: 'Energetische Sanierung (+1 HP, zusätzlich Umwelt +1)',
                costDelta: 1,
                effectDelta: { umwelt: 1 }
            },
            {
                id: 'wohnfonds_klein',
                label: 'Basisfonds (-1 HP, nur Vertrauen +1)',
                costDelta: -1,
                effectDelta: { dienste: -1 }
            }
        ]
    },
    {
        id: 'digitale_verwaltung',
        title: 'Digitale Verwaltung',
        category: 'investition',
        cost: 2,
        description: 'Schnelle Online-Behördengänge und sichere Bürgerportale.',
        immediateEffects: { stabilitaet: 1, dienste: 1 },
        sideEffectText: 'Nur einmal pro Partie verabschiedbar',
        oncePerGame: true,
        regionalEffects: ['metropole', 'industrieguertel'],
        followUpCost: null,
        amendments: [
            {
                id: 'digital_open',
                label: 'Transparenz-Schnittstelle (+0 HP, zusätzlich Vertrauen +1, Stabilität +0)',
                costDelta: 0,
                effectDelta: { vertrauen: 1, stabilitaet: -1 }
            },
            {
                id: 'digital_ausbau',
                label: 'Breitband-Paket (+1 HP, zusätzlich Wohlstand +1)',
                costDelta: 1,
                effectDelta: { wohlstand: 1 }
            }
        ]
    },
    {
        id: 'energieverbund',
        title: 'Energieverbund',
        category: 'investition',
        cost: 4,
        description: 'Überregionales Stromnetz für Industrie und erneuerbare Energien.',
        immediateEffects: { wohlstand: 1, umwelt: 1 },
        sideEffectText: 'Benötigt mindestens 2 Ja-Stimmen von verschiedenen Parteien',
        condition: { type: 'min_yes_votes', value: 2, label: 'Mind. 2 Ja-Stimmen nötig' },
        regionalEffects: ['industrieguertel', 'hochland', 'nordhafen'],
        followUpCost: null,
        amendments: [
            {
                id: 'energie_oeko',
                label: 'Ökostrom-Vorrang (+1 HP, zusätzlich Umwelt +1)',
                costDelta: 1,
                effectDelta: { umwelt: 1 }
            },
            {
                id: 'energie_kompakt',
                label: 'Teilstrecke (-1 HP, nur Wohlstand +1)',
                costDelta: -1,
                effectDelta: { umwelt: -1 }
            }
        ]
    },
    {
        id: 'regionale_foerdermittel',
        title: 'Regionale Fördermittel',
        category: 'wirtschaft',
        cost: 2,
        description: 'Direkte Investitionszuschüsse für strukturschwache Regionen.',
        immediateEffects: {},
        sideEffectText: 'Keine direkte Staatswertänderung, stärkt aber zwei Regionen',
        regionalEffects: ['waldmark', 'hochland'],
        followUpCost: null,
        condition: null,
        amendments: [
            {
                id: 'foerder_alle',
                label: 'Industriepakt (Industriegürtel statt Hochland + Vertrauen +1)',
                costDelta: 1,
                effectDelta: { vertrauen: 1 },
                regionsOverride: ['waldmark', 'industrieguertel']
            },
            {
                id: 'foerder_effizienz',
                label: 'Bürokratieabbau (-1 HP, nur Waldmark)',
                costDelta: -1,
                effectDelta: {},
                regionsOverride: ['waldmark']
            }
        ]
    },
    {
        id: 'katastrophenschutz',
        title: 'Katastrophenschutz',
        category: 'sicherheit',
        cost: 2,
        description: 'Soforthilfe, Deichsicherung und Krisenstab für den Ernstfall.',
        immediateEffects: { stabilitaet: 2 },
        sideEffectText: 'Nur spielbar, wenn mindestens eine Krisenmarkierung aktiv ist',
        condition: { type: 'crisis_active', label: 'Aktive Krisenmarkierung erforderlich' },
        regionalEffects: ['nordhafen', 'hochland'],
        followUpCost: null,
        amendments: [
            {
                id: 'kat_buerger',
                label: 'Ehrenamts-Bonus (+0 HP, Vertrauen +1, Stabilität nur +1)',
                costDelta: 0,
                effectDelta: { vertrauen: 1, stabilitaet: -1 }
            }
        ]
    },
    {
        id: 'kultur_begegnungsfonds',
        title: 'Kultur- und Begegnungsfonds',
        category: 'dienstleistung',
        cost: 1,
        description: 'Fördert Vereine, Stadtteilzentren und den gesellschaftlichen Dialog.',
        immediateEffects: { vertrauen: 1 },
        sideEffectText: 'Kostengünstig, aber maximal 1x pro Runde einsetzbar',
        regionalEffects: ['metropole', 'waldmark'],
        followUpCost: null,
        condition: null,
        amendments: [
            {
                id: 'kultur_plus',
                label: 'Landesweites Festival (+1 HP, zusätzlich Dienste +1)',
                costDelta: 1,
                effectDelta: { dienste: 1 }
            }
        ]
    }
];
