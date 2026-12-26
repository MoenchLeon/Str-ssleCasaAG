// Vertikale Lattung als Instanzen: Vorsprünge, Balkonbrüstungen, Loggien, Geländer an der Einfahrt.
import type { Matrix4 } from 'three';
import { bruestungslinie, geschossboden, GESCHOSSE_MIT_BALKON, paar } from './gebaeude';
import { typ, type Haus, type Punkt } from './geometrie';
import { feldkante, LOGGIEN, VERKLEIDET, wandoberkante } from './huelle';
import type { Oeffnung } from './oeffnungen';
import { kasten, zug, type Tafel } from './tafel';

const { latten, balkon, loggia, loggia_ausbau, dach } = typ;
const dicke = latten.dicke.wert;
const KLEINSTE = 0.01; // schmalere Reste entfallen
type Feld = { s: Punkt; t: Punkt };
type Teile = { holz: Matrix4[]; blech: Matrix4[] };

/** Zieht Öffnungen von einem Rechteck ab. */
function ohne(feld: Feld, loecher: readonly Feld[]): Feld[] {
  return loecher.reduce<Feld[]>((rest, l) => rest.flatMap((f) => {
    const [s0, s1] = [Math.max(f.s[0], l.s[0]), Math.min(f.s[1], l.s[1])];
    const [t0, t1] = [Math.max(f.t[0], l.t[0]), Math.min(f.t[1], l.t[1])];
    if (s0 >= s1 || t0 >= t1) return [f];
    const stuecke: Feld[] = [
      { s: [f.s[0], s0], t: f.t }, { s: [s1, f.s[1]], t: f.t },
      { s: [s0, s1], t: [f.t[0], t0] }, { s: [s0, s1], t: [t1, f.t[1]] },
    ];
    return stuecke.filter((p) => p.s[1] - p.s[0] > KLEINSTE && p.t[1] - p.t[0] > KLEINSTE);
  }), [feld]);
}

/** Lattenbreiten zwischen s0 und s1. beginn ist die Kante irgendeiner Latte. */
function teilung([s0, s1]: Punkt, beginn: number, { breite, luft }: { breite: number; luft: number }): Punkt[] {
  const schritt = breite + luft;
  const reihe: Punkt[] = [];
  for (let s = beginn - Math.ceil((beginn - s0) / schritt) * schritt - schritt; s < s1; s += schritt) {
    const p: Punkt = [Math.max(s, s0), Math.min(s + breite, s1)];
    if (p[1] - p[0] > KLEINSTE) reihe.push(p);
  }
  return reihe;
}

function verkleidung(tafeln: Tafel[], seite: keyof typeof VERKLEIDET, oeffnungen: Map<Tafel, Oeffnung[]>, teile: Teile) {
  const mass = latten.verkleidung.wert;
  const unten = latten.verkleidung_unten_ueber_eg.wert[seite];
  const baender = latten.baender_ueber_eg.wert.map(paar);
  tafeln.forEach((t, i) => {
    const front = i === 1;
    const kante = t.s(mass.beginn_u[seite]);
    const beginn = !front ? mass.beginn_seitlich : seite === 'eingangsseite' ? kante - mass.breite : kante;
    const loecher = (oeffnungen.get(t) ?? []).map((o): Feld => ({ s: o.s, t: o.t }));
    // An den Ecken deckt die Front die Stirn der Wangen.
    const breite: Punkt = front ? [-dicke, t.laenge + dicke] : [0, t.laenge];
    for (const s of teilung(breite, beginn, mass)) {
      const ende = Math.max(wandoberkante(t, Math.max(0, s[0])), wandoberkante(t, Math.min(t.laenge, s[1])));
      const stufen = [unten, ...baender.flat(), ende];
      for (let k = 0; k < stufen.length; k += 2) {
        for (const f of ohne({ s, t: [stufen[k]!, stufen[k + 1]!] }, loecher)) teile.holz.push(kasten(t.matrix, f.s, f.t, [0, dicke]));
      }
    }
    for (const b of baender) teile.blech.push(kasten(t.matrix, breite, b, [0, dicke]));
  });
}

function gelaender(linie: readonly Punkt[], seite: 1 | -1, [z0, z1]: Punkt, teile: Teile) {
  const { handlauf } = latten;
  const tief = balkon.bruestung_dicke.wert;
  for (const t of zug(linie, seite)) {
    for (const s of teilung([0, t.laenge], 0, latten.bruestung.wert)) teile.holz.push(kasten(t.matrix, s, [z0, z1 - handlauf.wert], [-dicke, 0]));
    teile.blech.push(kasten(t.matrix, [0, t.laenge], [z1 - handlauf.wert, z1], [-tief, 0]));
  }
}

function loggien(teile: Teile) {
  const [v0, v1] = paar(loggia.lattenfeld_v.wert);
  const oeffnung = loggia.oeffnung_v.wert[0]!;
  const sims = paar(loggia_ausbau.sims_ueber_eg.wert);
  const sturz = paar(loggia_ausbau.sturz_ueber_eg.wert);
  const mass = latten.loggia.wert;
  const first = dach.firstlinie_v.wert;
  for (const { giebel: t } of LOGGIEN) {
    const strecke = (a: number, b: number): Punkt => (t.s(a) < t.s(b) ? [t.s(a), t.s(b)] : [t.s(b), t.s(a)]);
    for (const [a, b] of teilung([v0, v1], mass.beginn_v, mass)) {
      // Die Latten stehen hinter der Putzkante. Sie laufen bis zur höheren Kante, die Schräge schneidet der Putz.
      const oben = a < first && first < b ? feldkante(first) : Math.max(feldkante(a), feldkante(b));
      const neben = a < oeffnung; // neben der Öffnung ab dem Sims, sonst erst über dem Sturz
      const z: Punkt = [neben ? sims[1] : sturz[1], oben];
      if (z[1] - z[0] > KLEINSTE) teile.holz.push(kasten(t.matrix, strecke(a, neben ? Math.min(b, oeffnung) : b), z, [-2 * dicke, -dicke]));
    }
    teile.blech.push(kasten(t.matrix, strecke(v0, v1), sims, [-balkon.bruestung_dicke.wert, dicke]));
    teile.blech.push(kasten(t.matrix, strecke(oeffnung, v1), sturz, [-balkon.bruestung_dicke.wert, 0]));
  }
}

export function lattung(haus: Haus, oeffnungen: Map<Tafel, Oeffnung[]>): Teile {
  const teile: Teile = { holz: [], blech: [] };
  for (const seite of ['balkonseite', 'eingangsseite'] as const) verkleidung(VERKLEIDET[seite], seite, oeffnungen, teile);
  loggien(teile);
  const [von, bis] = paar(balkon.bruestung_z_ueber_geschoss.wert);
  for (const g of GESCHOSSE_MIT_BALKON) {
    for (const s of [1, -1] as const) gelaender(bruestungslinie(haus, s, g), s, [geschossboden(g) + von, geschossboden(g) + bis], teile);
  }
  if (haus.gelaender) {
    const aussen = typ.laenge.wert / 2 + balkon.bruestung_dicke.wert;
    gelaender(haus.gelaender.v.map((v): Punkt => [aussen, v]), haus.ost, paar(haus.gelaender.z_ueber_eg), teile);
  }
  return teile;
}
