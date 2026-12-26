// Grundkörper. Hauskoordinaten: x = u, y = Höhe, z = -v. Für die Umgebung gilt dasselbe mit u = Ost und v = Nord.
import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Punkt } from './geometrie';

function extrudiere(umriss: readonly Punkt[], strecke: number): BufferGeometry {
  const form = new Shape(umriss.map(([a, b]) => new Vector2(a, b)));
  return new ExtrudeGeometry(form, { depth: strecke, bevelEnabled: false });
}

/** Grundriss (u, v) senkrecht hochgezogen von y0 bis y1. */
export const platte = (grundriss: readonly Punkt[], y0: number, y1: number) =>
  extrudiere(grundriss, y1 - y0).rotateX(-Math.PI / 2).translate(0, y0, 0);

/** Querschnitt (v, y) entlang der Längsachse von u0 bis u1. */
export const prisma = (querschnitt: readonly Punkt[], u0: number, u1: number) =>
  extrudiere(querschnitt, u1 - u0).rotateY(Math.PI / 2).translate(u0, 0, 0);

export const rechteck = (u: Punkt, v: Punkt): Punkt[] => [[u[0], v[0]], [u[1], v[0]], [u[1], v[1]], [u[0], v[1]]];

export function vereint(teile: BufferGeometry[]): BufferGeometry {
  const ganz = mergeGeometries(teile);
  teile.forEach((t) => t.dispose());
  ganz.clearGroups();
  return ganz;
}

/** Dreiecke aus einer flachen Liste [x, y, z, ...]. */
export function ausDreiecken(werte: number[], mitUv = false): BufferGeometry {
  const g = new BufferGeometry();
  if (mitUv) g.setAttribute('uv', new Float32BufferAttribute(werte.flatMap((x, i) => (i % 3 === 0 ? [x, werte[i + 2]!] : [])), 2));
  g.setAttribute('position', new Float32BufferAttribute(werte, 3));
  g.computeVertexNormals();
  return g;
}
