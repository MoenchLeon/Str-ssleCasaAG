# Phase 4: 3D-Details

Erst beginnen, wenn die Volumen freigegeben sind.

1. Alle Öffnungen, Lukarnen, Dachfenster, Balkone und Loggien nach Planseite 5 bis 10, echte Tiefe mit Laibung, Rahmen und Glas [A5].
2. Latten, Fenster, Geländerstäbe, PV-Module und Bäume als Instanzen [B5].
3. Material nur nach Plan: Verputz Haus Süd weiss, Haus Nord creme, vertikale Lattung, graubraunes Dach. Jede Annahme in MATERIAL.md als [OFFEN] [A10].
4. Bäume an den Standorten von Planseite 5, junge Pflanzung, max. 5 m hoch [A9].
5. Licht: Sonne, Umgebungslicht, weiche Schatten. Schatten nur neu berechnen, wenn sich die Sonne ändert.
6. Eine unsichtbare Klickfläche pro Wohnung mit der id aus apartments.json.

Budget: max. 150 000 Dreiecke [B2], max. 100 Draw Calls inklusive Schatten [B3], Texturen max. 2048 px [B4]. Fugen und Putzstruktur über Normal Maps, nicht über Geometrie.

Fassadenvergleich [A7]:
- Jede der 8 Fassaden orthografisch und rechtwinklig zum gedrehten Haus rendern.
- Massstabsgleich halbtransparent über den Ausschnitt von Planseite 9 oder 10 legen, nach abnahme/ergebnis/overlay-<haus>-<seite>.png.
- Jedes Bild selbst ansehen. Abweichungen über 10 cm auflisten und korrigieren. Mindestens 2 Durchgänge.

`npm run abnahme` muss für alle Gebäudewerte grün sein. Die 8 Overlays zeigen und stoppen.
