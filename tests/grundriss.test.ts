// Grundrisse nach Planseite 5 bis 7: Zuordnung, Raumtexte und Nordpfeil.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HAEUSER, nachLage, plan } from '../src/lib/geometrie';
import { grundrisse, grundrissVon } from '../src/lib/grundriss';
import { wohnungen } from '../src/lib/wohnungen';

describe.each(wohnungen)('Grundriss $id', (w) => {
  const g = grundrissVon(w);
  it('hat eine Zeichnung ohne eingebetteten Text oder fremde Inhalte', () => {
    expect(existsSync(`public${g.datei}`)).toBe(true);
    const svg = readFileSync(`public${g.datei}`, 'utf8');
    expect(svg).toMatch(/^<svg/);
    expect(svg).not.toMatch(/<text|<image|<script|https?:\/\/(?!www\.w3\.org)/);
  });
  it('nennt jeden Raum mit seiner Fläche und den Aussenplatz', () => {
    const soll = [...Object.entries(w.raeume), [w.aussenart, w.aussenflaeche] as const].map(([n, f]) => `${n} ${f!.toFixed(2)} m²`);
    expect(g.texte.map((t) => `${t.name} ${t.zeilen.at(-1)}`).sort()).toEqual(soll.sort());
  });
  it('setzt alle Texte in den Ausschnitt', () => {
    const { x, y, breite, tiefe } = g.rahmen;
    for (const t of g.texte) {
      expect(t.x > x && t.x < x + breite, t.name).toBe(true);
      expect(t.y > y && t.y < y + tiefe, t.name).toBe(true);
    }
  });
  it('dreht den Nordpfeil wie das Haus im Lageplan', () => {
    const haus = w.haus === 'Süd' ? HAEUSER.sued : HAEUSER.nord;
    // Oben auf dem Blatt ist bei Haus Süd die Eingangsseite (+v), bei Haus Nord die Balkonseite (-v).
    const oben = nachLage(haus, 0, w.haus === 'Süd' ? 1 : -1);
    const richtung = (Math.atan2(oben[0] - haus.mitte[0], oben[1] - haus.mitte[1]) * 180) / Math.PI;
    expect(g.norden).toBeCloseTo(-richtung, 2);
    expect(g.norden).toBe(-(w.haus === 'Süd' ? plan.haeuser.sued : plan.haeuser.nord).drehung.wert);
  });
});

it('jede Zeichnung gehört zu einer Wohnung', () => {
  expect(new Set(wohnungen.map((w) => grundrissVon(w).datei)).size).toBe(Object.keys(grundrisse).length);
});
