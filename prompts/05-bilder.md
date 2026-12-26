# Phase 5: Bildvorlagen und Kontrolle

Teil 1, Vorlagen:
1. Rendere nach renders/ mit 2400 x 1600 px, ohne Bedienelemente, senkrechte Linien gerade:
   - 01-strasse: Haus Süd von Südwesten von der Feldstrasse
   - 02-hof: Blick in den Hof zwischen den Häusern
   - 03-balkon: Haus Süd, Balkon 2. Obergeschoss, Blick nach Süden
   - 04-nord: Haus Nord von Nordwesten, mit ehrlichem Schatten
   - 05-luft: Luftbild von Südosten
2. Standort und Brennweite in renders/kameras.json speichern. 01 bis 04 auf 1.60 m Augenhöhe über dem Standort, 28 bis 35 mm. 05 heisst auf der Seite "Luftbild" [A11].
3. Zu jeder Vorlage den Sonnenstand (Datum, Uhrzeit) notieren.

Stoppen. Ich erzeuge die Bilder mit prompts/bilder-gpt.md und lege sie in input/bilder.

Teil 2, Kontrolle, sobald die Bilder da sind [A12]:
Vergleiche jedes Bild mit seiner Vorlage. Zähle Fenster, Balkone, Lukarnen, Geschosse und Eingänge einzeln. Prüfe Dachform, Schattenrichtung, Nachbarhäuser und Baumhöhe. Ergebnis als Tabelle in abnahme/ergebnis/ki-bilder.md mit bestanden oder abgelehnt und Begründung. Abgelehnte Bilder nicht verwenden. An ihrer Stelle steht die Vorlage.
