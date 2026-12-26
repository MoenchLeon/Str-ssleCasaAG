// Lage jeder Wohnung im Modell: Hüllkörper für Klick und Auswahl, Orte der Statuszeichen.
import type { BufferGeometry } from 'three';
import { oberkante } from './gebaeude';
import { HAEUSER, nachLage, typ, y, type Haus, type Punkt } from './geometrie';
import { platte, prisma } from './koerper';
import { haeuser, wohnungen, type Wohnung } from './wohnungen';

const { grundriss: g, dach } = typ;
const LUFT = 0.06; // Abstand vor der Fassade, damit die Auswahl nicht mit der Wand flackert
const ZEICHEN = { u: 8.4, abstand: 0.9, ueberBoden: 1.6 };
const BLICK = { weit: 38, quer: 20, hoch: 14 };
const geschoss = typ.geschosse.hoehe.wert;
const STOCK: Record<string, number> = { Erdgeschoss: 0, '1. Obergeschoss': 1, '2. Obergeschoss': 2, Dachgeschoss: 3 };
const DACHGESCHOSS = 3;

const nameVon: Record<string, Haus> = { Süd: HAEUSER.sued, Nord: HAEUSER.nord };
if (haeuser.some((h) => !nameVon[h])) throw new Error('Haus aus apartments.json fehlt im Modell');

export const wohnungenVon = (haus: Haus) => wohnungen.filter((w) => nameVon[w.haus] === haus);
/** Hausseite der Wohnung in Hauskoordinaten: +1 auf der Seite +u. */
const seite = (haus: Haus, w: Wohnung) => (w.lage === 'Ost' ? haus.ost : -haus.ost);

/** Umriss einer Haushälfte samt Balkon, seitlich und vorne um LUFT vergrössert. */
function halberGrundriss(s: number): Punkt[] {
  const aussen = typ.laenge.wert / 2 + typ.balkon.bruestung_dicke.wert + LUFT;
  const [vB, vE] = [-(typ.tiefe.wert / 2) - LUFT, g.hauptkoerper.wert.v[1]! + LUFT];
  const vMitte = g.balkonseite_mitte.wert.v[0]! - LUFT;
  const uB = g.vorsprung_balkonseite.wert.u[1]! + LUFT;
  const uE = Math.abs(g.vorsprung_eingangsseite.wert.u[s === 1 ? 1 : 0]!) + LUFT;
  const uN = g.balkonseite_mitte.wert.u[1]! - LUFT;
  const vV = g.vorsprung_eingangsseite.wert.v[1]! + LUFT;
  const p: Punkt[] = [[0, vB], [uB, vB], [uB, vMitte], [uN, vMitte], [uN, vB], [aussen, vB], [aussen, vE], [uE, vE], [uE, vV], [0, vV]];
  return p.map(([u, v]) => [s * u, v]);
}

export function wohnkoerper(haus: Haus, w: Wohnung): BufferGeometry {
  const s = seite(haus, w);
  const stock = STOCK[w.geschoss]!;
  const boden = stock * geschoss;
  if (stock < DACHGESCHOSS) return platte(halberGrundriss(s), boden, boden + geschoss - LUFT);
  const first = dach.firstlinie_v.wert;
  const halb = dach.tiefe.wert / 2;
  const ueber = typ.dach.eindeckung_ueber_first.wert + LUFT;
  const tief = first - Math.min(halb, (oberkante(first) + ueber - boden) / ((oberkante(first) - oberkante(first + halb)) / halb));
  const profil: Punkt[] = [[tief, boden], [2 * first - tief, boden], [first, oberkante(first) + ueber]];
  const ende = dach.laenge.wert / 2 + LUFT;
  return prisma(profil, s === 1 ? 0 : -ende, s === 1 ? ende : 0);
}

/** Blick auf die Seite mit dem Aussenplatz einer Wohnung, in Szenenkoordinaten. */
export function wohnungsblick(w: Wohnung): { ziel: [number, number, number]; ort: [number, number, number] } {
  const haus = nameVon[w.haus]!;
  const s = seite(haus, w);
  const h = y(haus.eg) + (STOCK[w.geschoss]! + 0.5) * geschoss;
  const giebel = STOCK[w.geschoss] === DACHGESCHOSS;
  const [ziel, ort] = [[s * ZEICHEN.u, 0], giebel ? [s * BLICK.weit, -BLICK.quer] : [s * BLICK.quer, -BLICK.weit]].map(([u = 0, v = 0]) => nachLage(haus, u, v));
  return { ziel: [ziel![0], h, -ziel![1]], ort: [ort![0], h + BLICK.hoch, -ort![1]] };
}

/** Zeichen vor beiden Längsfassaden, zwischen den Fenstern. */
export function zeichenorte(haus: Haus, w: Wohnung): [number, number, number][] {
  const u = seite(haus, w) * ZEICHEN.u;
  const z = STOCK[w.geschoss]! * geschoss + ZEICHEN.ueberBoden;
  const vorne = [g.balkonseite_mitte.wert.v[0]! - ZEICHEN.abstand, g.hauptkoerper.wert.v[1]! + ZEICHEN.abstand];
  return vorne.map((v) => [u, z, -v]);
}
