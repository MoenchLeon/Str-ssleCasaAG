// Ebene Geometrie für Gelände und Strassen.
import type { Punkt } from './geometrie';

export const abstand = (a: Punkt, b: Punkt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const zwischen = (a: Punkt, b: Punkt): Punkt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const kanten = (p: readonly Punkt[]) => p.map((a, i) => [a, p[(i + 1) % p.length] ?? a] as const);

export function enthaelt(polygon: readonly Punkt[], [x, y]: Punkt) {
  let drin = false;
  for (const [a, b] of kanten(polygon)) {
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) drin = !drin;
  }
  return drin;
}

export function abstandZurKante(polygon: readonly Punkt[], p: Punkt) {
  let kleinster = Infinity;
  for (const [a, b] of kanten(polygon)) {
    const d: Punkt = [b[0] - a[0], b[1] - a[1]];
    const quadrat = d[0] ** 2 + d[1] ** 2 || 1;
    const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / quadrat));
    kleinster = Math.min(kleinster, abstand(p, [a[0] + t * d[0], a[1] + t * d[1]]));
  }
  return kleinster;
}

export type Dreieck = readonly [Punkt, Punkt, Punkt];
export const schwerpunkt = ([a, b, c]: Dreieck): Punkt => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];

/** Lage von p zur Geraden a-b, positiv links. */
const seite = (a: Punkt, b: Punkt, p: Punkt) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);

/** Schneller Vorabtest: liegen die umschliessenden Rechtecke auseinander? */
function getrennt([p, q, r]: Dreieck, a: Punkt, b: Punkt) {
  return ([0, 1] as const).some((i) =>
    Math.max(p[i], q[i], r[i]) < Math.min(a[i], b[i]) || Math.min(p[i], q[i], r[i]) > Math.max(a[i], b[i]));
}

function beruehrt(d: Dreieck, a: Punkt, b: Punkt) {
  if (getrennt(d, a, b)) return false;
  if (enthaelt(d, a) || enthaelt(d, b)) return true;
  return kanten(d).some(([p, q]) => seite(a, b, p) * seite(a, b, q) < 0 && seite(p, q, a) * seite(p, q, b) < 0);
}

/** Teilt ein Dreieck entlang der Geraden a-b. */
function teile(d: Dreieck, a: Punkt, b: Punkt): Dreieck[] {
  const l = abstand(a, b);
  const lot = (p: Punkt) => seite(a, b, p) / l;
  return [1, -1].flatMap((vz) => {
    const form: Punkt[] = [];
    for (const [p, q] of kanten(d)) {
      const [x, z] = [lot(p) * vz, lot(q) * vz];
      if (x >= 0) form.push(p);
      if (x * z < 0) form.push([p[0] + ((q[0] - p[0]) * x) / (x - z), p[1] + ((q[1] - p[1]) * x) / (x - z)]);
    }
    return form.slice(2).map((p, i): Dreieck => [form[0]!, form[i + 1]!, p]);
  }).filter(([p, q, r]) => Math.abs(seite(p, q, r)) > 1e-6);
}

/** Schneidet das Netz exakt an den Rändern der Polygone, damit jedes Dreieck ganz innen oder ganz aussen liegt. */
export function schneide(netz: readonly Dreieck[], polygone: readonly (readonly Punkt[])[]): Dreieck[] {
  const raender = polygone.flatMap(kanten);
  return netz.flatMap((d) => raender
    .filter(([a, b]) => beruehrt(d, a, b))
    .reduce<Dreieck[]>((stuecke, [a, b]) => stuecke.flatMap((s) => teile(s, a, b)), [d]));
}

/** Teilt Dreiecke, bis ihre längste Kante höchstens `ziel` misst, und schliesst danach alle Fugen
 *  zu feiner geteilten Nachbarn. Das Netz bleibt dadurch ohne Risse. */
export function verfeinere(start: readonly Dreieck[], ziel: (d: Dreieck, laengste: number) => number): Dreieck[] {
  const schluessel = (p: Punkt) => `${p[0].toFixed(4)},${p[1].toFixed(4)}`;
  const ecken = new Set<string>();
  const fertig: Dreieck[] = [];
  const offen = [...start];
  for (let d = offen.pop(); d; d = offen.pop()) {
    const [a, b, c] = d;
    const laengste = Math.max(abstand(a, b), abstand(b, c), abstand(c, a));
    if (laengste <= ziel(d, laengste)) {
      fertig.push(d);
      d.forEach((p) => ecken.add(schluessel(p)));
      continue;
    }
    const [ab, bc, ca] = [zwischen(a, b), zwischen(b, c), zwischen(c, a)];
    offen.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
  }
  const aufKante = (a: Punkt, b: Punkt): Punkt[] => {
    const m = zwischen(a, b);
    return ecken.has(schluessel(m)) ? [...aufKante(a, m), m, ...aufKante(m, b)] : [];
  };
  return fertig.flatMap((d) => {
    const [a, b, c] = d;
    const rand = [a, ...aufKante(a, b), b, ...aufKante(b, c), c, ...aufKante(c, a)];
    if (rand.length === 3) return [d];
    const mitte = schwerpunkt(d);
    return kanten(rand).map(([p, q]): Dreieck => [mitte, p, q]);
  });
}
