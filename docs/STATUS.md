# Status einer Wohnung ändern

1. `src/data/apartments.json` öffnen und die Wohnung über ihre `id` suchen, zum Beispiel `S-1OG-W`.
   Aufbau: Haus (`S` Süd, `N` Nord), Geschoss (`EG`, `1OG`, `2OG`, `DG`), Lage (`W` West, `O` Ost).
2. In diesem Block die Zeile `status` ändern, klein geschrieben und mit Anführungszeichen:

   ```json
   "status": "reserviert"
   ```

3. Prüfen mit `npm run build`. Danach die Seite neu veröffentlichen, erst dann sehen Besucher die Änderung.

## Erlaubte Werte

| Wert | Bedeutung | Preis und Anfrage-Knopf |
|---|---|---|
| `frei` | verfügbar | ja |
| `reserviert` | zurückgelegt, noch nicht vergeben | ja |
| `verkauft` | verkauft, nicht erlaubt bei `miete` | nein, Wohnung bleibt sichtbar |
| `vermietet` | vermietet, nicht erlaubt bei `kauf` | nein, Wohnung bleibt sichtbar |

Bei einem Tippfehler bricht der Build ab und nennt die Wohnung:

```
src/data/apartments.json: ungültiger Status
  S-1OG-W: "resverviert"
Erlaubt bei beides: frei, reserviert, verkauft, vermietet
```

## Miete, Kauf oder beides

[OFFEN] Ob die Wohnungen vermietet oder verkauft werden, muss die Bauherrschaft bestätigen. Eingestellt ist vorläufig beides. Umstellen in `src/data/angebot.json` bei `vermarktung`:

| Wert | Seite zeigt | Erlaubte Status |
|---|---|---|
| `beides` | Miete und Kaufpreis | alle vier |
| `miete` | nur Miete | `frei`, `reserviert`, `vermietet` |
| `kauf` | nur Kaufpreis | `frei`, `reserviert`, `verkauft` |

Passt ein Status nicht mehr zur Einstellung, bricht der Build ab und nennt die Wohnung.

## Preise eintragen

In `src/data/apartments.json` pro Wohnung `mietpreis` (CHF pro Monat) und `preis` (Kaufpreis in CHF), als Zahl ohne Anführungszeichen und Trennzeichen. Solange dort `null` steht, zeigt die Seite `[OFFEN]`. Der Test «keine erfundenen Preise» verlangt zurzeit `null` und muss mit den ersten echten Preisen angepasst werden, ebenso die Prüfung auf `[OFFEN]` in `tests/auswahl.test.ts`.

## Von Beispiel auf echt umstellen

[OFFEN] Alle 16 Status sind zurzeit erfunden, damit man jede Darstellung sieht.

1. Zuerst **alle 16** Wohnungen auf den echten Stand setzen.
2. Dann in `src/data/angebot.json` `"statusIstBeispiel": false` setzen. Damit entfällt der Hinweis «Beispiel» auf der ganzen Seite.

## Für Entwickler

Die Werte sind nur in `src/lib/status.ts` definiert. Komponenten lesen die geprüften Daten aus `src/lib/wohnungen.ts`, nie direkt aus `src/data`.
