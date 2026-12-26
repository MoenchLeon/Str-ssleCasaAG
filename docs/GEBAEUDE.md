# Das Gebäude, wie ich es aus den Plänen lese

Quelle: `input/plaene.pdf`, 10 Seiten. «S. 6» heisst Planseite 6. Alle Masse stehen mit Seite und Herkunft in `src/data/geometry.json`.

## In Kürze

Zwei Mehrfamilienhäuser mit je 8 Wohnungen stehen hintereinander am Hang nördlich der Feldstrasse. Sie gehören zum gleichen Haustyp, Haus Nord ist um rund 180 Grad gedreht. Die Hauseingänge liegen einander am gemeinsamen Hof gegenüber, die Balkone zeigen nach aussen: bei Haus Süd zur Strasse, bei Haus Nord zum Feld. Eine Einstellhalle verbindet beide Häuser unterirdisch.

## Lage zueinander

| | Haus Süd | Haus Nord |
|---|---|---|
| Mitte ab Mitte Haus Süd | 0 / 0 | 3.42 m Ost, 19.87 m Nord |
| Längsachse gegen Osten, im Uhrzeigersinn | 9.16 Grad | 18.38 Grad |
| Boden Erdgeschoss | 563.80 | 562.50 |
| First | 577.04 | 575.74 |

- Die Häuser stehen nicht parallel, sondern 9.2 Grad zueinander verdreht. Der Hof ist deshalb im Westen breiter (11.60 m) als im Osten (7.24 m, S. 2).
- Haus Nord steht 1.30 m tiefer (S. 10).
- S. 1 und S. 2 ergeben unabhängig gemessen denselben Versatz: 3.41 m und 19.86 m.

## Der Haustyp

- Aussen 27.20 x 12.80 m. Der Hauptkörper ist 9.00 m tief.
- Eingangsseite: ein Mittelteil von 8.90 m Breite springt 1.00 m vor. Er sitzt nicht mittig (9.02 m auf der einen, 9.28 m auf der anderen Seite).
- Balkonseite: zwischen den Balkonnischen ist das Haus 2.00 m tiefer, in der Mitte springt ein 6.26 m breiter Teil nochmals 0.80 m vor.
- Beide Mittelteile sind mit vertikalen Latten verkleidet, der Rest ist verputzt.
- Drei Vollgeschosse zu 2.75 m, darüber ein Dachgeschoss mit Estrich.
- Pro Geschoss zwei Wohnungen links und rechts von Treppe und Lift. EG bis 2. OG je 4.5 Zimmer, Dachgeschoss je 3.5 Zimmer.

## Dach

- Satteldach mit 39 Grad, First längs. Dachfläche 28.80 x 13.60 m, also 0.80 m Überstand an jedem Giebel.
- Der First liegt 0.10 m neben der Mitte des Rechtecks 27.20 x 12.80, gegen die Balkonseite.
- Pro Haus 4 Lukarnen, 3.70 m breit, je 2 Fenster, Dachneigung 18 Grad. Balkonseite bei ±5.22 m, Eingangsseite bei ±6.83 m ab Hausmitte.
- Pro Haus 5 Dachfenster: 4 auf der Balkonseite, 1 über der Treppe.
- PV liegt bei beiden Häusern auf der Südseite. Bei Haus Süd ist das die Balkonseite (62 Module), bei Haus Nord die Eingangsseite (63 Module).

## Die 8 Fassaden

Fenster gezählt im EG bis 2. OG, nach den Regeln in CLAUDE.md. Alle Zahlen sind aus den Vektoren gezählt und am Bild kontrolliert.

| Fassade | Fenster | Türen | Dach | Seite |
|---|---|---|---|---|
| Süd, Südseite | 12 (4 pro Geschoss, 1.00 m breit) | 6 Balkontüren | 2 Lukarnen, 4 Dachfenster, 3 PV-Felder | 10 |
| Süd, Nordseite | 20 (6 / 7 / 7, 1.40 m breit) | 1 Hauseingang | 2 Lukarnen, 1 Dachfenster | 10 |
| Süd, Ostseite | 6 (2 pro Geschoss) | keine | Loggia im Giebel | 9 |
| Süd, Westseite | 6 (2 pro Geschoss) | keine | Loggia im Giebel | 9 |
| Nord, Nordseite | 12 (4 pro Geschoss, 1.00 m breit) | 6 Balkontüren | 2 Lukarnen, 4 Dachfenster | 9 |
| Nord, Südseite | 20 (6 / 7 / 7, 1.40 m breit) | 1 Hauseingang | 2 Lukarnen, 1 Dachfenster, 3 PV-Felder | 9 |
| Nord, Ostseite | 6 (2 pro Geschoss) | keine | Loggia im Giebel | 9 |
| Nord, Westseite | 6 (2 pro Geschoss) | keine | Loggia im Giebel | 9 |

- **Balkonseite:** An beiden Enden liegt pro Geschoss ein überdeckter Aussenplatz, im EG als Sitzplatz, darüber als Balkon mit Lattenbrüstung. Dazwischen pro Geschoss vier Fenster, zwei davon im verkleideten Mittelteil.
- **Eingangsseite:** Links und rechts je zwei Fenster pro Geschoss, im Mittelteil drei. Im EG sitzt statt des mittleren Fensters die Haustür mit Vordach und Seitenwand.
- **Giebelseiten:** Zwei Fenster pro Geschoss. Daneben sieht man seitlich in die Balkonnische mit einer Tür pro Geschoss, sie zählt nach den Regeln nicht. Oben im Giebel öffnet sich die Loggia, über und neben ihr liegt ein dreieckiges Lattenfeld.

## Haus Nord ist keine exakte Kopie

Diese Teile weichen von einer reinen 180-Grad-Drehung ab. `House.tsx` braucht dafür eigene Parameter:

1. **Treppe und Haustür sind gespiegelt.** Von aussen gesehen sitzt die Tür bei Haus Süd 0.64 m links der Mitte, bei Haus Nord 0.69 m rechts. Auch die Seitenwand des Vordachs, die Treppenfenster und das Dachfenster darüber wechseln die Seite oder verschieben sich.
2. **Der Balkon in der Nordostecke** hat im 1. und 2. OG nur 11.52 statt 12.32 m2, die vordere Ecke gegen die Hausmitte ist ausgespart.
3. **Die äusseren Dachfenster** der Balkonseite sitzen bei ±8.39 statt ±9.04 m.
4. **PV** liegt auf der Eingangsseite statt auf der Balkonseite.

## Gelände

- Das ursprüngliche Terrain fällt mit 6 Prozent von der Strasse (rund 565) nach Norden (rund 562.4).
- Das EG von Haus Süd liegt tiefer als die Strasse. Die Sitzplätze im Süden sind rund 0.90 m abgegraben, dazwischen bleibt das Terrain auf 564.50.
- Im Osten führt die Einfahrt von der Feldstrasse (564.55) in einer Kurve unter die Nordostecke von Haus Nord hinunter auf 559.65. Eine Stützmauer fasst sie ein. Der Sitzplatz Nord Ost liegt über dieser Rampe.

## Eingänge, Hof und Umgebung

- Beide Haustüren liegen am Hof zwischen den Häusern. Im Westen führt ein Weg mit 6 Prozent Gefälle von der Strasse dorthin.
- Im Hof: Gemeinschaftsfläche mit Bänken, Spielfläche, Beete, Veloplätze.
- An der Strasse 5 Besucherparkplätze (Nr. 1 rollstuhlgerecht, Nr. 2 bis 5 auf Rasengitter) und eine Feuerwehrfläche.
- Bepflanzung S. 5: 23 Bäume (Krone 2 x 4.06 m, 2 x 3.00 m, 19 x 1.80 m) und 110 Sträucher und Heckenpflanzen.
- Nachbarn S. 2: 20 Gebäude dunkelgrau und 5 hellgrau, einige am Blattrand abgeschnitten. Direkt daneben stehen Nr. 455 im Westen und Nr. 413, 414 und 34 im Osten. Gegenüber der Feldstrasse: 551, 530 und 277.

## Widersprüche im Plan

| Nr. | Widerspruch | So habe ich es übernommen |
|---|---|---|
| W1 | Lukarnen Haus Nord, Nordseite: Grundrisse S. 7 und 8 ±5.22 m, Fassade S. 9 ±5.02 m | 5.22, weil S. 7 beim gleichen Typ so beschriftet ist |
| W2 | Äussere Dachfenster Haus Nord, Nordseite: S. 8 ±8.39 m, S. 9 ±8.59 m | 8.39, gleiche Quelle wie W1 |
| W3 | Terrain an den Nordecken von Haus Nord: S. 9 Fassade Nord 563.50 an beiden Ecken, S. 9 West 562.65, S. 9 Ost und S. 10 562.50 | 562.65 West, 562.50 Ost. 563.50 wäre 1 m über dem EG-Boden und ist vermutlich ein Tippfehler |
| W4 | Wohnen Süd Ost: EG 42.08 m2, 1. und 2. OG 42.04 m2 bei gleicher Wohnungsfläche | wie beschriftet |
| W5 | Zimmer 1 im Dachgeschoss Süd Ost 20.26 m2, in den drei anderen 20.24 m2 | wie beschriftet |
| W6 | Grünfläche S. 5: angegeben 505 m2, die einzelnen Flächen ergeben 528 m2 | nicht verwendet |
| W7 | Der Schnitt auf S. 10 ist mit «Fassade Ost» angeschrieben | als Schnitt 1 gelesen |
| W8 | Dachoberkante im Schnitt S. 10 und auf S. 9 liegt 13.34 m über EG, die beschriftete Firstkote 577.04 ergibt 13.24 m | Kote gilt, das Dach im Modell liegt 0.10 m tiefer als gezeichnet |
| W9 | Dachfenster, Höhe der Mitte: Fassaden S. 9 und 10 10.03 m über EG, Grundriss S. 7 rund 10.34 m | Fassade, weil dort Rahmen und PV-Lücken dazu passen |
| W10 | Unterkante der schmalen Fenster über Geschossboden: im EG 0.95, darüber 0.85 m, Haus Nord Nordseite überall 0.95 m. Haus Süd Südseite, 2. OG aussen 0.75 m | wie gezeichnet, ausser den zwei Fenstern im 2. OG Süd: dort 0.85, Abweichung 10 cm |
| W11 | Hauseingang: Vordach und Seitenwand sind auf S. 9 und 10 geschnitten, in den Ansichten Ost und West aber nicht gezeichnet | Seitenwand 1.50 m lang nach S. 5, Vordach gleich tief angenommen [OFFEN] |

W1 und W2 haben Folgen: Die Überlagerung von Haus Nord mit S. 9 zeigt an Lukarnen und äusseren Dachfenstern 20 cm Versatz, erlaubt sind 10 cm [A7]. Alle übrigen Öffnungen liegen innerhalb, siehe `abnahme/ergebnis/fassadenvergleich.md`.

## Ergänzungen aus Phase 4

- Haus Nord hat auf der Balkonseite einen weissen Sockel, 0.80 m hoch. Balkonnischen und Loggien sind auf S. 9 auch bei Haus Nord hell statt creme.
- Am Sitzplatz Nord Ost steht über der Einfahrt ein Lattengeländer. Davor fällt am Ostgiebel eine Böschung zur Einfahrt ab (S. 9 Ost).
- Die Seitenwand am Eingang Haus Süd lag 13 cm zu weit aussen und ist berichtigt (Achse 1.32 statt 1.45 m).
- Farben und Annahmen stehen in `MATERIAL.md`.

## Korrekturen aus Phase 3

- Wegen W8 lagen alle an der Dachoberkante gemessenen Höhen 0.10 m zu tief (Fenster, Lukarnen, Loggien, Brüstungen, Vordach, PV). In den Messskripten berichtigt, zum Beispiel Fensterbrüstung 1.00 statt 0.90 m.
- Als Westrand der Einfahrt war die Ostkante des gelb gezeichneten Gebäudes 42 erfasst. Jetzt gilt die Kante der Grünfläche auf S. 5.
- Gelb auf S. 2 sind Gebäude 42 und ein Anbau bei Nr. 413. Ich lese sie als Abbruch, sie fehlen im Modell.
- Parzelle 1186 auf S. 2 hat keinen Strassennamen, ist nach Form und Anschluss aber als Strasse gezeigt.

## Offene Fragen

An den Architekten:
1. [OFFEN] W1 und W2: Gilt bei Haus Nord der Grundriss oder die Fassade?
2. [OFFEN] W3: Welche Terrainhöhe gilt an den Nordecken von Haus Nord?
3. [OFFEN] Höhen und Dachformen der Nachbarhäuser fehlen im Plan. Gibt es Angaben, oder reichen einfache Körper mit geschätzter Höhe? Im Modell zurzeit angenommen: 7 m, hellgraue 3 m.
4. [OFFEN] Was bedeuten die 5 hellgrauen, gestrichelten Gebäude auf S. 2: geplant, abgebrochen oder unterirdisch?
5. [OFFEN] Baumarten und Pflanzhöhen fehlen. Sind die gelben Gebäude auf S. 2 (Nr. 42 und Anbau bei 413) Abbruch?

An die Bauherrschaft:

6. [OFFEN] «BF» ist im Plan nicht erklärt. Die Räume einer Wohnung ergeben rund 4 bis 5 m2 weniger als die angegebene Fläche, zum Beispiel 111.31 statt 115.33 m2. Wie soll die Fläche auf der Webseite heissen?
7. [OFFEN] «4/5 Zimmer» lese ich als 4.5 Zimmer, «3/5» als 3.5. Stimmt das?
8. [OFFEN] Raumnamen stehen nicht im Plan. Bezeichnungen wie «Entrée» und «Reduit» in `apartments.json` sind aus der Möblierung abgeleitet, «Reduit» kommt auf S. 5 vor.
9. [OFFEN] Preise fehlen. Der Status aller Wohnungen ist ein Beispiel, siehe `docs/STATUS.md`.
