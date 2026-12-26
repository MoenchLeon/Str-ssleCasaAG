import { expect, test } from 'vitest';
import { erlaubteStatus, pruefeAngebot, pruefeStatus } from '../src/lib/status';
import { angebot, wohnungen } from '../src/lib/wohnungen';

test('echte Daten sind gültig', () => {
  expect(wohnungen).toHaveLength(16);
  for (const w of wohnungen) expect(erlaubteStatus(angebot.vermarktung)).toContain(w.status);
});

test.each([['Frei'], ['fei'], ['verkauft '], ['Beispiel'], ['toString'], [''], [null], [undefined]])('Status %j wird abgelehnt', (status) => {
  expect(() => pruefeStatus([{ id: 'S-EG-W', status }], 'kauf')).toThrow(/S-EG-W[\s\S]*frei, reserviert, verkauft/);
});

test('verkauft gibt es nur bei Kauf, vermietet nur bei Miete', () => {
  expect(erlaubteStatus('kauf')).toEqual(['frei', 'reserviert', 'verkauft']);
  expect(erlaubteStatus('miete')).toEqual(['frei', 'reserviert', 'vermietet']);
  expect(() => pruefeStatus([{ id: 'x', status: 'vermietet' }], 'kauf')).toThrow();
  expect(() => pruefeStatus([{ id: 'x', status: 'verkauft' }], 'miete')).toThrow();
});

test('alle Fehler werden zusammen gemeldet', () => {
  expect(() => pruefeStatus([{ id: 'a', status: 'x' }, { id: 'b', status: 'y' }], 'kauf')).toThrow(/a: "x"\n {2}b: "y"/);
});

test('angebot.json: falsche Werte werden abgelehnt', () => {
  expect(() => pruefeAngebot({ vermarktung: 'Kauf', statusIstBeispiel: true })).toThrow(/vermarktung/);
  expect(() => pruefeAngebot({ vermarktung: 'kauf', statusIstBeispiel: 'nein' })).toThrow(/statusIstBeispiel/);
});

test('beides erlaubt alle vier Status', () => {
  expect(erlaubteStatus('beides')).toEqual(['frei', 'reserviert', 'verkauft', 'vermietet']);
});
