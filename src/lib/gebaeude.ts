// Dach, Balkonplatten, Stützen und Vordach des Haustyps aus geometry.json. Höhen relativ zum Boden EG.
import { typ, bogenmass, type Haus, type Punkt } from './geometrie';
import { platte, prisma, rechteck, vereint } from './koerper';

const { dach, grundriss, balkon } = typ;
const first = dach.first_ueber_eg.wert;
const firstV = dach.firstlinie_v.wert;
const steigung = Math.tan(bogenmass(dach.neigung.wert));
const nischendecke = balkon.nischendecke_ueber_eg.wert;
export const paar = ([a = 0, b = 0]: number[]): [number, number] => [a, b];

/** Dachoberkante und Dachuntersicht bei Querlage v. */
export const oberkante = (v: number) => first - Math.abs(v - firstV) * steigung;
export const untersicht = (v: number) => oberkante(v) - dach.dicke.wert;

export function satteldach() {
  const halb = dach.tiefe.wert / 2;
  const v = [firstV - halb, firstV, firstV + halb];
  const profil: Punkt[] = [...v.map((w): Punkt => [w, oberkante(w)]), ...v.reverse().map((w): Punkt => [w, untersicht(w)])];
  return prisma(profil, -dach.laenge.wert / 2, dach.laenge.wert / 2);
}

export const GESCHOSSE_MIT_BALKON = ['1OG', '2OG'];
const vNische = [-(typ.tiefe.wert / 2), grundriss.hauptkoerper.wert.v[0]!] as const;
const uAussen = typ.laenge.wert / 2;
const uInnen = uAussen - balkon.breite.wert;

/** Grundfläche der Aussenplätze, in Hauskoordinaten. */
export const nischen = ([1, -1] as const).map((s) => ({ seite: s, u: [uInnen, uAussen] as Punkt, v: vNische }));

export const geschossboden = (geschoss: string) => (GESCHOSSE_MIT_BALKON.indexOf(geschoss) + 1) * typ.geschosse.hoehe.wert;
const kerbe = (haus: Haus, seite: 1 | -1, geschoss: string) =>
  haus.kerbe?.seite === seite && haus.kerbe.geschosse.includes(geschoss) ? haus.kerbe : { u: 0, v: 0 };

export function balkonplatte(haus: Haus, seite: 1 | -1, geschoss: string) {
  const boden = geschossboden(geschoss);
  const k = kerbe(haus, seite, geschoss);
  const [vorne, hinten] = vNische;
  const ecke = uInnen + k.u;
  const umriss: Punkt[] = [[uAussen, hinten], [uAussen, vorne], [ecke, vorne], [ecke, vorne + k.v], [uInnen, vorne + k.v], [uInnen, hinten]];
  const ohneDoppel = umriss.filter((p, i) => i === 0 || p[0] !== umriss[i - 1]?.[0] || p[1] !== umriss[i - 1]?.[1]);
  return platte(ohneDoppel.map(([u, v]): Punkt => [seite * u, v]), boden - balkon.platte_dicke.wert, boden);
}

/** Aussenkante der Brüstung als Linienzug für die Seite +u, aussen liegt rechts. */
export function bruestungslinie(haus: Haus, seite: 1 | -1, geschoss: string): Punkt[] {
  const k = kerbe(haus, seite, geschoss);
  const [vorne, hinten] = vNische;
  const vInnen = grundriss.balkonseite_mitte.wert.v[0]!;
  const aussen = uAussen + balkon.bruestung_dicke.wert;
  return [...(k.u ? [[uInnen, vInnen] as const] : []), [uInnen + k.u, vInnen], [uInnen + k.u, vorne], [aussen, vorne], [aussen, hinten]];
}

/** Eine Stütze pro Nische, vom EG bis unter die Decke. */
export function stuetzen() {
  const { u, v, breite } = balkon.stuetze.wert;
  const b = breite / 2;
  return vereint(u.map((m) => platte(rechteck([m - b, m + b], [v - b, v + b]), 0, nischendecke)));
}

/** Vordach mit Seitenwand vor dem Hauseingang. */
export function vordach({ eingang: { vordach: d, seitenwandU, seitenwand: w } }: Haus) {
  const wand = grundriss.vorsprung_eingangsseite.wert.v[1]!;
  const b = w.dicke / 2;
  return vereint([
    platte(rechteck([d.u0, d.u1], [wand, wand + typ.annahmen.vordach_tiefe]), d.unterkant_ueber_eg, d.unterkant_ueber_eg + d.dicke),
    platte(rechteck([seitenwandU - b, seitenwandU + b], [wand, wand + w.laenge]), 0, d.unterkant_ueber_eg),
  ]);
}
