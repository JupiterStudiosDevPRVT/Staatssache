# STAATSSACHE – Verbindliche Spielregeln & Regelklärungen

Dieses Dokument ergänzt `Politik_Simulation_Spielkonzept.pdf` und hält alle Regelpräzisierungen fest, die für eine konsistente digitale Umsetzung getroffen wurden.

## 1. Spielaufbau & Ressourcen
- **Spielerzahl**: 2 bis 6 Personen im Hot-Seat-Modus auf einem Gerät. Ungenutzte Parteien werden nicht von einer KI gesteuert, sondern gelten als neutrale Abgeordnete im Parlament (sie enthalten sich bei Abstimmungen).
- **Spielmodi**:
  - **Kurzpartie**: 4 Runden (reduzierte Folgekosten / Krisen-Schonung im optionalen Familienmodus).
  - **Standard**: 6 Runden.
  - **Langpartie**: 8 Runden.
- **Staatswerte** (Skala 0–10, Startwert 5):
  - Wohlstand, Vertrauen, Stabilität, Umwelt, Öffentliche Dienste.
- **Staatshaushalt (HP)**: Startet mit **5 HP**, Maximum **8 HP**.
  - Zu Beginn jeder **Haushaltsphase** erhält der Staat **4 Basis-HP** plus einen Wohlstandsbonus:
    - Wohlstand 0–3: +0 HP
    - Wohlstand 4–6: +1 HP
    - Wohlstand 7–10: +2 HP
  - Laufende Folgekosten aus aktiven Gesetzen werden anschließend abgezogen (Haushalt fällt nicht unter 0 HP; fehlende HP senken stattdessen die Stabilität um 1).
- **Einfluss**: Jede Partei startet mit **3 Einfluss** (Maximum **5**) und erhält zu Beginn jedes eigenen Zuges **+1 Einfluss** (bis max. 5).
- **Aktionspunkte (AP)**:
  - Bei 3–6 Spielern: **2 AP** pro Zug.
  - Bei 2 Spielern: **3 AP** pro Zug (wie im Konzept S. 6 vorgeschlagen, damit ausreichend Interaktion entsteht).
  - Nicht genutzte AP verfallen am Ende des Zuges.

## 2. Präzisierte Regelentscheidungen (Unklarheiten aus dem Konzept)

### 2.1 Parteifähigkeiten im Detail
1. **Bürgerbund** (*Ausgleich und breite Koalitionen*): Darf **einmal pro Runde** die Aktion *Verhandeln* für **0 AP** ausführen (und ohne zusätzliche Einflusskosten einen Koalitionsvertrag vorschlagen).
2. **Zukunftswerk** (*Innovation und langfristige Investitionen*): Einmal pro Runde kostet ein **Investitionsgesetz** bei Annahme **1 HP weniger** für den Staatshaushalt, sofern Zukunftswerk mit **Ja** gestimmt oder es eingebracht hat.
3. **Freiraum** (*Regionale Selbstbestimmung*): Darf **einmal pro Runde** eine regionale Maßnahme (*Region besuchen*) für **0 AP** zusätzlich ausführen.
4. **Sozialpakt** (*Öffentliche Dienste und Zusammenhalt*): Wird ein **Dienstleistungsgesetz** erfolgreich verabschiedet (und ist finanzierbar), steigt **Vertrauen zusätzlich um +1** (max. 1x pro Runde).
5. **Marktforum** (*Wirtschaft und Unternehmertum*): Wird ein **Wirtschaftsgesetz** erfolgreich verabschiedet oder eine wirtschaftsfreundliche Ereignisoption gewählt, steigt **Wohlstand zusätzlich um +1** (max. 1x pro Runde).
6. **Grünlinie** (*Umwelt und nachhaltige Entwicklung*): **Einmal pro Partie** kann Grünlinie bei einem **Umweltgesetz** die Kosten für den Staatshaushalt um **1 HP senken** (wird bei Einbringung oder Ja-Stimme aktivierbar/angewendet).

### 2.2 Abstimmungen & Gesetzesfinanzierung
- Auf die Tagesordnung können pro Runde bis zu **3 offene Gesetze** gesetzt werden. Ein Gesetz kann nicht zweimal in derselben Runde eingebracht werden.
- **Änderungsantrag** (1 AP + 1 Einfluss): Jedes Gesetz auf der Tagesordnung besitzt vordefinierte, thematisch passende Änderungsoptionen (z. B. „Kosten +1 HP, dafür Umwelt +1“ oder „Kosten -1 HP, dafür regionale Wirkung entfällt“). Pro Gesetz darf jeder Spieler maximal einen Änderungsantrag stellen.
- **Abstimmung**: Jeder aktive Spieler stimmt nacheinander mit **Ja**, **Nein** oder **Enthaltung**. Enthaltungen zählen nicht als Nein-Stimmen. Ein Gesetz ist angenommen, wenn `Ja > Nein` (bei Gleichstand scheitert es).
- **Zahlungsfähigkeit**: Kann der Staat die HP-Kosten eines angenommenen Gesetzes nicht bezahlen, scheitert die Umsetzung des Gesetzes mangels Deckung (HP bleiben unverändert, Vertrauen sinkt um 1 wegen gebrochenen Versprechens).

### 2.3 Koalitionen & Vertragsbruch
- Über die Aktion *Verhandeln* (1 AP) schließen zwei Parteien einen Koalitionsvertrag mit bis zu 3 Punkten (z. B. gemeinsames Gesetz unterstützen, Zielwert halten, politische Belohnung).
- **Vertragserfüllung**: Läuft ein Vertrag am Ende der nächsten Runde aus und die Bedingungen wurden eingehalten, erhalten beide Partner am Spielende **+2 Mandatspunkte** (einmalig pro eingehaltenem Vertrag, max. +2 für diese Kategorie oder gestaffelt).
- **Offene Kündigung**: Eine Partei kann einen Vertrag offen kündigen: Sie verliert **1 Einfluss**, aber kein Vertrauen.
- **Vertragsbruch**: Stimmt eine Partei gegen ein im Vertrag vereinbartes Gesetz (oder bricht das Zielwert-Versprechen), gilt der Vertrag als gebrochen: Der Vertragsbrecher verliert **2 Einfluss** und der Staatswert **Vertrauen sinkt um 1**.

### 2.4 Krisen & Gemeinsame Niederlage
- Sinkt ein beliebiger Staatswert am Ende einer Phase auf **2 oder niedriger**, wird eine **Krisenmarkierung** für diesen Wert aktiviert.
- Sind **2 oder mehr Krisenmarkierungen** gleichzeitig aktiv, verschärft sich die nächste Ereigniskarte (zusätzlich -1 HP oder -1 Stabilität bei Untätigkeit).
- Mit der Aktion **Krisenmaßnahme** (2 AP) kann ein Spieler im eigenen Zug sofort auf eine aktive Krise reagieren (+1 auf einen kriselnden Staatswert oder Entschärfung der aktuellen Ereignis-Krise).
- **Gemeinsame Niederlage**: Sinkt **Vertrauen** oder **Stabilität** auf **0**, endet die Partie sofort für alle mit einer gemeinsamen Niederlage – unabhängig von den Mandatspunkten.

### 2.5 Mandatspunkte-Wertung (Spielende)
Nur wenn der Staat überlebt (Vertrauen > 0 und Stabilität > 0), wird der Sieger ermittelt:
- **Geheimes Parteiziel erfüllt**: +5 Punkte
- **Öffentliches Parteiziel**: +3 Punkte (voll erfüllt) bzw. +1 Punkt (teilweise erfüllt)
- **Regionale Hochburgen**: +1 Punkt je Region mit Zustimmung 3 (max. +3 Punkte)
- **Gesetzesbeteiligung**: +1 Punkt je verabschiedetem Gesetz, das die Partei eingebracht oder mit Ja unterstützt hat (max. +3 Punkte)
- **Krisenbewältigung**: +2 Punkte, wenn die Partei mindestens eine Krisenmaßnahme erfolgreich durchgeführt hat und am Ende keine Krise ungelöst eskaliert ist (bzw. +2 bei insgesamt stabiler Staatsführung ohne Kollaps)
- **Vertragstreue**: +2 Punkte, wenn ein Koalitionsvertrag bis zum Ablauf eingehalten wurde.
