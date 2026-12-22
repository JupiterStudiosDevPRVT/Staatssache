# STAATSSACHE – Republik Novara

Ein rundenbasiertes, mobiles Politik-Brettspiel für **2–6 Personen** im lokalen **Hot-Seat-Modus** (ein gemeinsames Gerät). Entwickelt mit **HTML5**, **CSS3** und reinem **ES6+ JavaScript** – ohne Frameworks, ohne Serverpflicht und direkt kompatibel mit **GitHub Pages**.

## Spielprinzip
Die Spieler übernehmen sechs unterschiedliche fiktive Parteien in der Republik Novara (**Bürgerbund**, **Zukunftswerk**, **Freiraum**, **Sozialpakt**, **Marktforum**, **Grünlinie**). Über 4, 6 oder 8 Runden entscheiden sie über Ereignisse, den Staatshaushalt, regionale Unterstützung, Gesetzesvorhaben, Änderungsanträge und Koalitionsverträge.

- **Siegbedingung**: Die Partei mit den meisten Mandatspunkten am Ende gewinnt – **aber**: Sinkt **Vertrauen** oder **Stabilität** auf `0`, verlieren alle gemeinsam!
- **Detaillierte Regelklärungen**: Siehe [`GAME_RULES.md`](GAME_RULES.md).

## Projektstruktur
```text
/
├── index.html          # Einstiegspunkt & Screens (Menü, Setup, Spielbrett, Spielende)
├── styles.css          # Mobile-First Brettspiel-Design
├── GAME_RULES.md       # Verbindliche Regelpräzisierungen
├── PROGRESS.md         # Entwicklungsprotokoll
├── README.md           # Projektdokumentation
├── data/               # Spielinhalte (Parteien, Regionen, Gesetze, Ereignisse, Ziele)
└── js/                 # Modulare Spiellogik & UI-Anbindung
    ├── main.js
    ├── gameState.js
    ├── rules.js
    ├── actions.js
    ├── voting.js
    ├── negotiations.js
    ├── turnManager.js
    ├── scoring.js
    ├── storage.js
    └── ui.js
```

## Lokal starten & GitHub Pages
Da die Anwendung moderne **ES6-Module** (`type="module"`) verwendet, sollte sie über einen lokalen Webserver oder direkt über **GitHub Pages** geöffnet werden:

```bash
# Lokal z. B. mit Python:
python -m http.server 8080
```
Anschließend im Browser `http://localhost:8080` öffnen.

### GitHub Pages Deployment
1. Repository auf GitHub hochladen.
2. In den Repository-Einstellungen unter **Pages** den Branch `main` (Root `/`) auswählen.
3. Das Spiel ist sofort unter der GitHub-Pages-URL spielbar. Spielstände werden lokal im `localStorage` des Browsers gesichert.
