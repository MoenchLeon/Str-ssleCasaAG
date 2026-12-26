# Nachweis der Abdeckung

Jeder Punkt der Checkliste mit dem Satz im Prompt, der ihn beauftragt, und dem Test, der ihn belegt.

| Nr. | Phase | Auftrag im Prompt | Nachweis |
|---|---|---|---|
| A1 | 03 | Baukörper mit Vorsprüngen und Balkonnischen in richtigen Massen | npm run abnahme, sued/nord.laenge und .tiefe |
| A2 | 03 | Lage der Häuser zueinander | npm run abnahme, nord.ost, nord.nord |
| A3 | 03 | und Drehung gegen Norden | npm run abnahme, sued/nord.drehung |
| A4 | 03 | Höhen, Satteldach, Lukarnen als Volumen und Gelände mit Gefälle | npm run abnahme, first, eg, dach |
| A5 | 04 | Alle Öffnungen, Lukarnen, Dachfenster, Balkone und Loggien nach Planseite 5 bis 10, echte Tiefe mit Laibung, Rahmen und Glas | npm run abnahme, alle Zählwerte |
| A6 | 03 | Balkone: Haus Süd im Süden, Haus Nord im Norden | npm run abnahme, balkonseite |
| A7 | 04 | Fassadenvergleich | abnahme/ergebnis/overlay-*.png, 8 Bilder |
| A8 | 03 | Nachbarhäuser und Feldstrasse nach Planseite 2 als einfache Körper, nichts weglassen | Screenshot Vogelperspektive neben Planseite 2 |
| A9 | 04 | Bäume an den Standorten von Planseite 5, junge Pflanzung, max. 5 m hoch | npm run abnahme, baeume.maxhoehe |
| A10 | 04 | Material nur nach Plan. Jede Annahme in MATERIAL.md als [OFFEN] | MATERIAL.md gegen Planseite 9 und 10 |
| A11 | 05 | Standort und Brennweite in renders/kameras.json speichern. 01 bis 04 auf 1.60 m Augenhöhe über dem Standort, 28 bis 35 mm. 05 heisst auf der Seite "Luftbild" | renders/kameras.json |
| A12 | 05 | Teil 2, Kontrolle, sobald die Bilder da sind | abnahme/ergebnis/ki-bilder.md |
| A13 | 06 | Bei jedem Bild und beim Modell sichtbar: "Visualisierung, Änderungen vorbehalten". Bei KI-Bildern zusätzlich "KI-unterstützt". Bilder tragen data-visualisierung | Playwright: jedes Bild mit data-visualisierung hat sichtbaren Hinweis |
| A14 | 01 | Prüfe src/data/apartments.json Wert für Wert gegen das PDF. Schreibe dazu einen Vitest, der den Text aus dem PDF liest und alle 16 Wohnungen mit Fläche und Räumen vergleicht | Vitest: apartments.json gegen Text aus dem PDF |
| B1 | 07 | Der 3D-Teil mit allen Texturen max. 3 MB, Ziel 1 MB | npm run abnahme, web.dreidmb |
| B2 | 04 | Budget: max. 150 000 Dreiecke | npm run abnahme, web.dreiecke |
| B3 | 04 | max. 100 Draw Calls inklusive Schatten | npm run abnahme, web.drawcalls |
| B4 | 04 | Texturen max. 2048 px | npm run abnahme, web.textur |
| B5 | 04 | Latten, Fenster, Geländerstäbe, PV-Module und Bäume als Instanzen | Vitest: Anzahl Meshes in der Szene max. 80 |
| B6 | 03 | Nur bei Änderungen rendern (frameloop="demand") | Playwright: Bildzähler bleibt 3 s im Ruhezustand gleich |
| B7 | 07 | Pixeldichte 1 bis 2, bei Bewegung tiefer | Playwright: Canvasgrösse bei Pixeldichte 3 |
| B8 | 06 | Lädt erst nahe am Sichtbereich, vorher Standbild | Playwright: kein three-Paket vor dem Scrollen |
| B9 | 07 | JavaScript beim Start max. 100 KB komprimiert ohne 3D | npm run abnahme, web.startjs |
| B10 | 07 | Bilder als AVIF mit WebP-Ersatz in mehreren Grössen, Hero auf dem Handy max. 250 KB | npm run abnahme, web.hero |
| B11 | 07 | Lighthouse mobil, 3 Läufe, Median: LCP max. 2.5 s | Lighthouse mobil, Median aus 3 |
| B12 | 02 | Bilder und 3D sind graue Flächen mit fester Grösse, damit später nichts springt | Lighthouse mobil, Median aus 3 |
| B13 | 07 | TBT max. 200 ms als Labor-Ersatz für INP | Lighthouse mobil, Median aus 3 |
| B14 | 07 | Echte Handys | Du testest auf 1 iPhone und 1 Android |
| B15 | 07 | Speichertest: 20 Wohnungswechsel und Verlassen des Abschnitts ohne wachsende Geometrien und Texturen | Playwright: renderer.info.memory vorher und nachher |
| C1 | 06 | Ohne WebGL bleibt alles ausser dem Modell nutzbar | Playwright mit abgeschaltetem WebGL |
| C2 | 06 | Bei Kontextverlust Standbild und Knopf "Modell neu laden" | Playwright mit WEBGL_lose_context |
| C3 | 06 | Auf dem Handy scrollt ein Finger die Seite. Das Modell reagiert erst nach Antippen, mit sichtbarem Knopf zum Beenden | Playwright-Touchtest, dazu dein Handytest |
| C4 | 06 | Bedienung: alles per Tastatur mit sichtbarem Fokus | Playwright: Wohnung nur mit Tastatur wählen |
| C5 | 06 | Knöpfe für links, rechts, näher, weiter und zurücksetzen | Playwright: Kamera ändert sich per Klick |
| C6 | 06 | Klickflächen min. 44 x 44 px | Playwright: Masse aller Bedienelemente |
| C7 | 06 | Kontrast min. 4.5 zu 1 und axe ohne Verstösse | axe ohne Verstösse |
| C8 | 06 | Keine Kamerafahrt bei prefers-reduced-motion | Playwright mit reduzierter Bewegung |
| C9 | 06 | Liste und Modell teilen einen Zustand in src/lib | Playwright: alle 16 Wohnungen in beide Richtungen |
| C10 | 02 | Playwright-Test: kein Querscrollen bei 360, 390, 768 und 1440 px, dazu Screenshots | Playwright: Seitenbreite plus Screenshots |
| C11 | 02 | docs/LAYOUT.md | docs/LAYOUT.md, von dir freigegeben |
| D1 | 00 | eine Datei in src mehr als 200 Zeilen hat oder eine Seite in src/pages Logik enthält | npm run pruefe:struktur |
| D2 | 00 | Planmasse, Flächen oder Preise ausserhalb von src/data stehen | npm run pruefe:struktur |
| D3 | 03 | Eine House.tsx mit Parametern für beide Häuser | npm run pruefe:struktur: genau eine House.tsx |
| D4 | 00 | Astro-Projekt im bestehenden Ordner aufsetzen, ohne vorhandene Dateien zu überschreiben. Versionen exakt fixieren | npm ci, astro check, astro build ohne Fehler |
| D5 | 00 | Schutz der Abnahme | git diff gegen Tag start für die 4 geschützten Dateien, siehe Phase 8 |
| E1 | 06 | Impressum | Seite vorhanden, Angaben von Bauherrschaft bestätigt |
| E2 | 06 | und Datenschutzerklärung | Seite vorhanden, Text rechtlich geprüft |
| E3 | 00 | scripts/offen.mjs schreiben: listet alle [OFFEN] mit Datei und Zeile | Liste aller [OFFEN] in BEWEIS.md |
| E4 | 08 | und eine kurze Mail an Bauherrschaft und Architekt, die um Freigabe von Modell, Bildern und Texten bittet | Mail abgelegt; bis dahin noindex |
| E5 | 06 | Kein Original-PDF, kein Schutzraum und keine Technikräume in der gebauten Seite | Suche im Ordner dist |
| E6 | 06 | Schriften selbst hosten. Keine Karten, Analysen oder Einbettungen von fremden Servern | Playwright: Netzwerkanfragen |
| E7 | 06 | Titel, Beschreibung, Vorschaubild, Alt-Texte | Lighthouse SEO min. 95 |
| E8 | 06 | Kontaktformular: solange kein echter Versand eingerichtet ist, klar als Demo kennzeichnen | Testanfrage kommt an |
