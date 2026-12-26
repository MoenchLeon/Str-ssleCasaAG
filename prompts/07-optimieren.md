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
