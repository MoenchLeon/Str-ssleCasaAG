# Phase 1: Pläne verstehen

Kein Webseiten-Code. Ziel: Du kennst das Gebäude, und die Daten stimmen.

1. Rendere input/plaene.pdf mit 200 dpi nach input/png. Schau alle 10 Seiten an, Fassaden und Grundrisse zusätzlich in Ausschnitten.
2. Das PDF enthält Vektoren. Miss, statt zu schätzen: Führe scripts/plan_messen.py aus und erweitere es für Fenster, Türen, Lukarnen, Dachfenster, PV-Felder, Wege, Bäume und Nachbarhäuser. Massstäbe: Seite 1 1:250, Seite 2 1:500, alle anderen 1:100.
3. Schreibe src/data/geometry.json: jedes Mass in Metern mit Planseite und Vermerk "beschriftet" oder "gemessen". Bei Abweichung gilt das beschriftete Mass.
4. Prüfe src/data/apartments.json Wert für Wert gegen das PDF. Schreibe dazu einen Vitest, der den Text aus dem PDF liest und alle 16 Wohnungen mit Fläche und Räumen vergleicht [A14].
5. Schreibe docs/GEBAEUDE.md: Beschreibe in eigenen Worten beide Häuser, ihre Lage zueinander, jede der 8 Fassaden mit Anzahl Öffnungen, Dach, Gelände, Eingänge und Umgebung.
6. Liste Widersprüche im Plan und offene Fragen auf.

Stoppen. Ich lese docs/GEBAEUDE.md, bevor es weitergeht.
