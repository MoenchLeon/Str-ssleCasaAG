// Volumen des Haustyps aus geometry.json. Höhen relativ zum Boden EG.
import { typ, bogenmass, type Haus, type Punkt } from './geometrie';
import { platte, prisma, rechteck, vereint } from './koerper';

const { dach, grundriss, balkon, lukarne } = typ;
const first = dach.first_ueber_eg.wert;
const firstV = dach.firstlinie_v.wert;
const steigung = Math.tan(bogenmass(dach.neigung.wert));
const nischendecke = balkon.nischendecke_ueber_eg.wert;
const paar = ([a = 0, b = 0]: number[]): Punkt => [a, b];

/** Dachoberkante und Dachuntersicht bei Querlage v. */
export const oberkante = (v: number) => first - Math.abs(v - firstV) * steigung;
const untersicht = (v: number) => oberkante(v) - dach.dicke.wert;

/** Wandkörper über einem Rechteck, oben schräg bis an die Dachuntersicht. */
function wandkoerper(u: Punkt, v: Punkt, unten: number) {
  const giebel: Punkt[] = v[0] < firstV && firstV < v[1] ? [[firstV, untersicht(firstV)]] : [];
  const profil: Punkt[] = [[v[0], unten], [v[1], unten], [v[1], untersicht(v[1])], ...giebel, [v[0], untersicht(v[0])]];
  return prisma(profil, u[0], u[1]);
}

/** Baukörper mit Vorsprüngen. Über den Balkonnischen geht das Dachgeschoss durch. */
export function waende() {
  const teile = Object.values(grundriss).map(({ wert }) => wandkoerper(paar(wert.u), paar(wert.v), 0));
  const haupt = paar(grundriss.hauptkoerper.wert.u);
  const mitte = paar(grundriss.balkonseite_mitte.wert.u);
  const tiefe = paar(grundriss.balkonseite_mitte.wert.v);
  const ueberNische = [[haupt[0], mitte[0]], [mitte[1], haupt[1]]] as const;
  return vereint([...teile, ...ueberNische.map((u) => wandkoerper(u, tiefe, nischendecke))]);
}

export function satteldach() {
  const halb = dach.tiefe.wert / 2;
  const v = [firstV - halb, firstV, firstV + halb];
  const profil: Punkt[] = [...v.map((w): Punkt => [w, oberkante(w)]), ...v.reverse().map((w): Punkt => [w, untersicht(w)])];
  return prisma(profil, -dach.laenge.wert / 2, dach.laenge.wert / 2);
}

/** Lukarne bei u, seite = 1 Eingangsseite, -1 Balkonseite. d = Abstand vom First. */
export function lukarnenkoerper(u: number, seite: 1 | -1) {
  const vorne = lukarne.vorderkante_ab_first.wert;
  const flach = Math.tan(bogenmass(lukarne.dachneigung.wert));
  const oben = lukarne.dachoberkante_ueber_eg.wert;
  const hoehe = (d: number) => oben + (vorne - d) * flach;
  // Abstand vom First, bei dem eine um t tiefere Lukarnenebene das Hauptdach trifft.
  const treffer = (t: number) => (first - oben - vorne * flach + t) / (steigung - flach);
  const t = lukarne.dach_dicke.wert;
  const rand = vorne + lukarne.dachueberstand_vorne.wert;
  const v = (d: number) => firstV + seite * d;
  const kern: Punkt[] = [[v(vorne), untersicht(v(vorne))], [v(vorne), hoehe(vorne) - t], [v(treffer(t)), oberkante(v(treffer(t)))], [v(treffer(t)), untersicht(v(treffer(t)))]];
  const deckel: Punkt[] = [[v(rand), hoehe(rand) - t], [v(rand), hoehe(rand)], [v(treffer(0)), oberkante(v(treffer(0)))], [v(treffer(t)), oberkante(v(treffer(t)))]];
  const [b, bd] = [lukarne.breite.wert / 2, lukarne.dachueberstand_breite.wert / 2];
  return { kern: prisma(kern, u - b, u + b), deckel: prisma(deckel, u - bd, u + bd) };
}

export const GESCHOSSE_MIT_BALKON = ['1OG', '2OG'];
const vNische: Punkt = [-(typ.tiefe.wert / 2), paar(grundriss.hauptkoerper.wert.v)[0]];
const uAussen = typ.laenge.wert / 2;
const uInnen = uAussen - balkon.breite.wert;
/** Rechteck mit u gemessen von der Hausmitte nach aussen, gespiegelt je Seite. */
const feld = (seite: 1 | -1, u: Punkt, v: Punkt) => rechteck([seite * u[0], seite * u[1]], v);

/** Grundfläche der Aussenplätze, in Hauskoordinaten. */
export const nischen = ([1, -1] as const).map((s) => ({ seite: s, u: [uInnen, uAussen] as Punkt, v: vNische }));

/** Balkonplatte und geschlossene Brüstung eines Geschosses. */
export function balkonkoerper(haus: Haus, seite: 1 | -1, geschoss: string) {
  const boden = (GESCHOSSE_MIT_BALKON.indexOf(geschoss) + 1) * typ.geschosse.hoehe.wert;
  const k = haus.kerbe?.seite === seite && haus.kerbe.geschosse.includes(geschoss) ? haus.kerbe : { u: 0, v: 0 };
  const [vorne, hinten] = vNische;
  const d = balkon.bruestung_dicke.wert;
  const ecke = uInnen + k.u;
  const innenV = k.v ? vorne + k.v : paar(grundriss.balkonseite_mitte.wert.v)[0];
  const umriss: Punkt[] = [[uAussen, hinten], [uAussen, vorne], [ecke, vorne], [ecke, vorne + k.v], [uInnen, vorne + k.v], [uInnen, hinten]];
  const bretter = [
    feld(seite, [uAussen, uAussen + d], [vorne, hinten]),
    feld(seite, [ecke, uAussen], [vorne, vorne + d]),
    feld(seite, [ecke, ecke + d], [vorne, innenV]),
    ...(k.v ? [feld(seite, [uInnen, ecke + d], [innenV, innenV + d])] : []),
  ];
  const [von, bis] = paar(balkon.bruestung_z_ueber_geschoss.wert);
  const ohneDoppel = umriss.filter((p, i) => i === 0 || p[0] !== umriss[i - 1]?.[0] || p[1] !== umriss[i - 1]?.[1]);
  return {
    platte: platte(ohneDoppel.map(([u, v]): Punkt => [seite * u, v]), boden - balkon.platte_dicke.wert, boden),
    bruestung: vereint(bretter.map((b) => platte(b, boden + von, boden + bis))),
  };
}

/** Eine Stütze pro Nische, vom EG bis unter die Decke. */
export function stuetzen() {
  const { u, v, breite } = balkon.stuetze.wert;
  const b = breite / 2;
  return vereint(u.map((m) => platte(rechteck([m - b, m + b], [v - b, v + b]), 0, nischendecke)));
}
