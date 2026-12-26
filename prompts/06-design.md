# Phase 6: Design und Inhalt

Freigegebenes Layout beibehalten. Nutze den frontend-design Skill.

Gestaltung: ruhig, architektonisch. Putzweiss, Holz-Graubraun, Anthrazit, ein Akzent. Grosse Bilder, klare Typografie. Keine Standard-Kartenoptik, keine Farbverläufe, keine Werbefloskeln. Texte nur aus Planfakten.

3D-Wohnungswahl:
1. Lädt erst nahe am Sichtbereich, vorher Standbild [B8].
2. Liste und Modell teilen einen Zustand in src/lib [C9]. Wahl zeigt Grundriss, Räume, Flächen und Status.
3. Ohne WebGL bleibt alles ausser dem Modell nutzbar [C1]. Bei Kontextverlust Standbild und Knopf "Modell neu laden" [C2].
4. Auf dem Handy scrollt ein Finger die Seite. Das Modell reagiert erst nach Antippen, mit sichtbarem Knopf zum Beenden [C3].
5. Knöpfe für links, rechts, näher, weiter und zurücksetzen [C5].
6. Keine Kamerafahrt bei prefers-reduced-motion [C8].

Bedienung: alles per Tastatur mit sichtbarem Fokus [C4], Klickflächen min. 44 x 44 px [C6], Kontrast min. 4.5 zu 1 und axe ohne Verstösse [C7].

Grundrisse: pro Wohnungstyp ein sauberes SVG nach Planseite 5 bis 7 mit Raumname, Fläche und Nordpfeil. Beachte die 9.16 Grad zwischen Blatt und Norden.

Inhalt und Recht:
- Bei jedem Bild und beim Modell sichtbar: "Visualisierung, Änderungen vorbehalten". Bei KI-Bildern zusätzlich "KI-unterstützt". Bilder tragen data-visualisierung [A13].
- Impressum [E1] und Datenschutzerklärung [E2] als eigene Seiten, im Fuss verlinkt, unbekannte Angaben als [OFFEN].
- Kein Original-PDF, kein Schutzraum und keine Technikräume in der gebauten Seite [E5].
- Schriften selbst hosten. Keine Karten, Analysen oder Einbettungen von fremden Servern [E6].
- Titel, Beschreibung, Vorschaubild, Alt-Texte [E7]. Bis zur Freigabe noindex.
- Kontaktformular: solange kein echter Versand eingerichtet ist, klar als Demo kennzeichnen [E8].

Für jeden Punkt mit Prüfung "auto" den Test aus der Checkliste schreiben. Screenshots bei 390, 768 und 1440 px zeigen und stoppen.
