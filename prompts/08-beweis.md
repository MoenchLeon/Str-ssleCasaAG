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
