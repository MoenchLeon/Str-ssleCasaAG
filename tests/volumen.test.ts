import { Box3, Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { balkonplatte } from '../src/lib/gebaeude';
import { gelaendenetz, hoehe, rampenhoehe, STRASSEN } from '../src/lib/gelaende';
import { HAEUSER, nachHaus, nachLage, plan, y } from '../src/lib/geometrie';
import { sonnenstand, zeitpunkt } from '../src/lib/sonne';

const { sued, nord } = HAEUSER;

test('Boden EG Haus Süd liegt auf Szenenhöhe 0', () => {
  expect(plan.nullhoehe).toBe(563.8);
  expect(y(sued.eg)).toBe(0);
  expect(y(nord.eg)).toBeCloseTo(-1.3, 6);
});

test('Hauskoordinaten hin und zurück, +u ist bei Süd Osten und bei Nord Westen', () => {
  expect(nachHaus(nord, nachLage(nord, 3, -2)).map((n) => Number(n.toFixed(9)))).toEqual([3, -2]);
  expect(nachLage(sued, 1, 0)[0]).toBeGreaterThan(0.9);
  expect(nachLage(nord, 1, 0)[0]).toBeLessThan(nord.mitte[0] - 0.9);
});

test('nur der Balkon Nordost im 1. und 2. OG ist kleiner: 11.52 statt 12.32 m2 [A1]', () => {
  const flaeche = (h: typeof sued, s: 1 | -1, g: string) => {
    const p = balkonplatte(h, s, g).getAttribute('position');
    const e = [0, 1, 2].map(() => new Vector3());
    let summe = 0;
    for (let i = 0; i < p.count; i += 3) {
      e.forEach((v, k) => v.fromBufferAttribute(p, i + k));
      const n = e[1]!.clone().sub(e[0]!).cross(e[2]!.clone().sub(e[0]!));
      if (n.y > 0) summe += n.y / 2;
    }
    return summe;
  };
  // 12.32 m2 im Plan sind 4.40 x 2.80 samt seitlicher Brüstung. Die Platte selbst ist 4.30 breit, der Unterschied bleibt gleich.
  for (const g of ['1OG', '2OG']) {
    expect(flaeche(sued, 1, g)).toBeCloseTo(4.3 * 2.8, 4);
    expect(flaeche(sued, 1, g) - flaeche(nord, -1, g)).toBeCloseTo(12.32 - 11.52, 4);
    expect(flaeche(nord, 1, g)).toBeCloseTo(flaeche(sued, 1, g), 4);
  }
  expect(nachLage(nord, -11, 0)[0]).toBeGreaterThan(nord.mitte[0]); // u < 0 ist Osten
});

describe('Gelände [A4]', () => {
  test('trifft die beschrifteten Höhen auf 10 cm', () => {
    const e = plan.terrain.hausecken;
    expect(Math.abs(hoehe(nachLage(sued, -13.6, 5.4)) - e['sued.nw'].nt)).toBeLessThan(0.1);
    expect(Math.abs(hoehe(nachLage(sued, 13.6, 5.4)) - e['sued.no'].nt)).toBeLessThan(0.1);
    expect(Math.abs(hoehe(nachLage(nord, 13.6, 5.4)) - e['nord.sw'].nt)).toBeLessThan(0.1);
    expect(Math.abs(hoehe(nachLage(nord, -13.6, 5.4)) - e['nord.so'].nt)).toBeLessThan(0.1);
    expect(Math.abs(hoehe(nachLage(sued, 0, -6.4)) - 564.5)).toBeLessThan(0.1);
  });
  test('Sitzplätze liegen auf dem Boden EG', () => {
    for (const h of [sued, nord]) for (const u of [-11.5, 11.5]) expect(hoehe(nachLage(h, u, -5))).toBeCloseTo(h.eg, 6);
  });
  test('fällt nach Norden mit rund 6 Prozent', () => {
    expect((hoehe([-50, -40]) - hoehe([-50, 40])) / 80).toBeCloseTo(0.06, 2);
  });
  test('Einfahrt fällt von der Strasse bis zum Tor', () => {
    expect(rampenhoehe([15.4, -12])).toBeGreaterThan(564.4);
    expect(rampenhoehe([18.6, 22])).toBeLessThan(560.2);
  });
  test('Netz deckt das ganze Blatt ohne Lücken und Überlappung', () => {
    const netz = gelaendenetz();
    const grund = (g: typeof netz.wiese) => {
      const p = g.getAttribute('position');
      let s = 0;
      for (let i = 0; i < p.count; i += 3) {
        s += Math.abs((p.getX(i + 1) - p.getX(i)) * (p.getZ(i + 2) - p.getZ(i)) - (p.getX(i + 2) - p.getX(i)) * (p.getZ(i + 1) - p.getZ(i))) / 2;
      }
      return s;
    };
    const alle = [netz.wiese, netz.rasen, netz.platz, netz.spiel, netz.strasse, netz.rampe];
    const kiste = new Box3();
    alle.forEach((g) => kiste.union(new Box3().setFromBufferAttribute(g.getAttribute('position') as never)));
    const m = kiste.getSize(new Vector3());
    expect(alle.reduce((s, g) => s + grund(g), 0) / (m.x * m.z)).toBeCloseTo(1, 4);
    expect(STRASSEN).toHaveLength(3);
    expect(alle.reduce((s, g) => s + g.getAttribute('position').count / 3, 0)).toBeLessThan(40_000);
  });
});

describe('Sonne [A3]', () => {
  test('12 Uhr Ortszeit, im Sommer mit Sommerzeit', () => {
    expect(zeitpunkt(6, 21, 12).toISOString()).toContain('T10:00');
    expect(zeitpunkt(12, 21, 12).toISOString()).toContain('T11:00');
  });
  test('im Dezember tief im Süden, im Juni hoch im Südosten', () => {
    const [j, d] = [sonnenstand('juni'), sonnenstand('dezember')];
    expect(d.azimut).toBeGreaterThan(170);
    expect(d.azimut).toBeLessThan(180);
    expect(d.hoehenwinkel).toBeCloseTo(90 - 47.517 - 23.44, 0);
    expect(j.azimut).toBeGreaterThan(130);
    expect(j.azimut).toBeLessThan(160);
    expect(j.hoehenwinkel).toBeGreaterThan(58);
    expect(j.richtung[0]).toBeGreaterThan(0); // Osten
    expect(d.richtung[2]).toBeGreaterThan(0); // Süden
  });
});
