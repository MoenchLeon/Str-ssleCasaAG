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
