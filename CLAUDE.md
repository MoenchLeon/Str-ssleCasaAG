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
