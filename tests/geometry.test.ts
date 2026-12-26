import { expect, test } from 'vitest';
import geometrie from '../src/data/geometry.json';

// Prüft geometry.json auf Herkunftsangaben und innere Widersprüche. Sollwerte prüft erst die Abnahme.
const flaeche = (p: number[][]) =>
  Math.abs(p.reduce((s, a, i) => s + a[0]! * p[(i + 1) % p.length]![1]! - p[(i + 1) % p.length]![0]! * a[1]!, 0)) / 2;

test('jedes Mass nennt Planseite und Herkunft', () => {
  let anzahl = 0;
  const pruefe = (wert: unknown, pfad: string) => {
    if (!wert || typeof wert !== 'object' || Array.isArray(wert)) return;
    const o = wert as Record<string, unknown>;
    if ('wert' in o) {
      anzahl++;
      expect(o.seite, pfad).toBeGreaterThanOrEqual(1);
      expect(o.seite, pfad).toBeLessThanOrEqual(10);
      expect(['beschriftet', 'gemessen'], pfad).toContain(o.art);
      return;
    }
    for (const [k, v] of Object.entries(o)) pruefe(v, `${pfad}.${k}`);
  };
  pruefe(geometrie, 'geometrie');
  expect(anzahl).toBeGreaterThan(50);
});

test('gemessene Parzelle ergibt die beschriftete Fläche', () => {
  expect(Math.abs(flaeche(geometrie.parzelle.ecken.wert) - geometrie.parzelle.flaeche.wert)).toBeLessThan(2);
});

test('First, Geschosse und Dach passen zusammen', () => {
  const { dach } = geometrie.haustyp;
  for (const haus of Object.values(geometrie.haeuser)) {
    expect(haus.first.wert - haus.eg.wert).toBeCloseTo(dach.first_ueber_eg.wert, 2);
  }
  expect((dach.tiefe.wert / 2) * Math.tan((dach.neigung.wert * Math.PI) / 180)).toBeCloseTo(dach.hoehe.wert, 1);
});
