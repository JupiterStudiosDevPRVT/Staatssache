/**
 * Zwölf Start-Ereigniskarten mit jeweils zwei klaren politischen Optionen.
 */
export const EVENTS = [
    {
        id: 'ernteausfall',
        title: 'Ernteausfall',
        category: 'versorgung',
        description: 'Eine Dürre in der Waldmark gefährdet die Lebensmittelpreise.',
        optionA: {
            label: '2 HP zahlen: Versorgung sichern',
            summary: 'Haushalt -2 HP, Öffentliche Dienste bleiben stabil',
            costHp: 2,
            effects: {}
        },
        optionB: {
            label: 'Nicht zahlen: Markt regelt',
            summary: 'Wohlstand -1, Vertrauen -1',
            costHp: 0,
            effects: { wohlstand: -1, vertrauen: -1 }
        }
    },
    {
        id: 'neue_handelsroute',
        title: 'Neue Handelsroute',
        category: 'wirtschaft',
        description: 'Internationale Reedereien bieten Nordhafen neue Frachtverträge an.',
        optionA: {
            label: '1 HP investieren: Wachstum fördern',
            summary: 'Haushalt -1 HP, Wohlstand +2, Umwelt -1',
            costHp: 1,
            effects: { wohlstand: 2, umwelt: -1 },
            economicAction: true
        },
        optionB: {
            label: '2 HP für Schutzauflagen',
            summary: 'Haushalt -2 HP, Wohlstand +1, Umwelt +1',
            costHp: 2,
            effects: { wohlstand: 1, umwelt: 1 },
            economicAction: true
        }
    },
    {
        id: 'bildungsinitiative',
        title: 'Bildungsinitiative',
        category: 'bildung',
        description: 'Schulen und Hochschulen fordern dringend bessere Ausstattung.',
        optionA: {
            label: '2 HP sofort investieren',
            summary: 'Haushalt -2 HP, Öffentliche Dienste +2',
            costHp: 2,
            effects: { dienste: 2 }
        },
        optionB: {
            label: '1 HP Pilotprojekt starten',
            summary: 'Haushalt -1 HP, Öffentliche Dienste +1',
            costHp: 1,
            effects: { dienste: 1 }
        }
    },
    {
        id: 'regionale_proteste',
        title: 'Regionale Proteste',
        category: 'konflikt',
        description: 'Bürgerinitiativen im Hochland demonstrieren für bessere Anbindung.',
        optionA: {
            label: 'Dialog führen (Startpartei verliert 1 AP)',
            summary: 'Vertrauen +1, Startpartei startet mit -1 AP',
            costHp: 0,
            nextPlayerApPenalty: 1,
            effects: { vertrauen: 1 }
        },
        optionB: {
            label: '2 HP Sofortpaket schnüren',
            summary: 'Haushalt -2 HP, Stabilität +1',
            costHp: 2,
            effects: { stabilitaet: 1 }
        }
    },
    {
        id: 'technischer_durchbruch',
        title: 'Technischer Durchbruch',
        category: 'innovation',
        description: 'Ein Forschungscluster präsentiert eine neue Speichertechnologie.',
        optionA: {
            label: '3 HP Förderung bewilligen',
            summary: 'Haushalt -3 HP, Wohlstand +1, Umwelt +1',
            costHp: 3,
            effects: { wohlstand: 1, umwelt: 1 },
            economicAction: true
        },
        optionB: {
            label: 'Abwarten und Haushalt schonen',
            summary: 'Keine Kosten, Chance verfällt',
            costHp: 0,
            effects: {}
        }
    },
    {
        id: 'sturm_kueste',
        title: 'Sturm an der Küste',
        category: 'krise',
        description: 'Schwere Sturmfluten treffen die Deiche rund um Nordhafen.',
        optionA: {
            label: '2 HP Soforthilfe leisten',
            summary: 'Haushalt -2 HP, Stabilität bleibt geschützt (+1)',
            costHp: 2,
            effects: { stabilitaet: 1 }
        },
        optionB: {
            label: 'Haushalt schonen',
            summary: 'Stabilität -1, Öffentliche Dienste -1',
            costHp: 0,
            effects: { stabilitaet: -1, dienste: -1 }
        }
    },
    {
        id: 'fachkraeftemangel',
        title: 'Fachkräftemangel',
        category: 'wirtschaft',
        description: 'Betriebe im Industriegürtel melden unbesetzte Stellen.',
        optionA: {
            label: '2 HP in Weiterbildung stecken',
            summary: 'Haushalt -2 HP, Dienste +1, Wohlstand +1',
            costHp: 2,
            effects: { dienste: 1, wohlstand: 1 }
        },
        optionB: {
            label: 'Unternehmen steuerlich entlasten',
            summary: 'Nächste Haushaltsrunde -1 HP, Wohlstand +1',
            costHp: 1,
            effects: { wohlstand: 1 },
            economicAction: true
        }
    },
    {
        id: 'tourismusboom',
        title: 'Tourismusboom',
        category: 'region',
        description: 'Rekordzahlen bei Reisenden im Hochland und der Waldmark.',
        optionA: {
            label: '1 HP Infrastruktur ausbauen',
            summary: 'Haushalt -1 HP, Wohlstand +1, Umwelt -1',
            costHp: 1,
            effects: { wohlstand: 1, umwelt: -1 },
            economicAction: true
        },
        optionB: {
            label: 'Natur schützen und begrenzen',
            summary: 'Umwelt +1, Wohlstand -1',
            costHp: 0,
            effects: { umwelt: 1, wohlstand: -1 }
        }
    },
    {
        id: 'vertrauenskrise',
        title: 'Vertrauenskrise',
        category: 'konflikt',
        description: 'Berichte über Lobbyeinfluss sorgen für Unruhe in der Metropole.',
        optionA: {
            label: '1 HP Transparenzpaket beschließen',
            summary: 'Haushalt -1 HP, Vertrauen +1',
            costHp: 1,
            effects: { vertrauen: 1 }
        },
        optionB: {
            label: 'Aussitzen und Zeit gewinnen',
            summary: 'Vertrauen -1, Stabilität -1',
            costHp: 0,
            effects: { vertrauen: -1, stabilitaet: -1 }
        }
    },
    {
        id: 'neue_rohstoffquelle',
        title: 'Neue Rohstoffquelle',
        category: 'wirtschaft',
        description: 'Im Hochland werden seltene Mineralien entdeckt.',
        optionA: {
            label: 'Abbau genehmigen (+2 HP)',
            summary: 'Haushalt +2 HP, Umwelt -2',
            costHp: -2,
            effects: { umwelt: -2 },
            economicAction: true
        },
        optionB: {
            label: 'Moratorium verhängen',
            summary: 'Umwelt +1, Vertrauen +1',
            costHp: 0,
            effects: { umwelt: 1, vertrauen: 1 }
        }
    },
    {
        id: 'verkehrsengpass',
        title: 'Verkehrsengpass',
        category: 'infrastruktur',
        description: 'Eine wichtige Brücke zwischen Metropole und Industriegürtel ist gesperrt.',
        optionA: {
            label: '1 HP für schnelle Reparatur',
            summary: 'Haushalt -1 HP, Wohlstand bleibt stabil',
            costHp: 1,
            effects: {}
        },
        optionB: {
            label: '3 HP für langfristigen Neubau',
            summary: 'Haushalt -3 HP, Dienste +1, Stabilität +1',
            costHp: 3,
            effects: { dienste: 1, stabilitaet: 1 }
        }
    },
    {
        id: 'kulturelles_grossereignis',
        title: 'Kulturelles Großereignis',
        category: 'kultur',
        description: 'Novara richtet ein internationales Kultur- und Wirtschaftsforum aus.',
        optionA: {
            label: '1 HP in öffentliche Dienste investieren',
            summary: 'Haushalt -1 HP, Vertrauen +1, Dienste +1',
            costHp: 1,
            effects: { vertrauen: 1, dienste: 1 }
        },
        optionB: {
            label: 'Sponsoring für den Haushalt (+2 HP)',
            summary: 'Haushalt +2 HP, Vertrauen -1',
            costHp: -2,
            effects: { vertrauen: -1 }
        }
    }
];
