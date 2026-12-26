// Kameras der Bildvorlagen [A11]: Augenhöhe 1.60 m über dem Standort, 28 bis 35 mm, Luftbild so benannt.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { enthaelt } from '../src/lib/flaeche';
import { oberflaeche } from '../src/lib/gelaende';
import { plan, punkte, type Punkt } from '../src/lib/geometrie';
import { kamerablatt, VORLAGEN } from '../src/lib/vorlagen';

const blatt = JSON.parse(readFileSync('renders/kameras.json', 'utf8')) as (ReturnType<typeof kamerablatt> & { sonne: object })[];

describe('renders/kameras.json', () => {
  it('gehört zu den aktuellen Standorten und nennt den Sonnenstand', () => {
    expect(blatt).toHaveLength(5);
    blatt.forEach((b, i) => {
      expect(b).toMatchObject(kamerablatt(VORLAGEN[i]!));
      expect(b.sonne).toMatchObject(VORLAGEN[i]!.zeit);
      expect(existsSync(`renders/${b.name}.png`)).toBe(true);
    });
  });
  it.each(blatt.filter((b) => !b.name.startsWith('05')))('$name steht auf Augenhöhe mit 28 bis 35 mm', (b) => {
    expect(b.kamerahoehe - b.standhoehe).toBeCloseTo(1.6, 2);
    expect(b.brennweite).toBeGreaterThanOrEqual(28);
    expect(b.brennweite).toBeLessThanOrEqual(35);
  });
  it.each(blatt.filter((b) => /^0[124]/.test(b.name)))('$name steht auf dem Gelände und in keinem Nachbarhaus', (b) => {
    const ort = b.standort as unknown as Punkt;
    expect(b.standhoehe).toBeCloseTo(oberflaeche(ort), 1);
    expect(plan.umgebung.nachbarn.gebaeude.some((g) => enthaelt(punkte(g.ecken), ort))).toBe(false);
  });
  it('03 steht auf dem Boden des 2. Obergeschosses', () => {
    expect(blatt[2]!.standhoehe).toBeCloseTo(plan.haeuser.sued.eg.wert + 2 * plan.haustyp.geschosse.hoehe.wert, 2);
  });
  it('05 heisst Luftbild', () => expect(blatt[4]!.titel).toContain('Luftbild'));
});
