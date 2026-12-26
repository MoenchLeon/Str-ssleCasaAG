// Senkrechte Wandtafeln mit Öffnungen. Tafelkoordinaten: s nach rechts, t nach oben, n nach aussen, von aussen gesehen.
import { BufferGeometry, Float32BufferAttribute, Matrix4, Shape, ShapeGeometry, Path, Vector2, Vector3 } from 'three';
import type { Punkt } from './geometrie';

/** Tafel von a nach b in Hauskoordinaten (u, v), aussen liegt rechts der Laufrichtung. */
export interface Tafel {
  matrix: Matrix4;
  laenge: number;
  /** Rechnet eine Lage entlang der Wand (u oder v) in s um. */
  s: (lage: number) => number;
}

export function tafel(a: Punkt, b: Punkt): Tafel {
  const laenge = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [du, dv] = [(b[0] - a[0]) / laenge, (b[1] - a[1]) / laenge];
  const matrix = new Matrix4().makeBasis(new Vector3(du, 0, -dv), new Vector3(0, 1, 0), new Vector3(dv, 0, du)).setPosition(a[0], 0, -a[1]);
  const laengs = Math.abs(du) > Math.abs(dv);
  return { matrix, laenge, s: (lage) => (laengs ? (lage - a[0]) * du : (lage - a[1]) * dv) };
}

/** Tafeln entlang eines Linienzugs. seite -1 spiegelt an der Hausmitte, aussen bleibt aussen. */
export function zug(punkte: readonly Punkt[], seite: 1 | -1 = 1): Tafel[] {
  const p = punkte.map(([u, v]): Punkt => [seite * u, v]);
  if (seite === -1) p.reverse();
  return p.slice(1).map((b, i) => tafel(p[i]!, b));
}

export const loch = (s0: number, s1: number, t0: number, t1: number): Punkt[] => [[s0, t0], [s1, t0], [s1, t1], [s0, t1]];

/** Wandfläche mit Löchern. Jedes Loch erhält umlaufend eine Laibung der angegebenen Tiefe. */
export function wandflaeche(t: Tafel, umriss: readonly Punkt[], loecher: readonly (readonly Punkt[])[] = [], tiefe = 0): BufferGeometry {
  const vektoren = (p: readonly Punkt[]) => p.map(([x, y]) => new Vector2(x, y));
  const form = new Shape(vektoren(umriss));
  form.holes.push(...loecher.map((l) => new Path(vektoren(l))));
  const flach = new ShapeGeometry(form);
  const g = flach.toNonIndexed();
  flach.dispose();
  const [ort, normale, uv] = ['position', 'normal', 'uv'].map((n) => Array.from(g.getAttribute(n).array));
  if (tiefe) {
    for (const l of loecher) {
      l.forEach((p, i) => {
        const q = l[(i + 1) % l.length]!;
        const k = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const [nx, ny] = [-(q[1] - p[1]) / k, (q[0] - p[0]) / k]; // zeigt in die Öffnung
        const ecken = [[p, 0], [q, -tiefe], [p, -tiefe], [p, 0], [q, 0], [q, -tiefe]] as const;
        for (const [e, z] of ecken) {
          ort!.push(e[0], e[1], z);
          normale!.push(nx, ny, 0);
          uv!.push(e === p ? 0 : k, z);
        }
      });
    }
  }
  g.setAttribute('position', new Float32BufferAttribute(ort!, 3));
  g.setAttribute('normal', new Float32BufferAttribute(normale!, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv!, 2));
  return g.applyMatrix4(t.matrix);
}

/** Einheitswürfel auf [s0, s1] x [t0, t1] x [n0, n1] einer Tafel, als Instanz. */
export function kasten(basis: Matrix4, s: Punkt, t: Punkt, n: Punkt): Matrix4 {
  const mitte = new Matrix4().makeTranslation((s[0] + s[1]) / 2, (t[0] + t[1]) / 2, (n[0] + n[1]) / 2);
  return basis.clone().multiply(mitte).scale(new Vector3(s[1] - s[0], t[1] - t[0], n[1] - n[0]));
}
