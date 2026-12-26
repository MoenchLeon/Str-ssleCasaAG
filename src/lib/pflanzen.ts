// Bäume und Sträucher an den Standorten von Planseite 5. Höhen sind Annahmen [OFFEN], siehe geometry.json.
import { BufferAttribute, CylinderGeometry, IcosahedronGeometry, Matrix4, Quaternion, Vector3, type BufferGeometry } from 'three';
import { oberflaeche } from './gelaende';
import { plan, y, type Punkt } from './geometrie';
import { vereint } from './koerper';

const { baeume, straeucher, annahme_hoehe: annahme } = plan.bepflanzung;

/** Fester Pseudozufall, damit jedes Bild gleich aussieht. */
const streuung = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Unregelmässige Kugel mit Radius 1. Gleiche Ecken werden gleich verschoben, die Hülle bleibt dicht. */
function ballen(saat: number): BufferGeometry {
  const g = new IcosahedronGeometry(1, 1);
  const p = g.getAttribute('position') as BufferAttribute;
  const v = new Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.round(v.x * 50) * 31 + Math.round(v.y * 50) * 17 + Math.round(v.z * 50) * 7 + saat;
    v.multiplyScalar(0.85 + 0.15 * streuung(n));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Form in einen Einheitswürfel über dem Boden: Breite 1, Höhe von unten bis 1. */
function einpassen(g: BufferGeometry, unten: number) {
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  g.translate(-(min.x + max.x) / 2, -min.y, -(min.z + max.z) / 2);
  return g.scale(1 / (max.x - min.x), (1 - unten) / (max.y - min.y), 1 / (max.z - min.z)).translate(0, unten, 0);
}

/** Einheitsbaum: Höhe 1, Kronendurchmesser 1. */
export function baumform() {
  const krone = vereint([
    ballen(1).scale(0.8, 0.9, 0.8), ballen(2).scale(0.55, 0.6, 0.55).translate(0.45, -0.25, 0.2),
    ballen(3).scale(0.55, 0.55, 0.55).translate(-0.4, -0.2, 0.3), ballen(4).scale(0.5, 0.6, 0.5).translate(0, -0.1, -0.5),
  ]);
  return { stamm: new CylinderGeometry(0.02, 0.035, 0.5, 6, 1, true).translate(0, 0.25, 0), krone: einpassen(krone, 0.3) };
}
export const strauchform = () => einpassen(ballen(5), 0);

function lage(ort: Punkt, breite: number, hoch: number, i: number) {
  const drehung = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), streuung(i) * 2 * Math.PI);
  return new Matrix4().compose(new Vector3(ort[0], y(oberflaeche(ort)), -ort[1]), drehung, new Vector3(breite, hoch, breite));
}
const punkt = ([a = 0, b = 0]: number[]): Punkt => [a, b];

export const baumlagen = () => baeume.map((b, i) => {
  const hoch = annahme.nach_krone.find(([krone]) => krone === b.krone)?.[1];
  if (!hoch) throw new Error(`Keine Höhe für Krone ${b.krone}`);
  return lage(punkt(b.ort), b.krone, hoch, i);
});
export const strauchlagen = () => straeucher.map((s, i) => lage(punkt(s.ort), s.krone, annahme.strauch, i));
