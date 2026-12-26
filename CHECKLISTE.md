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
