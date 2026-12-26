# Kontrolle der KI-Bilder [A12]

## Stand und Entscheid, 26. Dezember 2026
Der Auftraggeber verwendet die Bilder vorläufig als **Platzhalter**, auch die abgelehnten. Sie werden voraussichtlich ersetzt. Damit gilt die Regel «abgelehnte Bilder nicht verwenden» bis dahin nicht. **[OFFEN] Vor der Veröffentlichung ersetzen oder neu prüfen: 02, 03, 05.** [A12] ist für diese drei nicht erfüllt.

| Bild | Verwendete Fassung | Ergebnis | Verbleibende Abweichungen |
|---|---|---|---|
| 01-strasse | erste | bestanden, mit Vorbehalt | Nachbarhäuser und breite Strasse vorne erfunden |
| 02-hof | erste | abgelehnt | Haus Süd: Holzlattung auf der Hofseite fehlt, Verputz beige statt weiss. Die zweite Fassung ist schlechter: Fenster wurden zu offenen Loggien, Lattung an Haus Nord fehlt, ein Baum zu viel |
| 03-balkon | erste | abgelehnt | Aussicht erfunden |
| 04-nord | zweite | bestanden, mit Vorbehalt | Loggia, Wiese und Dachbahnen stimmen jetzt. Vorsprung vorne verputzt statt mit Lattung, 2 statt 3 sichtbare Dachfenster |
| 05-luft | zweite | abgelehnt | Bäume, Hausfarben und Spielfläche besser. Loggien ganz mit Latten geschlossen, Dach anthrazit statt graubraun |

Nicht verwendete Fassungen liegen in `input/bilder/alt/`. Der Rest dieser Datei beschreibt die erste Prüfung.

## Erste Prüfung

Von Auge verglichen, Bild neben Vorlage, 26. Dezember 2026. Vorlagen in `renders/`, KI-Bilder in `input/bilder/`.
Abgelehnt wird, was das Gebäude verändert oder beim Hauptmotiv etwas Falsches zeigt. Abgelehnte Bilder werden nicht verwendet, an ihrer Stelle steht die Vorlage.

| Bild | Ergebnis | Begründung |
|---|---|---|
| 01-strasse | **bestanden, mit Vorbehalt** | Gebäude stimmt. Umgebung verändert, siehe unten |
| 02-hof | **abgelehnt** | Haus Süd: Vorsprung auf der Hofseite verputzt statt mit Holzlattung |
| 03-balkon | **abgelehnt** | Aussicht erfunden: Fenster an Nachbarhäusern, zwei Bäume, ein Giebelhaus |
| 04-nord | **abgelehnt** | Dachfenster fehlen, Loggia verglast |
| 05-luft | **abgelehnt** | Loggien verglast, Lattung am Giebel Haus Nord fehlt, ein Baum fehlt |

## Einzelne Punkte (Vorlage / KI-Bild, nur was im Ausschnitt sichtbar ist)

| Punkt | 01 | 02 | 03 | 04 | 05 |
|---|---|---|---|---|---|
| Fenster der Fassaden | 12 / 12 | gleich | keine | gleich | gleich |
| Balkone | 4 / 4 | keine | Geländer gleich, Luft zwischen den Latten rechts grösser | 4 / 4 | 6 / 6 |
| Lukarnen | 2 / 2 | 2 / 2 | keine | 2 / 2 | 4 / 4 |
| Dachfenster | 4 / 4 | keine | keine | **3 / 1**, flach angeschnitten | 5 / 5 |
| Geschosse | gleich | gleich | keine | gleich | gleich |
| Eingänge | keine | 2 / 2 Vordächer | keine | keine | keine |
| Dachform | gleich | gleich | gleich | gleich | gleich |
| Dachfläche | Bahnen, gleich | Ziegel statt Bahnen | gleich | Ziegel statt Bahnen | Ziegel statt Bahnen |
| Loggia | keine | keine | keine | **offen / verglast**, Lattung fehlt | **offen / verglast** |
| Lattung | gleich | **Haus Süd fehlt vorne**, Lukarne Haus Nord zusätzlich verkleidet | gleich | gleich, ausser Loggia | Giebel Haus Nord fehlt |
| Farbe Verputz | Süd weiss | Süd beige statt weiss | gleich | gleich | beide Häuser fast gleich, Süd zu beige |
| Schatten | Richtung passt, Fassade heller, Baumschatten dazu erfunden | weicher, Baumschatten dazu | Schatten am Nachbarhaus erfunden | Nordseite im Schatten, passt | Richtung passt |
| Nachbarhäuser | graue Körper zu Giebelhäusern | gleich | **Fenster erfunden** | gleich | gleich, im Hintergrund Häuser und Hügel erfunden |
| Baumhöhe | passt | passt | **zwei Bäume zu viel** | passt | passt, 2 statt 3 an der Ecke Süd Ost |
| Boden | Wiese vorne zu Strasse | passt | Rasen erfunden | **Wiese vorne zu Strasse** | Spielfläche fehlt |

## Vorbehalt zu 01-strasse
Im Vordergrund ist die Strasse viel breiter als im Plan, dort liegt in Wirklichkeit ein Nachbargrundstück. Die Nachbarhäuser links und rechts sind erfunden. Das Bild braucht die Beschriftung «Visualisierung, Änderungen vorbehalten» und «KI-unterstützt».
