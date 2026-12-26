# Plan: Webseite mit 3D-Modell, Schönholzerswilen

## Technologie-Stack

In dieser Kombination installiert, geprüft und gebaut am 26.12.2026.

| Teil | Technologie | Warum |
|---|---|---|
| Seite | Astro 7.5.3 | Liefert fertiges HTML, JavaScript nur wo nötig |
| Sprache | TypeScript 6.0.3 | Version 7 verträgt sich noch nicht mit @astrojs/check |
| Interaktion | React 19.3.1, nanostores 1.5.5 | Liste und Modell teilen einen Zustand |
| 3D | three 0.188.0, React Three Fiber 9.8.2, drei 10.7.9 | 3D in kleinen Komponenten |
| Sonne | suncalc 2.1.4 | Echter Sonnenstand |
| Tests | Vitest 5.1.2, Playwright 1.66.1, axe 4.14.1, Lighthouse CI 0.18.0 | Messen statt behaupten |
| Hosting | Statisch, frei wählbar | Kein Server nötig |


## So startest du

1. Ordner in VS Code öffnen. Plan als `input/plaene.pdf` ablegen.
2. Im Terminal: `git init`, dann `pip install pymupdf`. Node 22.23.4 oder neuer nötig.
3. In Claude Code: `/plugin install frontend-design@claude-plugins-official` und `/plugin install context7@claude-plugins-official`
4. Nacheinander eingeben, jeweils erst nach deiner Freigabe der letzten Phase:

        Lies CLAUDE.md und führe prompts/00-setup.md aus.
        Führe prompts/01-verstehen.md aus.
        ... bis prompts/08-beweis.md

5. Nach jeder Freigabe: "Committe diese Phase." Zwischen den Phasen `/clear`, damit der Kontext klein bleibt.

Plan selbst prüfen: `node abnahme/pruefe-plan.mjs`


# Checkliste

53 Punkte. Prüfung: **auto** = Test, **sicht** = Bildvergleich, **mensch** = nur du kannst es bestätigen.


## A. Entspricht das Modell der Realität?

| Nr. | Typischer Fehler | Soll | Quelle | Phase | Prüfung |
|---|---|---|---|---|---|
| A1 | Baukörper hat falsche Masse | 27.20 x 12.80 m pro Haus, max. 5 cm Abweichung | Plan-PDF | 03 | auto: npm run abnahme, sued/nord.laenge und .tiefe |
| A2 | Häuser stehen falsch zueinander | Haus Nord 9.2 Grad gegen Haus Süd gedreht, Mitte 3.42 m östlich und 19.87 m nördlich | Plan-PDF | 03 | auto: npm run abnahme, nord.ost, nord.nord |
| A3 | Norden falsch, dadurch falsche Sonne | Haus Süd 9.16 und Haus Nord 18.38 Grad im Uhrzeigersinn gegen Norden | Plan-PDF | 03 | auto: npm run abnahme, sued/nord.drehung |
| A4 | Höhen, Dachneigung oder Gelände falsch | First 577.04 und 575.74, EG 563.80 und 562.50, Dach 39 Grad | Plan-PDF | 03 | auto: npm run abnahme, first, eg, dach |
| A5 | Fenster, Türen oder Lukarnen fehlen oder sind erfunden | Anzahl pro Fassade gemäss referenz.json | Plan-PDF | 04 | auto: npm run abnahme, alle Zählwerte |
| A6 | Balkone auf der falschen Seite | Haus Süd nach Süden, Haus Nord nach Norden | Plan-PDF | 03 | auto: npm run abnahme, balkonseite |
| A7 | Fassade wirkt ähnlich, stimmt aber nicht | Überlagerung mit Planseite 9 und 10, max. 10 cm Versatz an Öffnungen | Plan-PDF | 04 | sicht: abnahme/ergebnis/overlay-*.png, 8 Bilder |
| A8 | Nachbarhäuser und Strasse weggelassen | Umgebung gemäss Planseite 2 vorhanden, vereinfacht | [Downes & Lange 2015, Landscape and Urban Planning 142](https://eprints.whiterose.ac.uk/id/eprint/118090/) | 03 | sicht: Screenshot Vogelperspektive neben Planseite 2 |
| A9 | Zu alte oder erfundene Bäume | Standorte nach Planseite 5, junge Pflanzung max. 5 m hoch | [Downes & Lange 2015, Landscape and Urban Planning 142](https://eprints.whiterose.ac.uk/id/eprint/118090/) | 04 | auto: npm run abnahme, baeume.maxhoehe |
| A10 | Material gezeigt, das nicht feststeht | Nur Planangaben, Annahmen in MATERIAL.md als [OFFEN] | [Downes & Lange 2015, Landscape and Urban Planning 142](https://eprints.whiterose.ac.uk/id/eprint/118090/) | 04 | sicht: MATERIAL.md gegen Planseite 9 und 10 |
| A11 | Unnatürliche Kamera schmeichelt dem Bau | Aussenbilder auf 1.60 m Augenhöhe, 28 bis 35 mm; Luftbild als solches benannt | [Downes & Lange 2015, Landscape and Urban Planning 142](https://eprints.whiterose.ac.uk/id/eprint/118090/) | 05 | auto: renders/kameras.json |
| A12 | KI-Bild verändert das Gebäude | Öffnungen, Dach und Balkone gleich wie Vorlage | Eigener Zielwert | 05 | sicht: abnahme/ergebnis/ki-bilder.md |
| A13 | Besucher hält Visualisierung für Realität | Hinweis direkt bei jedem Bild und beim Modell | [Downes & Lange 2015, Landscape and Urban Planning 142](https://eprints.whiterose.ac.uk/id/eprint/118090/) | 06 | auto: Playwright: jedes Bild mit data-visualisierung hat sichtbaren Hinweis |
| A14 | Falsche Wohnungsdaten | 16 Wohnungen, alle Werte wie im PDF | Plan-PDF | 01 | auto: Vitest: apartments.json gegen Text aus dem PDF |

## B. Ist die Seite leicht genug?

| Nr. | Typischer Fehler | Soll | Quelle | Phase | Prüfung |
|---|---|---|---|---|---|
| B1 | 3D-Teil zu schwer | Alles für 3D zusammen max. 3 MB, eigenes Ziel 1 MB | [Khronos 3D Commerce, Publishing Targets](https://github.com/KhronosGroup/3DC-Asset-Creation/blob/main/asset-creation-guidelines/full-version/sec99_PublishingTargets/PublishingTargets.md), [Google Display & Video, 3D assets guide](https://support.google.com/displayvideo/answer/9794085) | 07 | auto: npm run abnahme, web.dreidmb |
| B2 | Zu viele Dreiecke | max. 150 000 | [Khronos 3D Commerce, Publishing Targets](https://github.com/KhronosGroup/3DC-Asset-Creation/blob/main/asset-creation-guidelines/full-version/sec99_PublishingTargets/PublishingTargets.md) | 04 | auto: npm run abnahme, web.dreiecke |
| B3 | Zu viele Draw Calls | max. 100 inklusive Schatten | [Khronos 3D Commerce, Publishing Targets](https://github.com/KhronosGroup/3DC-Asset-Creation/blob/main/asset-creation-guidelines/full-version/sec99_PublishingTargets/PublishingTargets.md), [React Three Fiber, Scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance) | 04 | auto: npm run abnahme, web.drawcalls |
| B4 | Zu grosse Texturen | max. 2048 px Kantenlänge | [Khronos 3D Commerce, Publishing Targets](https://github.com/KhronosGroup/3DC-Asset-Creation/blob/main/asset-creation-guidelines/full-version/sec99_PublishingTargets/PublishingTargets.md) | 04 | auto: npm run abnahme, web.textur |
| B5 | Hunderte Latten und Fenster als Einzelobjekte | Wiederholte Teile als Instanzen | [React Three Fiber, Scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance), [MDN, WebGL best practices](https://developer.mozilla.org/docs/Web/API/WebGL_API/WebGL_best_practices) | 04 | auto: Vitest: Anzahl Meshes in der Szene max. 80 |
| B6 | Rendert dauernd, Handy wird heiss | Nur bei Änderung rendern | [React Three Fiber, Scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance) | 03 | auto: Playwright: Bildzähler bleibt 3 s im Ruhezustand gleich |
| B7 | Zu hohe Auflösung auf Retina-Displays | Pixeldichte 1 bis 2, sinkt bei Bewegung | [React Three Fiber, Scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance), [MDN, WebGL best practices](https://developer.mozilla.org/docs/Web/API/WebGL_API/WebGL_best_practices) | 07 | auto: Playwright: Canvasgrösse bei Pixeldichte 3 |
| B8 | 3D blockiert den Seitenstart | 3D lädt erst nahe am Sichtbereich, vorher Standbild | Eigener Zielwert | 06 | auto: Playwright: kein three-Paket vor dem Scrollen |
| B9 | Zu viel JavaScript am Anfang | max. 100 KB komprimiert ohne 3D | Eigener Zielwert | 07 | auto: npm run abnahme, web.startjs |
| B10 | Riesige Bilder | AVIF oder WebP, mehrere Grössen, Hero max. 250 KB auf dem Handy | Eigener Zielwert | 07 | auto: npm run abnahme, web.hero |
| B11 | Seite erscheint langsam | LCP max. 2.5 s | [Google web.dev, Web Vitals](https://web.dev/articles/vitals) | 07 | auto: Lighthouse mobil, Median aus 3 |
| B12 | Layout springt | CLS max. 0.1 | [Google web.dev, Web Vitals](https://web.dev/articles/vitals) | 02 | auto: Lighthouse mobil, Median aus 3 |
| B13 | Seite reagiert träge | Labor: TBT max. 200 ms, live: INP max. 200 ms | [Google web.dev, Web Vitals](https://web.dev/articles/vitals) | 07 | auto: Lighthouse mobil, Median aus 3 |
| B14 | Ruckelt auf echten Handys | min. 30 Bilder/s beim Drehen | Eigener Zielwert | 07 | mensch: Du testest auf 1 iPhone und 1 Android |
| B15 | Speicher wächst, Tab stürzt ab | Nach 20 Wohnungswechseln keine zusätzlichen Geometrien und Texturen | [MDN, WebGL best practices](https://developer.mozilla.org/docs/Web/API/WebGL_API/WebGL_best_practices) | 07 | auto: Playwright: renderer.info.memory vorher und nachher |

## C. Kann sie jeder bedienen?

| Nr. | Typischer Fehler | Soll | Quelle | Phase | Prüfung |
|---|---|---|---|---|---|
| C1 | Ohne WebGL leere Seite | Liste und Grundrisse funktionieren ohne 3D | Eigener Zielwert | 06 | auto: Playwright mit abgeschaltetem WebGL |
| C2 | 3D-Kontext geht verloren, schwarze Fläche | Standbild plus Knopf zum Neuladen | [MDN, WebGL best practices](https://developer.mozilla.org/docs/Web/API/WebGL_API/WebGL_best_practices) | 06 | auto: Playwright mit WEBGL_lose_context |
| C3 | Modell fängt das Scrollen auf dem Handy ab | Ein Finger scrollt die Seite, Modell erst nach Antippen | Eigener Zielwert | 06 | mensch: Playwright-Touchtest, dazu dein Handytest |
| C4 | Nur mit Maus bedienbar | Alles per Tastatur, Fokus sichtbar | [W3C, WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) | 06 | auto: Playwright: Wohnung nur mit Tastatur wählen |
| C5 | Drehen nur durch Ziehen möglich | Knöpfe für drehen, zoomen, zurücksetzen | [W3C, WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) | 06 | auto: Playwright: Kamera ändert sich per Klick |
| C6 | Zu kleine Klickflächen | min. 44 x 44 px (WCAG AA verlangt 24) | [W3C, WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) | 06 | auto: Playwright: Masse aller Bedienelemente |
| C7 | Schlechter Kontrast | Text min. 4.5 zu 1 | [W3C, WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) | 06 | auto: axe ohne Verstösse |
| C8 | Bewegung macht Besuchern übel | Keine Kamerafahrt bei prefers-reduced-motion | [W3C, WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) | 06 | auto: Playwright mit reduzierter Bewegung |
| C9 | Liste und Modell zeigen Verschiedenes | Ein gemeinsamer Zustand für beide | Eigener Zielwert | 06 | auto: Playwright: alle 16 Wohnungen in beide Richtungen |
| C10 | Auf dem Handy kaputt | Kein Querscrollen bei 360, 390, 768, 1440 px | Eigener Zielwert | 02 | auto: Playwright: Seitenbreite plus Screenshots |
| C11 | Schön, aber Besucher finden nichts | Zuerst Nutzerziele und Layout, Freigabe vor dem Design | Eigener Zielwert | 02 | mensch: docs/LAYOUT.md, von dir freigegeben |

## D. Ist der Code sauber?

| Nr. | Typischer Fehler | Soll | Quelle | Phase | Prüfung |
|---|---|---|---|---|---|
| D1 | Alles in einer HTML-Datei | Max. 200 Zeilen pro Datei, Struktur nach CLAUDE.md | Eigener Zielwert | 00 | auto: npm run pruefe:struktur |
| D2 | Masse und Preise im Code verstreut | Nur in src/data | Eigener Zielwert | 00 | auto: npm run pruefe:struktur |
| D3 | Zwei Häuser, zweimal Code | Eine Haus-Komponente mit Parametern | Eigener Zielwert | 03 | auto: npm run pruefe:struktur: genau eine House.tsx |
| D4 | Versionen passen nicht zusammen | Exakt fixierte, getestete Versionen | Eigener Zielwert | 00 | auto: npm ci, astro check, astro build ohne Fehler |
| D5 | KI schwächt Tests ab, statt Fehler zu beheben | Die 4 geschützten Dateien in abnahme bleiben unverändert | Eigener Zielwert | 00 | auto: git diff gegen Tag start für die 4 geschützten Dateien, siehe Phase 8 |

## E. Recht und Inhalt

| Nr. | Typischer Fehler | Soll | Quelle | Phase | Prüfung |
|---|---|---|---|---|---|
| E1 | Impressum fehlt | Name und Kontaktadresse vollständig | [UWG Art. 3 Abs. 1 lit. s (via IT-Recht Kanzlei)](https://www.it-recht-kanzlei.de/impressum-schweiz.html) | 06 | mensch: Seite vorhanden, Angaben von Bauherrschaft bestätigt |
| E2 | Datenschutzerklärung fehlt | Eigene Seite, im Fuss verlinkt | [KMU-Portal des Bundes, Datenschutz](https://www.kmu.admin.ch/kmu/de/home/praktisches-wissen/kmu-betreiben/e-commerce/erstellung-e-commerce-site/e-commerce-sites-und-datenschutz.html) | 06 | mensch: Seite vorhanden, Text rechtlich geprüft |
| E3 | Erfundene Angaben oder Preise | Fehlendes heisst [OFFEN] | Eigener Zielwert | 00 | auto: Liste aller [OFFEN] in BEWEIS.md |
| E4 | Veröffentlicht ohne Erlaubnis | Schriftliches OK von Bauherrschaft und Architekt | Eigener Zielwert | 08 | mensch: Mail abgelegt; bis dahin noindex |
| E5 | Sicherheitsrelevante Pläne online | Kein Original-PDF, kein Schutzraum, keine Technik | Eigener Zielwert | 06 | auto: Suche im Ordner dist |
| E6 | Schriften oder Karten laden von Dritten | Keine fremden Server vor Einwilligung | Eigener Zielwert | 06 | auto: Playwright: Netzwerkanfragen |
| E7 | Schlecht auffindbar oder teilbar | Titel, Beschreibung, Vorschaubild, sinnvolle Alt-Texte | Eigener Zielwert | 06 | auto: Lighthouse SEO min. 95 |
| E8 | Formular tut nur so, als würde es senden | Echter Versand getestet oder klar als Demo gekennzeichnet | Eigener Zielwert | 06 | mensch: Testanfrage kommt an |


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


# CLAUDE.md

````text
# Projekt: 2 Mehrfamilienhäuser, Feldstrasse, 8577 Schönholzerswilen

Webseite mit 3D-Wohnungswahl. Einzige Quelle: `input/plaene.pdf`. Bauherrschaft: Strässle Casa AG.

## Arbeitsweise
- Eine Phase pro Auftrag (`prompts/00` bis `08`). Nie eine Phase vorziehen.
- Am Ende jeder Phase: Tests laufen lassen, Screenshots zeigen, Ergebnis kurz melden, stoppen, auf Freigabe warten.
- Codes wie [A3] verweisen auf `abnahme/checkliste.json`.
- `abnahme/checkliste.json`, `referenz.json`, `vergleiche.mjs` und `pruefe-plan.mjs` sind schreibgeschützt. Schlägt ein Test fehl, wird der Code korrigiert, nie der Sollwert oder der Test. Hältst du einen Sollwert für falsch: stoppen und mit Planseite begründen.
- Nichts erfinden. Fehlendes als `[OFFEN]` markieren. Schweizer Rechtschreibung (ss statt ß).

## Stack
Astro, TypeScript strict (Version 6, nicht 7), React nur für interaktive Teile, React Three Fiber und drei, nanostores.
Vor 3D-Code lesen: https://threejs.org/docs/llms.txt, https://r3f.docs.pmnd.rs/llms.txt, https://drei.docs.pmnd.rs/llms.txt

## Struktur
    src/pages/                  Seiten, keine Logik
    src/layouts/                Grundgerüst
    src/components/sections/    ein Abschnitt pro Datei
    src/components/apartments/  Liste, Filter, Detail, Grundriss
    src/components/three/       Scene, House, Roof, Dormer, Balcony, Openings, Slats,
                                Terrain, Context, Trees, ApartmentVolume, Lights, CameraRig
    src/data/                   geometry.json, apartments.json
    src/lib/                    Zustand, Umrechnungen, messen.ts
    src/styles/                 tokens.css, global.css
    tests/                      Vitest und Playwright

## Coderegeln
- Max. 200 Zeilen pro Datei. Nie alles in eine Datei.
- Masse, Flächen und Preise stehen nur in `src/data`, nie im Code.
- Beide Häuser nutzen dieselbe `House.tsx` mit Parametern.
- Farben und Abstände nur über `tokens.css`.

## Koordinaten (kritisch)
- 1 Einheit = 1 m. +X = Ost, -Z = Nord, Y = Höhe über Meer minus 563.80. Nullpunkt: Mitte Haus Süd.
- **Die Grundrissblätter sind nicht nach Norden ausgerichtet.** Sie sind gegen den Lageplan (Seite 2) um 9.16 Grad gedreht.
- Haus Süd: `rotation.y = -9.16 Grad`. Mitte (0, 0).
- Haus Nord: derselbe Haustyp um 180 Grad gedreht, `rotation.y = -(180 + 18.38) Grad`. Mitte 3.42 m Ost, 19.87 m Nord.
- «Mitte» = Mitte des Rechtecks 27.20 x 12.80 aus Wänden und Balkonen, ohne Dachüberstand.

## Zählregeln für die Abnahme
- `fenster`: Fenster in EG bis 2. OG auf dieser Fassade, ohne Lukarnen, Dachfenster, Balkontüren und Loggien.
- `balkontueren`: verglaste Türen parallel zur Fassade, inklusive Sitzplätze im EG. Fenster und Türen in den Seitenwänden der Balkonnischen zählen nicht.
- `balkone`: nur 1. und 2. OG. `loggien`: Dachgeschoss, an den Giebelseiten.
- `lukarnen`: Anzahl Lukarnen, nicht deren Fenster (je 2).
- `drehung`: Winkel der Längsachse gegen Osten im Uhrzeigersinn, 0 bis 180 Grad.
- `eg` und `first`: Meter über Meer. `balkonseite`: "sued" oder "nord".
- Werte pro Phase prüfen: `node abnahme/vergleiche.mjs abnahme/ergebnis/ist.json sued,nord` prüft nur das Gebäude.

````

# prompts/00-setup.md

````text
# Phase 0: Projekt aufsetzen

Lies zuerst CLAUDE.md und abnahme/checkliste.json. Baue noch nichts Sichtbares.

1. Astro-Projekt im bestehenden Ordner aufsetzen, ohne vorhandene Dateien zu überschreiben. Versionen exakt fixieren [D4]:
   astro 7.5.3, @astrojs/react 7.1.11, react und react-dom 19.3.1, three 0.188.0, @react-three/fiber 9.8.2, @react-three/drei 10.7.9, nanostores 1.5.5, @nanostores/react 2.0.1, suncalc 2.1.4.
   Entwicklung: typescript 6.0.3, @astrojs/check 0.9.12, vitest 5.1.2, @playwright/test 1.66.1, @axe-core/playwright 4.14.1, @lhci/cli 0.18.0, dazu die passenden @types.
2. Ordnerstruktur gemäss CLAUDE.md anlegen.
3. scripts/pruefe-struktur.mjs schreiben, Befehl `npm run pruefe:struktur`. Er schlägt fehl, wenn:
   - eine Datei in src mehr als 200 Zeilen hat oder eine Seite in src/pages Logik enthält [D1]
   - Planmasse, Flächen oder Preise ausserhalb von src/data stehen [D2]
   - es ab Phase 3 nicht genau eine House.tsx gibt
4. Befehl `npm run abnahme`: startet die gebaute Seite, schreibt Messwerte nach abnahme/ergebnis/ist.json und ruft abnahme/vergleiche.mjs auf. Vorerst nur das Gerüst.
5. Schutz der Abnahme [D5]: In .claude/settings.json Bearbeiten und Schreiben für die vier geschützten Dateien in abnahme verbieten. abnahme/ergebnis bleibt beschreibbar.
6. scripts/offen.mjs schreiben: listet alle [OFFEN] mit Datei und Zeile [E3].
7. `npm ci`, `astro check`, `astro build` und `npm audit` ausführen. Meldungen zu reinen Build-Werkzeugen nur auflisten, nicht mit --force beheben.

Danach: Git-Commit und Tag `start`. Stoppen.
````

# prompts/01-verstehen.md

````text
# Phase 1: Pläne verstehen

Kein Webseiten-Code. Ziel: Du kennst das Gebäude, und die Daten stimmen.

1. Rendere input/plaene.pdf mit 200 dpi nach input/png. Schau alle 10 Seiten an, Fassaden und Grundrisse zusätzlich in Ausschnitten.
2. Das PDF enthält Vektoren. Miss, statt zu schätzen: Führe scripts/plan_messen.py aus und erweitere es für Fenster, Türen, Lukarnen, Dachfenster, PV-Felder, Wege, Bäume und Nachbarhäuser. Massstäbe: Seite 1 1:250, Seite 2 1:500, alle anderen 1:100.
3. Schreibe src/data/geometry.json: jedes Mass in Metern mit Planseite und Vermerk "beschriftet" oder "gemessen". Bei Abweichung gilt das beschriftete Mass.
4. Prüfe src/data/apartments.json Wert für Wert gegen das PDF. Schreibe dazu einen Vitest, der den Text aus dem PDF liest und alle 16 Wohnungen mit Fläche und Räumen vergleicht [A14].
5. Schreibe docs/GEBAEUDE.md: Beschreibe in eigenen Worten beide Häuser, ihre Lage zueinander, jede der 8 Fassaden mit Anzahl Öffnungen, Dach, Gelände, Eingänge und Umgebung.
6. Liste Widersprüche im Plan und offene Fragen auf.

Stoppen. Ich lese docs/GEBAEUDE.md, bevor es weitergeht.
````

# prompts/02-layout.md

````text
# Phase 2: Layout

Kein 3D, keine Bilder, keine Farben.

1. docs/LAYOUT.md [C11]: Wer besucht die Seite, was wollen diese Personen in den ersten 30 Sekunden wissen, was sollen sie tun? Leite daraus Abschnitte und Reihenfolge ab.
2. Zwei klar verschiedene Layouts als ASCII-Skizze, je für Desktop und Handy, mit Vor- und Nachteil. **Stoppen, ich wähle eines.**
3. Gewähltes Layout in Graustufen bauen, mit echten Daten aus apartments.json. Wohnungsliste und Filter nach Haus, Geschoss und Zimmern funktionieren bereits.
4. Bilder und 3D sind graue Flächen mit fester Grösse, damit später nichts springt [B12].
5. Playwright-Test: kein Querscrollen bei 360, 390, 768 und 1440 px, dazu Screenshots [C10].

Screenshots zeigen und stoppen.
````

# prompts/03-volumen.md

````text
# Phase 3: 3D nur als graue Volumen

Eigene Seite /modell. Keine Fenster, keine Materialien. Zuerst muss die Geometrie stimmen.

Bauen, alles aus src/data/geometry.json:
1. Eine House.tsx mit Parametern für beide Häuser [D3].
2. Baukörper mit Vorsprüngen und Balkonnischen in richtigen Massen [A1]. Ausnahme: Haus Nord hat oben in der Nordostecke den kleineren Balkon mit 11.52 m2.
3. Lage der Häuser zueinander [A2] und Drehung gegen Norden [A3] nach dem Abschnitt Koordinaten in CLAUDE.md. Sonnenstand mit suncalc für Schönholzerswilen berechnen, nicht von Hand setzen.
4. Höhen, Satteldach, Lukarnen als Volumen und Gelände mit Gefälle [A4].
5. Balkone: Haus Süd im Süden, Haus Nord im Norden [A6].
6. Nachbarhäuser und Feldstrasse nach Planseite 2 als einfache Körper, nichts weglassen [A8].
7. Nur bei Änderungen rendern (frameloop="demand") [B6].

Messen:
- src/lib/messen.ts misst die gebaute Szene (Bounding Boxes, Weltmatrizen, Instanzzahlen) und liefert die Schlüssel aus abnahme/referenz.json. Es darf weder referenz.json noch geometry.json lesen, sonst prüft sich der Code selbst.
- Nur in Entwicklung und Test über window.__messen() erreichbar.
- `npm run abnahme` für alle Werte zu Lage, Massen, Höhen und Balkonen ausführen und korrigieren, bis sie stimmen.

Zeigen: Aufsicht mit Lageplan Seite 2 überlagert, Ansicht von Süden, Osten und Westen, Vogelperspektive und Schatten am 21. Juni und 21. Dezember um 12 Uhr. Stoppen.
````

# prompts/04-details.md

````text
# Phase 4: 3D-Details

Erst beginnen, wenn die Volumen freigegeben sind.

1. Alle Öffnungen, Lukarnen, Dachfenster, Balkone und Loggien nach Planseite 5 bis 10, echte Tiefe mit Laibung, Rahmen und Glas [A5].
2. Latten, Fenster, Geländerstäbe, PV-Module und Bäume als Instanzen [B5].
3. Material nur nach Plan: Verputz Haus Süd weiss, Haus Nord creme, vertikale Lattung, graubraunes Dach. Jede Annahme in MATERIAL.md als [OFFEN] [A10].
4. Bäume an den Standorten von Planseite 5, junge Pflanzung, max. 5 m hoch [A9].
5. Licht: Sonne, Umgebungslicht, weiche Schatten. Schatten nur neu berechnen, wenn sich die Sonne ändert.
6. Eine unsichtbare Klickfläche pro Wohnung mit der id aus apartments.json.
7. Status je Wohnung aus src/lib/wohnungen.ts sichtbar machen: frei, reserviert und vergeben (verkauft oder vermietet) klar unterscheidbar und nie nur über die Farbe, vergebene dezent grau. Solange statusIstBeispiel gilt, am Modell als Beispiel kennzeichnen.

Budget: max. 150 000 Dreiecke [B2], max. 100 Draw Calls inklusive Schatten [B3], Texturen max. 2048 px [B4]. Fugen und Putzstruktur über Normal Maps, nicht über Geometrie.

Fassadenvergleich [A7]:
- Jede der 8 Fassaden orthografisch und rechtwinklig zum gedrehten Haus rendern.
- Massstabsgleich halbtransparent über den Ausschnitt von Planseite 9 oder 10 legen, nach abnahme/ergebnis/overlay-<haus>-<seite>.png.
- Jedes Bild selbst ansehen. Abweichungen über 10 cm auflisten und korrigieren. Mindestens 2 Durchgänge.

`npm run abnahme` muss für alle Gebäudewerte grün sein. Die 8 Overlays zeigen und stoppen.
````

# prompts/05-bilder.md

````text
# Phase 5: Bildvorlagen und Kontrolle

Teil 1, Vorlagen:
1. Rendere nach renders/ mit 2400 x 1600 px, ohne Bedienelemente, senkrechte Linien gerade:
   - 01-strasse: Haus Süd von Südwesten von der Feldstrasse
   - 02-hof: Blick in den Hof zwischen den Häusern
   - 03-balkon: Haus Süd, Balkon 2. Obergeschoss, Blick nach Süden
   - 04-nord: Haus Nord von Nordwesten, mit ehrlichem Schatten
   - 05-luft: Luftbild von Südosten
2. Standort und Brennweite in renders/kameras.json speichern. 01 bis 04 auf 1.60 m Augenhöhe über dem Standort, 28 bis 35 mm. 05 heisst auf der Seite "Luftbild" [A11].
3. Zu jeder Vorlage den Sonnenstand (Datum, Uhrzeit) notieren.

Stoppen. Ich erzeuge die Bilder mit prompts/bilder-gpt.md und lege sie in input/bilder.

Teil 2, Kontrolle, sobald die Bilder da sind [A12]:
Vergleiche jedes Bild mit seiner Vorlage. Zähle Fenster, Balkone, Lukarnen, Geschosse und Eingänge einzeln. Prüfe Dachform, Schattenrichtung, Nachbarhäuser und Baumhöhe. Ergebnis als Tabelle in abnahme/ergebnis/ki-bilder.md mit bestanden oder abgelehnt und Begründung. Abgelehnte Bilder nicht verwenden. An ihrer Stelle steht die Vorlage.
````

# prompts/06-design.md

````text
# Phase 6: Design und Inhalt

Freigegebenes Layout beibehalten. Nutze den frontend-design Skill.

Gestaltung: ruhig, architektonisch. Putzweiss, Holz-Graubraun, Anthrazit, ein Akzent. Grosse Bilder, klare Typografie. Keine Standard-Kartenoptik, keine Farbverläufe, keine Werbefloskeln. Texte nur aus Planfakten.

3D-Wohnungswahl:
1. Lädt erst nahe am Sichtbereich, vorher Standbild [B8].
2. Liste und Modell teilen einen Zustand in src/lib [C9]. Wahl zeigt Grundriss, Räume, Flächen und Status.
3. Ohne WebGL bleibt alles ausser dem Modell nutzbar [C1]. Bei Kontextverlust Standbild und Knopf "Modell neu laden" [C2].
4. Auf dem Handy scrollt ein Finger die Seite. Das Modell reagiert erst nach Antippen, mit sichtbarem Knopf zum Beenden [C3].
5. Knöpfe für links, rechts, näher, weiter und zurücksetzen [C5].
6. Keine Kamerafahrt bei prefers-reduced-motion [C8].

Bedienung: alles per Tastatur mit sichtbarem Fokus [C4], Klickflächen min. 44 x 44 px [C6], Kontrast min. 4.5 zu 1 und axe ohne Verstösse [C7].

Grundrisse: pro Wohnungstyp ein sauberes SVG nach Planseite 5 bis 7 mit Raumname, Fläche und Nordpfeil. Beachte die 9.16 Grad zwischen Blatt und Norden.

Inhalt und Recht:
- Bei jedem Bild und beim Modell sichtbar: "Visualisierung, Änderungen vorbehalten". Bei KI-Bildern zusätzlich "KI-unterstützt". Bilder tragen data-visualisierung [A13].
- Impressum [E1] und Datenschutzerklärung [E2] als eigene Seiten, im Fuss verlinkt, unbekannte Angaben als [OFFEN].
- Kein Original-PDF, kein Schutzraum und keine Technikräume in der gebauten Seite [E5].
- Schriften selbst hosten. Keine Karten, Analysen oder Einbettungen von fremden Servern [E6].
- Titel, Beschreibung, Vorschaubild, Alt-Texte [E7]. Bis zur Freigabe noindex.
- Kontaktformular: solange kein echter Versand eingerichtet ist, klar als Demo kennzeichnen [E8].

Für jeden Punkt mit Prüfung "auto" den Test aus der Checkliste schreiben. Screenshots bei 390, 768 und 1440 px zeigen und stoppen.
````

# prompts/07-optimieren.md

````text
# Phase 7: Optimieren

Zuerst messen, dann ändern. Vorher-Nachher-Tabelle führen. Die Optik darf nicht sichtbar schlechter werden.

1. Lighthouse mobil, 3 Läufe, Median: LCP max. 2.5 s [B11], TBT max. 200 ms als Labor-Ersatz für INP [B13], CLS max. 0.1.
2. JavaScript beim Start max. 100 KB komprimiert ohne 3D [B9]. Der 3D-Teil mit allen Texturen max. 3 MB, Ziel 1 MB [B1].
3. Bilder als AVIF mit WebP-Ersatz in mehreren Grössen, Hero auf dem Handy max. 250 KB [B10].
4. Pixeldichte 1 bis 2, bei Bewegung tiefer [B7].
5. Speichertest: 20 Wohnungswechsel und Verlassen des Abschnitts ohne wachsende Geometrien und Texturen [B15].
6. Echte Handys [B14]: Baue unter /modell?fps eine Anzeige für Bilder pro Sekunde und gib mir eine kurze Anleitung zum Testen im gleichen WLAN. Schätze diesen Wert nie selbst. Im Testbrowser ohne Grafikkarte ist er wertlos.
7. Lighthouse SEO min. 95.

Danach `npm run abnahme` komplett. Stoppen.
````

# prompts/08-beweis.md

````text
# Phase 8: Beweis

Prüfe die fertige Seite, als hättest du sie nicht gebaut. Starte dafür einen Subagenten, der nur CLAUDE.md, abnahme/ und die gebaute Seite kennt.

1. `git diff --exit-code start -- abnahme/checkliste.json abnahme/referenz.json abnahme/vergleiche.mjs abnahme/pruefe-plan.mjs`
2. `npm ci`, `npx astro check`, `npm run build`, `npm test`, `npm run pruefe:struktur`, `npm run abnahme`
3. Schreibe BEWEIS.md mit genau einer Zeile für jeden Punkt in abnahme/checkliste.json:
   Nr. | Soll | Gemessen | Ergebnis | Beleg (Testname, Datei oder Screenshot)
   - Ergebnis ist ERFÜLLT, NICHT ERFÜLLT oder WARTET AUF MENSCH.
   - Ohne Beleg gibt es kein ERFÜLLT.
   - Punkte mit Prüfung "mensch" sind immer WARTET AUF MENSCH, bis ich sie bestätige.
4. Gegenprobe: Verschiebe in einer Kopie Haus Nord um 1 m und entferne ein Fenster. Die Abnahme muss beide Fehler melden. Danach Kopie löschen.
5. Bei NICHT ERFÜLLT: beheben und Schritt 1 bis 3 komplett wiederholen.
6. Liste aller [OFFEN] und eine kurze Mail an Bauherrschaft und Architekt, die um Freigabe von Modell, Bildern und Texten bittet [E4]. Bis zur schriftlichen Freigabe bleibt noindex aktiv.
````

# prompts/bilder-gpt.md

````text
# Bild-Prompts für GPT

Pro Bild einen neuen Chat öffnen und die Vorlage aus renders/ anhängen. Ergebnis mit gleichem Dateinamen nach input/bilder legen.

## Grundprompt aussen (für 01 bis 05)
Verwandle die angehängte 3D-Vorlage in eine fotorealistische Architekturvisualisierung.

Unverändert bleiben: Kamerastandpunkt, Bildausschnitt, Proportionen, Dachform sowie Anzahl, Grösse und Position aller Fenster, Türen, Balkone, Lukarnen und PV-Module. Auch Nachbarhäuser, Strasse und Gelände bleiben. Nichts hinzufügen, nichts entfernen.

Verbessere nur Oberflächen und Licht: feiner mineralischer Verputz in der Farbe der Vorlage, vertikale Holzlattung in Graubraun, graubraunes Dach. Glas mit zurückhaltender Spiegelung. Junge, frisch gepflanzte Bäume in der Höhe der Vorlage, Rasen, einfache Wege.

Licht und Schatten kommen aus derselben Richtung wie in der Vorlage. Schweizer Dorf im Thurgau, leicht bewölkter Himmel. Keine Menschenmengen, keine Luxusautos, keine Berge, keine Texte, keine Logos. Querformat 3:2.

## Zusatz je Bild
- **01-strasse:** Blick von der Feldstrasse, Vormittag im Juni, ein Velo beim Eingang erlaubt.
- **02-hof:** Gemeinschaftsgarten mit Sitzbänken und Spielfläche wie in der Vorlage, ruhige Stimmung.
- **03-balkon:** Tisch mit sechs Stühlen, Geländer mit vertikalen Latten, Aussicht auf die Häuser gegenüber, keine erfundene Fernsicht.
- **04-nord:** Diese Seite liegt im Schatten. Weiches, helles Tageslicht, keine direkte Sonne auf der Nordfassade.
- **05-luft:** Dächer mit PV-Modulen genau wie in der Vorlage.

## Innenraum (Grundriss der Wohnung anhängen)
Fotorealistischer Innenraum nach dem angehängten Grundriss: offener Wohn-, Ess- und Kochbereich mit 42 m2 und Kochinsel, Raumhöhe rund 2.45 m. Blick aus der Sofaecke Richtung Küche. Fenster, Türen und Kücheninsel genau wie im Plan. Schlichte Möbel in normaler Grösse, Holzboden, weisse Wände, natürliches Tageslicht. Keine Texte.

Auf der Seite zusätzlich beschriften: "Einrichtungsbeispiel". Boden, Küche und Raumhöhe sind Annahmen und vom Architekten zu bestätigen.

## Korrektur, wenn etwas verändert wurde
Das Gebäude wurde verändert: [z.B. ein Fenster im 1. Obergeschoss links fehlt]. Stelle es genau nach der Vorlage wieder her. Alles andere bleibt gleich.
````
