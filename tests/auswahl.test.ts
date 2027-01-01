import { expect, test } from 'vitest';
import { filtere, ohneFilter, wahlAusAdresse } from '../src/lib/auswahl';
import { ausrichtung, geschosse, haeuser, istVergeben, preise, wohnungen, zimmerzahlen } from '../src/lib/wohnungen';

test('jede Filterkombination liefert genau die passenden Wohnungen', () => {
  for (const haus of ['', ...haeuser]) for (const geschoss of ['', ...geschosse]) for (const zimmer of ['', ...zimmerzahlen.map(String)]) for (const nurFreie of [false, true]) {
    const treffer = filtere(wohnungen, { haus, geschoss, zimmer, nurFreie });
    for (const w of wohnungen) {
      const passt = [haus || w.haus, geschoss || w.geschoss, zimmer || String(w.zimmer)].join() === [w.haus, w.geschoss, w.zimmer].join();
      expect(treffer.includes(w)).toBe(passt && (!nurFreie || w.status === 'frei'));
    }
  }
  expect(filtere(wohnungen, ohneFilter)).toHaveLength(16);
});

test('Adresse bestimmt die Wahl', () => {
  expect(wahlAusAdresse('#S-1OG-W', null)).toBe('S-1OG-W');
  expect(wahlAusAdresse('#wohnungen', 'S-1OG-W')).toBeNull();
  expect(wahlAusAdresse('', 'S-1OG-W')).toBeNull();
  expect(wahlAusAdresse('#kontakt', 'S-1OG-W')).toBe('S-1OG-W');
});

test('vergebene ohne Preis, sonst Miete und Kauf als Platzhalter [E3]', () => {
  for (const w of wohnungen) expect(preise(w).map((p) => p.text)).toEqual(istVergeben(w) ? [] : ['Preis auf Anfrage', 'Preis auf Anfrage']);
});

test('Ausrichtung der Aussenplätze', () => {
  const von = (id: string) => ausrichtung(wohnungen.find((w) => w.id === id)!);
  expect(['S-1OG-W', 'N-1OG-W', 'S-DG-W', 'N-DG-O'].map(von)).toEqual(['nach Süden', 'nach Norden', 'nach Westen', 'nach Osten']);
});
