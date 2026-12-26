# Layout [C11]

Stand: Layout A ist am 26.12.2026 gewählt und in Graustufen gebaut. Layout B bleibt als Vergleich stehen.

## Wer besucht die Seite

Zielgruppen stehen nicht im Plan. Diese Liste ist eine Annahme, abgeleitet aus dem Angebot (12 Wohnungen mit 4.5 und 4 mit 3.5 Zimmern, ländliche Lage).

| Wer | Will in den ersten 30 Sekunden wissen | Soll tun |
|---|---|---|
| **Interessierte**, zum Beispiel Familien oder Paare (Hauptgruppe) | Wo ist das? Wie gross? Was ist noch frei? Was kostet es? | Eine Wohnung auswählen und dazu anfragen |
| **Wiederkehrende**, die eine Wohnung im Auge haben | Ist sie noch frei? | Direkt zur Wohnung, Link teilen, anfragen |
| **Mitentscheidende**, zum Beispiel Partner oder Eltern, oft per Link am Handy | Welche Wohnung ist gemeint, wie ist sie geschnitten? | Grundriss und Flächen ansehen |
| **Nachbarschaft** | Was wird gebaut, wie gross? | Bild und Lage ansehen |

## Was daraus folgt

1. Ort, Zimmerzahl und «10 von 16 frei» gehören auf den ersten Bildschirm.
2. Die Wohnungswahl ist das Hauptwerkzeug, alles andere stützt sie.
3. Haus, Geschoss und Lage bestimmen die Ausrichtung. Haus Süd hat die Balkone nach Süden zur Strasse, Haus Nord nach Norden zum Feld. Das steht offen bei jeder Wohnung.
4. Die Anfrage beginnt immer bei einer Wohnung, damit das Formular sie schon kennt.
5. Fehlen Miete oder Kaufpreis, steht dort `[OFFEN]`, kein Ersatztext.

## In beiden Layouts gleich

- **Filter:** Haus, Geschoss, Zimmer, dazu «nur freie anzeigen».
- **Zähler:** «10 von 16 frei» zählt immer alle Wohnungen. Die Zahl der Treffer steht getrennt daneben.
- **Status:** immer als Wort plus Farbmarke. Verkaufte bleiben in der Liste, ohne Preis und Anfrage-Knopf.
- **Beispiel:** Solange die Status nicht echt sind, steht «Status sind Beispiele» beim Zähler und «Beispiel» bei jedem Status.
- **Farbe:** Phase 2 bleibt in Graustufen. Einzige Ausnahme sind die drei Statusfarben.
- **3D und Bilder:** graue Flächen mit fester Grösse [B12]. Zuerst steht ein Standbild, 3D lädt später [B8].

In den Skizzen heisst `●` frei, `◐` reserviert, `○` verkauft. Die Status sind Beispiele, die Flächen echt.

---

## Layout A: «Wählen zuerst»

Die Wohnungswahl ist der Einstieg. Modell und Liste stehen nebeneinander, Details öffnen sich daneben, ohne dass die Übersicht verschwindet.

Reihenfolge: Kopf mit Fakten, Wohnungswahl, Bilder, Lage und Umgebung, Kontakt, Fuss.

### Desktop

```
+----------------------------------------------------------------------+
| Feldstrasse, Schönholzerswilen          Wohnungen Bilder Lage Kontakt|
+----------------------------------------------------------------------+
| 2 Häuser, 16 Wohnungen, 3.5 und 4.5 Zimmer                           |
| 10 von 16 frei   (Status sind Beispiele)                             |
+-------------------------------------+--------------------------------+
|                                     | Haus [Alle][Süd][Nord]         |
|                                     | Geschoss [Alle v] Zimmer [Alle]|
|                                     | [x] nur freie     10 Treffer   |
|      STANDBILD, SPÄTER 3D           +--------------------------------+
|      bleibt beim Scrollen stehen    | S-EG-O   4.5 Zi  115.54 m²     |
|                                     | ● Frei (Beispiel)   [OFFEN]    |
|      Klick auf Wohnung =            +--------------------------------+
|      Auswahl in der Liste           | S-1OG-W  4.5 Zi  115.33 m²     |
|                                     | ● Frei (Beispiel)   [OFFEN]    |
|                                     +--------------------------------+
|                                     | S-2OG-W  4.5 Zi  115.33 m²  ...|
+-------------------------------------+--------------------------------+
   nach der Wahl wird die rechte Spalte zum Detail:
                                      +--------------------------------+
                                      | < zurück zur Liste             |
                                      | S-1OG-W  ● Frei (Beispiel)     |
                                      | [ GRUNDRISS              ]     |
                                      | Räume und Flächen              |
                                      | Balkon 12.32 m², nach Süden    |
                                      | Preis [OFFEN]                  |
                                      | [ Diese Wohnung anfragen ]     |
                                      +--------------------------------+
| [ BILD ]            [ BILD ]            [ BILD ]                     |
+----------------------------------------------------------------------+
| Lage und Umgebung:  [ LAGEPLAN ]        Hof, Einstellhalle, Zugang   |
+----------------------------------------------------------------------+
| Kontakt: Wohnung [S-1OG-W v]  Name  E-Mail  Nachricht  [ Senden ]    |
+----------------------------------------------------------------------+
| Impressum  Datenschutz                                               |
+----------------------------------------------------------------------+
```

### Handy

```
+--------------------------+     nach der Wahl:
| Feldstrasse          [≡] |     +--------------------------+
+--------------------------+     | < Liste                  |
| 2 Häuser, 16 Wohnungen   |     | S-1OG-W                  |
| 3.5 und 4.5 Zimmer       |     | ● Frei (Beispiel)        |
| 10 von 16 frei           |     | [ GRUNDRISS            ] |
| (Status sind Beispiele)  |     | 4.5 Zi, 115.33 m²        |
+--------------------------+     | Räume und Flächen        |
| STANDBILD, SPÄTER 3D     |     | Balkon nach Süden        |
| antippen zum Drehen      |     | Preis [OFFEN]            |
+--------------------------+     +--------------------------+
| [Filter]   [x] nur freie |     | [ Wohnung anfragen ]     |
| 10 Treffer               |     +--------------------------+
+--------------------------+       Knopf bleibt unten stehen
| S-EG-O  4.5 Zi 115.54 m² |
| ● Frei (Beispiel)        |
+--------------------------+
| S-1OG-W 4.5 Zi 115.33 m² |
| ● Frei (Beispiel)        |
+--------------------------+
| ...                      |
| Bilder, Lage, Kontakt    |
+--------------------------+
```

**Vorteil:** Kürzester Weg zur freien Wohnung. Modell und Liste erklären sich gegenseitig, die Auswahl ist nie ausser Sicht.

**Nachteil:** Wirkt eher wie ein Werkzeug als wie eine Einladung, die Bilder kommen erst danach. Da das Modell schon oben steht, startet 3D erst beim ersten Scrollen oder Antippen, bis dahin sieht man das Standbild.

---

## Layout B: «Haus zuerst»

Die Seite erzählt von oben nach unten: grosses Bild, Ort, Häuser, dann die Wahl. Ausgewählt wird in einer Haustafel, die aufgebaut ist wie das Gebäude: Geschosse übereinander, West links, Ost rechts.

Reihenfolge: Bild mit Fakten, Projekt, Lage und Umgebung, 3D-Modell, Haustafel, Kontakt, Fuss.

### Desktop

```
+----------------------------------------------------------------------+
|                                                                      |
|                     GROSSES BILD, volle Breite                       |
|                                                                      |
|  Zwei Mehrfamilienhäuser, Feldstrasse, Schönholzerswilen             |
|  16 Wohnungen, 10 frei (Beispiel)          [ Zu den Wohnungen ]      |
+----------------------------------------------------------------------+
| Projekt: kurzer Text aus Planfakten     [ BILD ]                     |
+----------------------------------------------------------------------+
| [ LAGEPLAN ]                            Lage, Hof, Zugang            |
+----------------------------------------------------------------------+
|              STANDBILD, SPÄTER 3D, volle Breite                      |
+----------------------------------------------------------------------+
| Haus [Alle] Geschoss [Alle] Zimmer [Alle] [ ] nur freie              |
| 10 von 16 frei   (Status sind Beispiele)                16 Treffer   |
+-----------------------------------+----------------------------------+
| HAUS SÜD, Balkone nach Süden      | HAUS NORD, Balkone nach Norden   |
|       West           Ost          |       West           Ost         |
| DG   [3.5 ● Frei ]  [3.5 ◐ Res. ] | DG   [3.5 ○ Verk.]  [3.5 ● Frei ]|
| 2.OG [4.5 ● Frei ]  [4.5 ○ Verk.] | 2.OG [4.5 ● Frei ]  [4.5 ● Frei ]|
| 1.OG [4.5 ● Frei ]  [4.5 ◐ Res. ] | 1.OG [4.5 ● Frei ]  [4.5 ◐ Res. ]|
| EG   [4.5 ○ Verk.]  [4.5 ● Frei ] | EG   [4.5 ● Frei ]  [4.5 ● Frei ]|
+-----------------------------------+----------------------------------+
| Detail öffnet sich unter der Tafel, volle Breite:                    |
| S-1OG-W ● Frei  [ GRUNDRISS       ]  Räume, Flächen, Preis [OFFEN]   |
|                                      [ Diese Wohnung anfragen ]      |
+----------------------------------------------------------------------+
| Kontakt                                                              |
+----------------------------------------------------------------------+
| Impressum  Datenschutz                                               |
+----------------------------------------------------------------------+
```

### Handy

```
+--------------------------+     weiter unten:
| Feldstrasse          [≡] |     +--------------------------+
+--------------------------+     | [ Süd ]  [ Nord ]        |
|                          |     | [Filter]   [ ] nur freie |
|   GROSSES BILD           |     | 10 von 16 frei           |
|                          |     | (Status sind Beispiele)  |
| 16 Wohnungen             |     +--------------------------+
| 10 frei (Beispiel)       |     |        West      Ost     |
| [ Zu den Wohnungen ]     |     | DG    3.5 Zi    3.5 Zi   |
+--------------------------+     |       ● Frei    ◐ Res.   |
| Projekt                  |     | 2.OG  4.5 Zi    4.5 Zi   |
+--------------------------+     |       ● Frei    ○ Verk.  |
| [ LAGEPLAN ]             |     | 1.OG  4.5 Zi    4.5 Zi   |
+--------------------------+     |       ● Frei    ◐ Res.   |
| STANDBILD, SPÄTER 3D     |     | EG    4.5 Zi    4.5 Zi   |
+--------------------------+     |       ○ Verk.   ● Frei   |
                                 +--------------------------+
                                 | Detail unter der Tafel   |
                                 | Kontakt                  |
                                 +--------------------------+
```

**Vorteil:** Starker erster Eindruck, das Bild trägt die Seite. Die Haustafel zeigt alle Status auf einen Blick, auch ohne 3D. 3D lädt von selbst erst beim Hinscrollen.

**Nachteil:** Mehr Weg bis zur Wohnung, vor allem am Handy. Die Tafel zeigt kaum Flächen und Preise, Vergleichen braucht mehr Klicks. Die Seite hängt stark an der Qualität des ersten Bildes.

---

## Empfehlung

**Layout A.** Es beantwortet die Fragen der Hauptgruppe am schnellsten und nutzt die 3D-Wahl als Kern der Seite. Layout B ist besser, wenn die Seite vor allem Stimmung wecken soll.

## Entscheid

Gewählt: **Layout A**. Miete und Kauf werden beide gezeigt, die Bestätigung der Bauherrschaft fehlt noch, siehe `docs/STATUS.md`.

Jede Wohnung hat eine eigene Adresse zum Teilen, zum Beispiel `/#S-1OG-W`.
