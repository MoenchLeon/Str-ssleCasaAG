import { Mesh, MeshBasicMaterial, DoubleSide, Matrix4, Raycaster, Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { HAEUSER, nachLage, plan, type Haus } from '../src/lib/geometrie';
import { hausteile } from '../src/lib/hausteile';
import { huelle, wandoeffnungen } from '../src/lib/huelle';
import { dachfugen, putzkorn } from '../src/lib/muster';
import { baumlagen, strauchlagen } from '../src/lib/pflanzen';
import { wohnkoerper, wohnungenVon } from '../src/lib/wohnkoerper';
import { wohnungen } from '../src/lib/wohnungen';

const beide = Object.values(HAEUSER);
const mitte = (m: Matrix4) => new Vector3().setFromMatrixPosition(m);

describe.each(beide.map((h) => [h.name, h] as const))('Haus %s', (_, haus: Haus) => {
  const teile = hausteile(haus);
  const wand = huelle(haus);
  const netze = [wand.wand, wand.hell].map((g) => new Mesh(g, new MeshBasicMaterial({ side: DoubleSide })));

  test('jede Öffnung ist ein echtes Loch mit Laibung, das Glas liegt dahinter [A5]', () => {
    let geprueft = 0;
    for (const o of [...wandoeffnungen(haus).values()].flat()) {
      const lokal = (n: number) => new Vector3((o.s[0] + o.s[1]) / 2, (o.t[0] + o.t[1]) / 2, n).applyMatrix4(o.basis);
      const [aussen, glas] = [lokal(0.05), lokal(-o.tiefe + 0.05)];
      const strahl = new Raycaster(aussen, glas.clone().sub(aussen).normalize(), 0, aussen.distanceTo(glas));
      expect(strahl.intersectObjects(netze), `${o.art} ${o.s} ${o.t}`).toHaveLength(0);
      // Seitlich trifft man auf die Laibung.
      const quer = new Raycaster(lokal(-0.1), new Vector3(1, 0, 0).transformDirection(o.basis), 0, o.s[1] - o.s[0]);
      expect(quer.intersectObjects(netze).length, `Laibung ${o.art}`).toBeGreaterThan(0);
      expect(o.tiefe).toBeGreaterThan(0.2);
      geprueft++;
    }
    expect(geprueft).toBeGreaterThan(50);
  });

  test('Anzahl PV-Module je Haus wie im Plan', () => {
    expect(teile.pv).toHaveLength(plan.haeuser[haus.name].pv.felder.wert.reduce((s, f) => s + f.module, 0));
  });

  test('keine Latte steht vor einem Fenster', () => {
    const fenster = [...wandoeffnungen(haus).values()].flat().filter((o) => o.art === 'fenster' || o.art === 'hauseingang');
    for (const l of teile.holz) {
      const p = mitte(l);
      for (const o of fenster) {
        const q = p.clone().applyMatrix4(o.basis.clone().invert());
        const davor = Math.abs(q.z) < 0.1 && q.x > o.s[0] + 0.01 && q.x < o.s[1] - 0.01 && q.y > o.t[0] + 0.01 && q.y < o.t[1] - 0.01;
        expect(davor).toBe(false);
      }
    }
  });

  test('Dreiecke, Normalen und Instanzen sind gültig', () => {
    for (const g of [teile.wand, teile.hell, teile.dach, teile.spengler, teile.lukarne.kern, teile.lukarne.deckel]) {
      expect([...g.getAttribute('position').array].every(Number.isFinite)).toBe(true);
    }
    for (const m of [...teile.holz, ...teile.rahmen, ...teile.blech, ...teile.pv]) expect(m.determinant()).toBeGreaterThan(0);
  });
});

test('eine Klickfläche pro Wohnung, auf der richtigen Seite', () => {
  const ids = beide.flatMap((h) => wohnungenVon(h).map((w) => w.id));
  expect([...ids].sort()).toEqual(wohnungen.map((w) => w.id).sort());
  for (const h of beide) {
    for (const w of wohnungenVon(h)) {
      const g = wohnkoerper(h, w);
      g.computeBoundingBox();
      const m = g.boundingBox!.getCenter(new Vector3());
      const ost = nachLage(h, m.x, -m.z)[0] - h.mitte[0];
      expect(Math.sign(ost), w.id).toBe(w.lage === 'Ost' ? 1 : -1);
    }
  }
});

test('Bäume stehen auf den Standorten von Planseite 5 und sind höchstens 5 m hoch [A9]', () => {
  const lagen = baumlagen();
  expect(lagen).toHaveLength(plan.bepflanzung.baeume.length);
  lagen.forEach((m, i) => {
    const p = mitte(m);
    expect([p.x, -p.z].map((n) => Number(n.toFixed(6)))).toEqual(plan.bepflanzung.baeume[i]!.ort);
    expect(new Vector3().setFromMatrixScale(m).y).toBeLessThanOrEqual(5);
  });
  expect(strauchlagen()).toHaveLength(plan.bepflanzung.straeucher.length);
});

test('Texturen bleiben klein [B4]', () => {
  for (const t of [dachfugen(), putzkorn()]) expect(Math.max(t.image.width, t.image.height)).toBeLessThanOrEqual(2048);
});
