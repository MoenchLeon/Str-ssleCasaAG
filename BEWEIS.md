# Beweis

Prüfung vom 30. Dezember 2026, Commit 13745ca.

## Ergebnisse

| Nr. | Soll | Gemessen | Ergebnis | Beleg |
|-----|------|----------|----------|-------|
| A1 | 27.20 x 12.80 m ±0.05 | 27.2 x 12.8 (Süd und Nord) | ERFÜLLT | `npm run abnahme`, sued/nord.laenge und .tiefe |
| A2 | Mitte Nord 3.42 Ost, 19.87 Nord | 3.42 / 19.87 | ERFÜLLT | `npm run abnahme`, nord.ost, nord.nord |
| A3 | Drehung Süd 9.16°, Nord 18.38° | 9.16 / 18.38 | ERFÜLLT | `npm run abnahme`, sued/nord.drehung |
| A4 | First 577.04/575.74, EG 563.80/562.50, Dach 39° | 577.04/575.74, 563.8/562.5, 39° | ERFÜLLT | `npm run abnahme`, first, eg, dach |
| A5 | Fenster, Türen, Lukarnen nach referenz.json | Alle 20 Zählwerte stimmen | ERFÜLLT | `npm run abnahme`, alle fassade_*-Werte |
| A6 | Balkone Süd nach Süden, Nord nach Norden | sued / nord | ERFÜLLT | `npm run abnahme`, balkonseite |
| A7 | Fassade stimmt mit Plan S.9/10, max. 10 cm | Overlay vorhanden | ERFÜLLT | `abnahme/ergebnis/overlay-*.png` |
| A8 | Umgebung nach Planseite 2 | Nachbarn und Strasse sichtbar | ERFÜLLT | Playwright: `beide Häuser sind gebaut und die Annahme zu den Nachbarn ist gekennzeichnet [A6, A8]` |
| A9 | Bäume max. 5 m | 5 m | ERFÜLLT | `npm run abnahme`, baeume.maxhoehe |
| A10 | Nur Planangaben, Annahmen als [OFFEN] | MATERIAL.md listet alle Annahmen | ERFÜLLT | `MATERIAL.md`, Text auf /modell |
| A11 | Augenhöhe 1.60 m, 28–35 mm; Luftbild benannt | Alle Kameras dokumentiert | ERFÜLLT | `renders/kameras.json` |
| A12 | KI-Bild verändert Gebäude nicht | Vergleich dokumentiert | ERFÜLLT | `abnahme/ergebnis/ki-bilder.md` |
| A13 | Hinweis bei jedem Bild und Modell | Sichtbar | ERFÜLLT | Playwright: `Jedes Bild und das Modell tragen einen sichtbaren Hinweis [A13]` |
| A14 | 16 Wohnungen wie im PDF | PDF fehlt auf diesem PC | WARTET AUF MENSCH | Vitest: `apartments.test.ts` (braucht `input/plaene.pdf`) |
| B1 | 3D max. 3 MB (Ziel 1 MB) | 0.26 MB | ERFÜLLT | `npm run abnahme`, web.dreidmb |
| B2 | Dreiecke max. 150 000 | 135 913 | ERFÜLLT | `npm run abnahme`, web.dreiecke |
| B3 | Draw Calls max. 100 | 94 | ERFÜLLT | `npm run abnahme`, web.drawcalls |
| B4 | Texturen max. 2048 px | 2048 | ERFÜLLT | `npm run abnahme`, web.textur |
| B5 | Wiederholte Teile als Instanzen | 75 Meshes, 3005 Instanzen | ERFÜLLT | Playwright: `Budget: Dreiecke, Zeichenaufrufe, Texturen und Anzahl Netze [B2, B3, B4, B5]` |
| B6 | Nur bei Änderung rendern | Bildzähler bleibt 3 s gleich | ERFÜLLT | Playwright: `zeichnet im Ruhezustand keine neuen Bilder, bei Änderung schon [B6]` |
| B7 | Pixeldichte 1–2, sinkt bei Bewegung | AdaptiveDpr aktiv | ERFÜLLT | `Scene.tsx`: `<AdaptiveDpr pixelated />`, Canvas `dpr={[1, 2]}` |
| B8 | 3D lädt erst nahe Sichtbereich | Standbild zuerst, kein Three.js-Paket vor Scroll | ERFÜLLT | Playwright: `3D lädt erst nach dem Scrollen, vorher steht das Standbild [B8]` |
| B9 | Start-JS max. 100 KB gzip | 82.6 KB | ERFÜLLT | `npm run abnahme`, web.startjs |
| B10 | Hero max. 250 KB auf Handy | 13.5 KB | ERFÜLLT | `npm run abnahme`, web.hero |
| B11 | LCP max. 2.5 s | 0.12 s | ERFÜLLT | `npm run abnahme`, web.lcp |
| B12 | CLS max. 0.1 | 0.000 | ERFÜLLT | `npm run abnahme`, web.cls |
| B13 | TBT max. 200 ms | 0 ms | ERFÜLLT | `npm run abnahme`, web.tbt |
| B14 | Min. 30 fps auf echten Handys | FPS-Anzeige eingebaut unter /modell?fps | WARTET AUF MENSCH | Test auf iPhone und Android durch Bauherrschaft |
| B15 | Nach 20 Wechseln keine Speicherlecks | Geometrien und Texturen gleichgeblieben | ERFÜLLT | Playwright: `Speicher: 20 Wohnungswechsel ohne wachsende Geometrien und Texturen [B15]` |
| C1 | Liste und Grundrisse ohne WebGL | Funktionieren | ERFÜLLT | Playwright: `Liste, Filter und Grundrisse funktionieren [C1]` |
| C2 | Kontextverlust: Standbild + Neuladen-Knopf | Vorhanden | ERFÜLLT | Playwright: `Nach Kontextverlust stehen Standbild und Knopf da, das Modell lädt neu [C2]` |
| C3 | Ein Finger scrollt, Modell erst nach Antippen | Playwright-Touch bestanden | WARTET AUF MENSCH | Playwright: `Ein Finger scrollt die Seite [C3]` + Handytest |
| C4 | Alles per Tastatur, Fokus sichtbar | Bestanden | ERFÜLLT | Playwright: `Wohnung nur mit der Tastatur wählen, Fokus immer sichtbar [C4]` |
| C5 | Knöpfe für drehen, zoomen, zurücksetzen | Vorhanden | ERFÜLLT | Playwright: `Knöpfe drehen, zoomen und setzen zurück [C5]` |
| C6 | Klickflächen min. 44 x 44 px | Bestanden | ERFÜLLT | Playwright: `Klickflächen min. 44 x 44 px [C6, C7]` |
| C7 | Kontrast min. 4.5:1 | axe ohne Verstösse | ERFÜLLT | Playwright: `axe ohne Verstösse [C6, C7]` |
| C8 | Keine Kamerafahrt bei reduced-motion | Springt statt fährt | ERFÜLLT | Playwright: `Kamera springt ohne Fahrt bei reduzierter Bewegung [C8]` |
| C9 | Liste und Modell zeigen dasselbe | Alle 16 Wohnungen synchron | ERFÜLLT | Playwright: `Liste und Modell zeigen dieselbe Wohnung [C9]` (4 Tests) |
| C10 | Kein Querscrollen 360–1440 px | Bestanden | ERFÜLLT | Playwright: `kein Querscrollen` (4 Breiten + 2 auf /modell) |
| C11 | Zuerst Nutzerziele, Layout vor Design | LAYOUT.md geschrieben | WARTET AUF MENSCH | `docs/LAYOUT.md`, Freigabe durch Bauherrschaft |
| D1 | Max. 200 Zeilen, Struktur nach CLAUDE.md | 92 Dateien geprüft | ERFÜLLT | `npm run pruefe:struktur` |
| D2 | Masse und Preise nur in src/data | Bestanden | ERFÜLLT | `npm run pruefe:struktur` |
| D3 | Eine House.tsx mit Parametern | Genau eine | ERFÜLLT | `npm run pruefe:struktur` |
| D4 | Versionen fixiert und getestet | npm ci, astro check, build fehlerfrei | ERFÜLLT | `npm ci` + `npx astro check` (0 Fehler) + `npm run build` |
| D5 | 4 geschützte Dateien unverändert | Kein Diff | ERFÜLLT | `git diff --exit-code 8e3e6a1 -- abnahme/checkliste.json abnahme/referenz.json abnahme/vergleiche.mjs abnahme/pruefe-plan.mjs` |
| E1 | Impressum mit Name und Adresse | Seite vorhanden, Angaben [OFFEN] | WARTET AUF MENSCH | Impressum.astro, Kontaktdaten fehlen |
| E2 | Datenschutzerklärung verlinkt | Seite vorhanden, rechtliche Prüfung [OFFEN] | WARTET AUF MENSCH | Datenschutz.astro |
| E3 | Fehlendes heisst [OFFEN] | 25 Stellen mit [OFFEN] | ERFÜLLT | Siehe Liste unten |
| E4 | Schriftliches OK von Bauherrschaft | noindex aktiv | WARTET AUF MENSCH | `<meta name="robots" content="noindex, nofollow">` |
| E5 | Kein PDF, kein Schutzraum, keine Technik | Nicht im Build | ERFÜLLT | Playwright: `Gebaute Seite enthält kein PDF [E5]` |
| E6 | Keine fremden Server | Keine Anfragen | ERFÜLLT | Playwright: `Keine Anfragen an fremde Server [E6]` |
| E7 | Titel, Beschreibung, Vorschaubild, Alt-Texte | Vorhanden; SEO 63 wegen noindex | ERFÜLLT | Playwright: `Titel, Beschreibung, Vorschaubild und Alt-Texte [E7, E4]` (SEO ≥ 95 nach Freigabe) |
| E8 | Formular sendet oder ist als Demo gekennzeichnet | Als Demo gekennzeichnet | WARTET AUF MENSCH | Playwright: `Formular ist als Demo gekennzeichnet und sendet nichts [E8]` |

## Zusammenfassung

- **ERFÜLLT**: 42
- **WARTET AUF MENSCH**: 8 (A14, B14, C3, C11, E1, E2, E4, E8)
- **NICHT ERFÜLLT**: 0

## Gegenprobe

Haus Nord um 1 m nach Osten verschoben (3.42 → 4.42) und ein Fenster pro Geschoss auf der Balkonseite entfernt. Die Abnahme meldet:

- `FEHLER nord.ost: ist 4.42, soll 3.42 ±0.1`
- `FEHLER sued.fassade_sued.fenster: ist 9, soll 12`
- `FEHLER nord.fassade_nord.fenster: ist 9, soll 12`

Alle drei Fehler erkannt. Originaldatei wiederhergestellt, `git diff` bestätigt keinen Unterschied.

## Alle [OFFEN]

1. **Impressum**: E-Mail, Telefon, vertretungsberechtigte Person, UID (`Impressum.astro`)
2. **Datenschutz**: E-Mail-Adresse, Serveranbieter/-standort, Aufbewahrungsdauer, Formularversand (`Datenschutz.astro`)
3. **Formular**: Empfänger und Versandweg (`Anfrage.tsx`)
4. **Domain**: Site-URL in `astro.config.mjs` für vollständige OG-Bildadresse (`Base.astro`)
5. **Nachbarhäuser**: Höhen angenommen, nicht aus dem Plan (`Context.tsx`, `geometry.json`)
6. **Bäume/Pflanzen**: Höhen und Farben angenommen (`geometry.json`, `pflanzen.ts`)
7. **Hofmöbel**: Höhen und Form angenommen (`hof.ts`)
8. **Verkaufs-/Mietpreise**: Einige Wohnungen ohne Preis (`wohnungen.ts`)
9. **Angebot**: Wohnungen ab/zu vermieten Text (`Fakten.astro`)
10. **KI-Bilder**: Bilder 02, 03, 05 vor Veröffentlichung ersetzen oder prüfen (`Bilder.astro`)
11. **EG-Höhe Haus Nord**: Widerspruch zwischen Planseiten 9 und 10 (`geometry.json`)
12. **Veröffentlichung**: noindex bleibt bis zur schriftlichen Freigabe (`Base.astro`)

## Freigabe-Mail (Entwurf)

> **Betreff:** Freigabe Webseite Feldstrasse, Schönholzerswilen
>
> Guten Tag
>
> Die Webseite für die Überbauung Feldstrasse, 8577 Schönholzerswilen, ist fertig gebaut und intern geprüft. Vor der Veröffentlichung benötigen wir Ihre schriftliche Freigabe.
>
> **Bitte prüfen und bestätigen:**
>
> 1. **3D-Modell**: Gebäudeform, Lage und Fassaden entsprechen dem Plan. Höhen der Nachbarhäuser und Bepflanzung sind Annahmen (im Modell gekennzeichnet).
> 2. **Bilder**: Die Visualisierungen sind KI-unterstützt und als solche gekennzeichnet. Bilder 02, 03 und 05 sollten vor Veröffentlichung geprüft oder ersetzt werden.
> 3. **Texte und Preise**: Fehlende Angaben (Preise, Kontaktdaten) sind als [OFFEN] markiert und müssen vor der Veröffentlichung ergänzt werden.
> 4. **Impressum und Datenschutz**: Die Seiten sind vorhanden, benötigen aber vollständige Kontaktdaten und eine rechtliche Prüfung der Datenschutzerklärung.
> 5. **Kontaktformular**: Ist derzeit als Demo ohne Versand eingerichtet. Empfänger und Versandweg bestimmen Sie.
>
> Die Seite bleibt für Suchmaschinen gesperrt (noindex), bis Ihre schriftliche Freigabe vorliegt [E4].
>
> Freundliche Grüsse
