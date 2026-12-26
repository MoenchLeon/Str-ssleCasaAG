import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import wohnungen from '../src/data/apartments.json';

// Liest den Text direkt aus dem PDF (braucht Python mit pymupdf) und vergleicht jede Wohnung [A14].
interface AusPdf {
  seite: number;
  haus: string;
  lage: string;
  titel: string | null;
  flaeche: number | null;
  estrich: number | null;
  raeume: number[];
}

const pdf = 'input/plaene.pdf';
if (!existsSync(pdf)) throw new Error(`${pdf} fehlt. Ohne Plan lassen sich die Wohnungsdaten nicht prüfen.`);
const ausPdf = JSON.parse(execFileSync('python', ['scripts/plan_text.py', pdf], { encoding: 'utf8' })) as AusPdf[];

const seiteVon: Record<string, number> = { Erdgeschoss: 5, '1. Obergeschoss': 6, '2. Obergeschoss': 6, Dachgeschoss: 7 };
const sortiert = (zahlen: number[]) => [...zahlen].sort((a, b) => a - b);

test('16 verschiedene Wohnungen, 4 pro Geschoss, 8 pro Haus', () => {
  expect(wohnungen).toHaveLength(16);
  expect(new Set(wohnungen.map((w) => w.id)).size).toBe(16);
  expect(new Set(wohnungen.map((w) => `${w.haus} ${w.geschoss} ${w.lage}`)).size).toBe(16);
  for (const geschoss of Object.keys(seiteVon)) expect(wohnungen.filter((w) => w.geschoss === geschoss)).toHaveLength(4);
  for (const haus of ['Süd', 'Nord']) expect(wohnungen.filter((w) => w.haus === haus)).toHaveLength(8);
});

describe('apartments.json stimmt mit dem PDF überein', () => {
  test.each(wohnungen.map((w) => [w.id, w] as const))('%s', (_id, w) => {
    const plan = ausPdf.find((p) => p.seite === seiteVon[w.geschoss] && p.haus === w.haus && p.lage === w.lage);
    expect(plan).toBeDefined();
    expect(w.planseite).toBe(plan?.seite);
    expect(w.flaeche).toBe(plan?.flaeche);
    expect(w.estrich).toBe(plan?.estrich);
    expect(`${Math.floor(w.zimmer)}/5`).toBe(plan?.titel);
    expect(sortiert([...Object.values(w.raeume), w.aussenflaeche])).toEqual(sortiert(plan?.raeume ?? []));
  });
});

test('keine erfundenen Preise [E3]', () => {
  for (const w of wohnungen) expect([w.preis, w.mietpreis]).toEqual([null, null]);
});
