// Aussenwände des Haustyps mit allen Öffnungen, Balkonnischen und Loggien. Höhen relativ zum Boden EG.
import { Matrix4, type BufferGeometry } from 'three';
import { oberkante, paar, stuetzen, untersicht, vordach } from './gebaeude';
import { plan as bauplan, punkte, typ, type Haus, type Punkt } from './geometrie';
import { ausDreiecken, vereint } from './koerper';
import type { Oeffnung } from './oeffnungen';
import { loch, wandflaeche, zug, type Tafel } from './tafel';

const { grundriss: g, balkon, fenster, loggia_ausbau: loggia, loggia: feld, annahmen, oeffnungen: mass, dach } = typ;
const [uAussen, uNische, uVorB] = [g.hauptkoerper.wert.u[1]!, g.balkonseite_mitte.wert.u[1]!, g.vorsprung_balkonseite.wert.u[1]!];
const [vHinten, vVorne] = paar(g.hauptkoerper.wert.v);
const [vVorB, vMitte] = paar(g.vorsprung_balkonseite.wert.v);
const vVorE = g.vorsprung_eingangsseite.wert.v[1]!;
const [uE0, uE1] = paar(g.vorsprung_eingangsseite.wert.u);
const firstV = dach.firstlinie_v.wert;
const decke = balkon.nischendecke_ueber_eg.wert;
const geschoss = typ.geschosse.hoehe.wert;
const STOECKE = [0, 1, 2];
const BODEN = STOECKE.map((i) => i * geschoss);
const bodenDG = BODEN.length * geschoss;
const laibung = mass.laibung.wert;
const hang = punkte(bauplan.terrain.boeschung_nordost.wert);

const balkonfront: Punkt[] = [[-uNische, vMitte], [-uVorB, vMitte], [-uVorB, vVorB], [uVorB, vVorB], [uVorB, vMitte], [uNische, vMitte]];
const eingangsfront: Punkt[] = [[uAussen, vVorne], [uE1, vVorne], [uE1, vVorE], [uE0, vVorE], [uE0, vVorne], [-uAussen, vVorne]];
const B = zug(balkonfront);
const E = zug(eingangsfront);
/** Verkleidete Tafeln: Front und beide Wangen der Vorsprünge. */
export const VERKLEIDET = { balkonseite: B.slice(1, 4), eingangsseite: E.slice(1, 4) };
const SEITEN = [1, -1] as const;
const nischen = SEITEN.map((s) => ({ s, seitlich: s === 1 ? 0 : 1, wand: zug([[uNische, vMitte], [uNische, vHinten], [uAussen, vHinten]], s) }));
const giebel = SEITEN.map((s) => zug([[uAussen, vMitte], [uAussen, vVorne]], s)[0]!);

/** Oberkante einer Wand an der Stelle s. */
const oben = (t: Tafel, s: number) => untersicht(-t.matrix.elements[14]! - t.matrix.elements[2]! * s);
export const wandoberkante = oben;

type Fensterliste = { u: number; breite: number }[];
/** Fenster der Liste, die auf dieser Tafel liegen, je Geschoss. */
function fensterIn(t: Tafel, alle: Fensterliste, stoecke: number[], unterkanten?: number[]): Oeffnung[] {
  const liste = alle.filter((f) => t.s(f.u) > 0 && t.s(f.u) < t.laenge);
  const schmal = Math.min(...liste.map((f) => f.breite)) === fenster.balkonseite.wert[0]!.breite;
  const art = schmal ? 'schmal' : 'breit';
  const sprosse = mass.sprosse_z.wert[art];
  const unten = unterkanten ?? mass.fenster_unten.wert[art];
  return liste.flatMap((f) => stoecke.map((stock): Oeffnung => {
    const b = stock * geschoss;
    const m = t.s(f.u);
    // Im Vorsprung liegt die oberste Fensterkante hinter der Traufe. Die Öffnung endet dort knapp unter der Dachuntersicht.
    const z = Math.min(b + mass.fenster_oben.wert, oben(t, m) - mass.rahmen.wert);
    return { art: 'fenster', basis: t.matrix, s: [m - f.breite / 2, m + f.breite / 2], t: [b + unten[stock]!, z], sprosse: b + sprosse, fluegel: 2, stoss: schmal, tiefe: laibung };
  }));
}

/** Alle senkrechten Öffnungen eines Hauses, gruppiert nach Tafel. */
export function wandoeffnungen(haus: Haus): Map<Tafel, Oeffnung[]> {
  const plan = new Map<Tafel, Oeffnung[]>();
  const dazu = (t: Tafel, o: Oeffnung[]) => plan.set(t, [...(plan.get(t) ?? []), ...o]);
  for (const i of [0, 2, 4]) {
    dazu(B[i]!, fensterIn(B[i]!, fenster.balkonseite.wert, STOECKE, haus.fensterUnten));
    dazu(E[i]!, fensterIn(E[i]!, fenster.eingangsseite.wert, STOECKE));
  }
  dazu(E[2]!, fensterIn(E[2]!, [{ u: haus.treppenfensterU, breite: fenster.eingangsseite.wert[0]!.breite }], STOECKE.slice(1)));
  for (const t of giebel) dazu(t, fensterIn(t, fenster.giebelseiten.wert.map((f) => ({ u: f.v, breite: f.breite })), STOECKE));

  const e = haus.eingang.oeffnung;
  const t = E[2]!;
  const kanten = [t.s(e.u - e.breite / 2), t.s(e.u + e.breite / 2)].sort((a, b) => a - b) as [number, number];
  dazu(t, [{ art: 'hauseingang', basis: t.matrix, s: kanten, t: [0, e.hoehe], fluegel: 1, tiefe: laibung, blende: e.blende * Math.sign(t.s(0) - (kanten[0] + kanten[1]) / 2) }]);

  const [z0, z1] = paar(mass.tuer_z.wert);
  for (const n of nischen) {
    const rueck = n.wand[1 - n.seitlich]!;
    const seitlich = n.wand[n.seitlich]!;
    const m = rueck.s(n.s * balkon.tuer.wert.u[1]!);
    const halb = balkon.tuer.wert.breite / 2;
    const rand = [seitlich.s(vHinten), seitlich.s(vHinten - balkon.tuer_seitenwand.wert.breite)].sort((a, b) => a - b) as [number, number];
    const innen: [number, number] = [Math.max(rand[0], mass.rahmen.wert), Math.min(rand[1], seitlich.laenge - mass.rahmen.wert)];
    dazu(rueck, BODEN.map((b) => ({ art: 'balkontuer', basis: rueck.matrix, s: [m - halb, m + halb], t: [b + z0, b + z1], fluegel: 2, tiefe: laibung })));
    dazu(seitlich, BODEN.map((b) => ({ art: 'nebentuer', basis: seitlich.matrix, s: innen, t: [b + z0, b + z1], fluegel: 1, tiefe: laibung })));
  }
  for (const l of loggien) {
    const lage = loggia.tuer.wert.v.map(l.rueck.s).sort((a, b) => a - b) as [number, number];
    dazu(l.rueck, [{ art: 'loggiatuer', basis: l.rueck.matrix, s: lage, t: [bodenDG, loggia.tuer.wert.z1_ueber_eg], fluegel: loggia.tuer.wert.fluegel, tiefe: laibung }]);
    const seite = loggia.seitenfenster.wert.ab_giebel.map((d) => l.seite.s(l.s * (uAussen - d))).sort((a, b) => a - b) as [number, number];
    dazu(l.seite, [{ art: 'nebenfenster', basis: l.seite.matrix, s: seite, t: paar(annahmen.loggia_seitenfenster_ueber_eg), fluegel: 2, stoss: true, tiefe: laibung }]);
  }
  return plan;
}

const [vL0, vL1] = paar(feld.lattenfeld_v.wert);
const uRueck = uAussen - loggia.tiefe.wert;
/** Innenflächen der Loggien: Kniestock, Rückwand, Seitenwand mit Fenster. */
const loggien = SEITEN.map((s) => {
  const w = zug([[uAussen, vL0], [uRueck, vL0], [uRueck, vL1], [uAussen, vL1]], s);
  return { s, rueck: w[1]!, seite: s === 1 ? w[2]! : w[0]!, waende: w, giebel: giebel[s === 1 ? 0 : 1]! };
});
/** Oberkante des Lattenfelds bei Querlage v. */
export const feldkante = (v: number) => loggia.spitze_ueber_eg.wert - (oberkante(firstV) - oberkante(v));
export const LOGGIEN = loggien;

function rand(t: Tafel, unten: number, bis?: number): Punkt[] {
  if (bis !== undefined) return loch(0, t.laenge, unten, bis);
  const knick = t.s(firstV);
  const first: Punkt[] = knick > 0 && knick < t.laenge && Math.abs(t.matrix.elements[2]!) > 0.5 ? [[knick, oben(t, knick)]] : [];
  return [[0, unten], [t.laenge, unten], [t.laenge, oben(t, t.laenge)], ...first, [0, oben(t, 0)]];
}

/** wand: farbiger Verputz aussen. hell: Nischen, Loggien, Stützen und Vordach, im Plan bei beiden Häusern weiss. */
export function huelle(haus: Haus): { wand: BufferGeometry; hell: BufferGeometry } {
  const plan = wandoeffnungen(haus);
  const flaeche = (t: Tafel, umriss: Punkt[], weitere: Punkt[][] = []) =>
    wandflaeche(t, umriss, [...(plan.get(t) ?? []).map((o) => tuerloch(o)), ...weitere], laibung);
  const sims = loggia.sims_ueber_eg.wert[0]!;
  const loggialoch = (t: Tafel): Punkt[] => {
    const p = ([[vL0, sims], [vL1, sims], [vL1, feldkante(vL1)], [firstV, feldkante(firstV)], [vL0, Math.max(feldkante(vL0), sims)]] as const).map(([v, z]): Punkt => [t.s(v), z]);
    return t.s(vL1) > t.s(vL0) ? p : p.reverse();
  };
  // Giebel mit Rücksprung unter der Nischendecke.
  const giebelrand = (t: Tafel): Punkt[] => {
    const r = rand(t, 0);
    const n = t.s(vHinten);
    return n < t.laenge / 2 ? [[n, 0], ...r.slice(1), [0, decke], [n, decke]] : [r[0]!, [n, 0], [n, decke], [t.laenge, decke], ...r.slice(2)];
  };
  const ueberNische = SEITEN.flatMap((s) => zug([[uNische, vMitte], [uAussen, vMitte]], s));
  const wand = [
    ...[...B, ...E].map((t) => flaeche(t, rand(t, 0))),
    ...giebel.map((t) => flaeche(t, giebelrand(t), [loggialoch(t)])),
    ...ueberNische.map((t) => flaeche(t, rand(t, decke))),
  ];
  const innen = SEITEN.map((s) => zug([[uAussen - annahmen.bruestung_innen, vL1], [uAussen - annahmen.bruestung_innen, vL0]], s)[0]!);
  const hell = [
    ...nischen.flatMap((n) => n.wand.map((t) => flaeche(t, rand(t, 0, decke)))),
    ...loggien.flatMap((l) => l.waende.map((t) => flaeche(t, rand(t, bodenDG)))),
    ...innen.map((t) => flaeche(t, rand(t, bodenDG, sims))),
    ...SEITEN.flatMap((s) => [waagrecht(s, [uNische, uAussen], [vMitte, vHinten], decke, -1), waagrecht(s, [uRueck, uAussen], [vL0, vL1], bodenDG, 1)]),
    ...[...B, ...VERKLEIDET.eingangsseite].flatMap((t) => sockel(t, plan)),
    stuetzen(),
    vordach(haus),
  ];
  return { wand: vereint(wand), hell: vereint(hell) };
}

/** Türen beginnen knapp über dem Boden, sonst läge die Lochkante auf dem Wandrand. Die Schwelle deckt den Spalt. */
const SPALT = 0.01;
/** Weisser Sockel knapp vor der Wand, an der Haustür unterbrochen. */
function sockel(t: Tafel, plan: Map<Tafel, Oeffnung[]>): BufferGeometry[] {
  const vor = { ...t, matrix: t.matrix.clone().multiply(new Matrix4().makeTranslation(0, 0, SPALT)) };
  const tuer = plan.get(t)?.find((o) => o.art === 'hauseingang');
  const stuecke = tuer ? [[0, tuer.s[0]], [tuer.s[1], t.laenge]] : [[0, t.laenge]];
  return stuecke.map(([a, b]) => wandflaeche(vor, loch(a!, b!, 0, mass.sockel.wert)));
}

/** Fuss des Ostgiebels von Haus Nord, wo die Böschung zur Einfahrt unter den Boden EG fällt. */
export function giebelfuss(haus: Haus): BufferGeometry {
  const t = giebel[haus.ost === 1 ? 0 : 1]!;
  const tief = Math.min(...hang.map(([, z]) => z));
  const s = [t.s(vHinten), t.s(vVorne)].sort((a, b) => a - b) as [number, number];
  return wandflaeche(t, loch(...s, tief, 0));
}

const tuerloch = (o: Oeffnung) => loch(o.s[0], o.s[1], o.t[0] + (o.art.endsWith('fenster') ? 0 : SPALT), o.t[1]);

/** Waagrechtes Rechteck, blick 1 nach oben, -1 nach unten. */
function waagrecht(s: 1 | -1, u: Punkt, v: Punkt, z: number, blick: 1 | -1) {
  const [a, b] = [Math.min(s * u[0], s * u[1]), Math.max(s * u[0], s * u[1])];
  const e = ([[a, v[0]], [b, v[0]], [b, v[1]], [a, v[1]]] as Punkt[]).map(([x, w]) => [x, z, -w]);
  const folge = blick === 1 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
  return ausDreiecken(folge.flatMap((i) => e[i]!), true);
}
