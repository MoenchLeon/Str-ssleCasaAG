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
