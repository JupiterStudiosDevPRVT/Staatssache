/**
 * Die fünf Regionen der Republik Novara.
 */
export const REGIONS = [
    {
        id: 'nordhafen',
        name: 'Nordhafen',
        icon: '⚓',
        shortDesc: 'Seehandel, Werften und maritime Logistik',
        interests: ['Handel', 'Häfen', 'Arbeitsplätze'],
        conflict: 'Wachstum gegen Umweltbelastung',
        needs: ['Arbeitsplätze', 'Hafenausbau'],
        mapPos: { x: 24, y: 22 }
    },
    {
        id: 'waldmark',
        name: 'Waldmark',
        icon: '🌲',
        shortDesc: 'Naturschutz, Forstwirtschaft und ländlicher Raum',
        interests: ['Natur', 'Landwirtschaft', 'Infrastruktur'],
        conflict: 'Schutzgebiete gegen neue Verkehrswege',
        needs: ['Naturschutz', 'Landverkehr'],
        mapPos: { x: 74, y: 24 }
    },
    {
        id: 'industrieguertel',
        name: 'Industriegürtel',
        icon: '🏭',
        shortDesc: 'Produktion, Energieversorgung und Fachkräfte',
        interests: ['Industrie', 'Energie', 'Ausbildung'],
        conflict: 'Investitionen gegen Kosten',
        needs: ['Energie', 'Fachkräfte'],
        mapPos: { x: 28, y: 66 }
    },
    {
        id: 'hochland',
        name: 'Hochland',
        icon: '⛰️',
        shortDesc: 'Bergregion, Tourismus und Grundversorgung',
        interests: ['Verkehr', 'Versorgung', 'Tourismus'],
        conflict: 'Erreichbarkeit gegen Landschaftsschutz',
        needs: ['Anbindung', 'Versorgung'],
        mapPos: { x: 76, y: 64 }
    },
    {
        id: 'metropole',
        name: 'Metropole',
        icon: '🏛️',
        shortDesc: 'Hauptstadt, Bildung, Kultur und Wohnraum',
        interests: ['Wohnen', 'Bildung', 'Kultur', 'Verkehr'],
        conflict: 'Wohnraum gegen Haushaltsbelastung',
        needs: ['Wohnraum', 'Nahverkehr'],
        mapPos: { x: 50, y: 44 }
    }
];
