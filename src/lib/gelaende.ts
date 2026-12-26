// Gelände: ursprüngliches Terrain nach Seite 5, angepasst an die beschrifteten neuen Höhen,
// mit Abgrabungen der Sitzplätze und der offenen Einfahrt. Alle Höhen in Meter über Meer.
import { BLATT, HAEUSER, nachHaus, nachLage, plan, punkte, typ, y, type Haus, type Punkt } from './geometrie';
import { abstand, abstandZurKante, enthaelt, kanten, schneide, schwerpunkt, verfeinere, type Dreieck } from './flaeche';
import { nischen, paar } from './gebaeude';
import type { BufferGeometry } from 'three';
import { ausDreiecken, rechteck } from './koerper';

const { terrain, einfahrt, umgebung, parzelle, bepflanzung } = plan;

/** Ebene durch die erste und letzte Höhenlinie. */
const ebene = (() => {
  const linien = terrain.hoehenlinien_ursprung.linien;
  const [oben, unten] = [linien[0]!, linien[linien.length - 1]!];
  const [a, b] = punkte(oben.linie) as [Punkt, Punkt];
  const [c] = punkte(unten.linie) as [Punkt];
  const l = abstand(a, b);
  const quer: Punkt = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; // zeigt hangaufwärts
  const lot = ([e, n]: Punkt) => (e - a[0]) * quer[0] + (n - a[1]) * quer[1];
  const gefaelle = (unten.hoehe - oben.hoehe) / lot(c);
  return (p: Punkt) => oben.hoehe + lot(p) * gefaelle;
})();

const kantenEinfahrt = einfahrt.kanten.wert;
export const RAMPE = [...punkte(kantenEinfahrt.rand_west), ...punkte(kantenEinfahrt.stuetzmauer), ...punkte(kantenEinfahrt.rand_ost).reverse()];

/** Beschriftete neue Höhen: Hausecken der Eingangsseiten, vor Haus Süd und am Strassenrand. */
const stuetzpunkte = (() => {
  const [aussen, vorne] = [typ.laenge.wert / 2, typ.grundriss.hauptkoerper.wert.v[1]!];
  const ecken = terrain.hausecken;
  const strasse = terrain.strasse.wert;
  const parzellenecken = punkte(parzelle.ecken.wert);
  const { sued, nord } = HAEUSER;
  const liste: [Punkt, number][] = [
    [nachLage(sued, -aussen, vorne), ecken['sued.nw'].nt],
    [nachLage(sued, aussen, vorne), ecken['sued.no'].nt],
    [nachLage(nord, aussen, vorne), ecken['nord.sw'].nt],
    [nachLage(nord, -aussen, vorne), ecken['nord.so'].nt],
    [nachLage(sued, 0, -typ.tiefe.wert / 2), terrain.vor_haus_sued_mitte.wert],
    [parzellenecken[5]!, strasse.sued_west],
    [parzellenecken[3]!, strasse.sued_ost],
    [punkte(kantenEinfahrt.rand_ost)[0]!, strasse.sued_ost],
  ];
  return liste.map(([ort, hoehe]) => ({ ort, abweichung: hoehe - ebene(ort) }));
})();

const REICHWEITE = 6; // ab hier überwiegt das ursprüngliche Terrain
function grund(p: Punkt) {
  let [summe, gewicht] = [0, 1 / REICHWEITE ** 2];
  for (const s of stuetzpunkte) {
    const g = 1 / (abstand(p, s.ort) ** 2 + 0.05);
    summe += g * s.abweichung;
    gewicht += g;
  }
  return ebene(p) + summe / gewicht;
}

const laibung = typ.oeffnungen.laibung.wert; // die Türen liegen so weit in der Wand
/** Flächen auf Höhe Boden EG: beide Sitzplätze und der Platz unter dem Vordach. */
const ebenerdig = Object.fromEntries(Object.values(HAEUSER).map((h) => {
  const { vordach, seitenwand } = h.eingang;
  const [v0, v1] = paar(typ.grundriss.vorsprung_eingangsseite.wert.v);
  return [h.name, [
    ...nischen.map((n) => ({ u: [n.seite * (n.u[0] - laibung), n.seite * n.u[1]].sort((a, b) => a - b) as [number, number], v: [n.v[0], n.v[1] + laibung] as const })),
    { u: [vordach.u0, vordach.u1] as const, v: [v0, v1 + seitenwand.laenge] as const },
  ]];
}));

/** Abstand zu den ebenerdigen Flächen eines Hauses, 0 auf der Fläche. */
function abstandSitzplatz(h: Haus, p: Punkt) {
  const [u, v] = nachHaus(h, p);
  return Math.min(...ebenerdig[h.name]!.map((n) => Math.hypot(Math.max(n.u[0] - u, 0, u - n.u[1]), Math.max(n.v[0] - v, 0, v - n.v[1]))));
}

const HANG = punkte(terrain.boeschung_nordost.wert);
const [HANG_VON, HANG_BIS] = paar(typ.annahmen.boeschung_nordost_ab_giebel);
/** Böschung vor dem Ostgiebel von Haus Nord. Sie beginnt etwas hinter der Wand, damit das Netz dort nicht vorsteht. */
function hang(p: Punkt) {
  const h = HAEUSER.nord;
  const [u, v] = nachHaus(h, p);
  const vor = u * h.ost - typ.laenge.wert / 2;
  if (vor < HANG_VON || vor > HANG_BIS || v > HANG[0]![0] || v < HANG[HANG.length - 1]![0]) return Infinity;
  const i = HANG.findIndex(([x]) => x <= v);
  const [a, b] = [HANG[Math.max(0, i - 1)]!, HANG[i]!];
  return h.eg + (a[0] === b[0] ? b[1] : b[1] + ((a[1] - b[1]) * (v - b[0])) / (a[0] - b[0]));
}

/** Fertiges Terrain ohne die Einfahrt. */
export function hoehe(p: Punkt) {
  const boeschungen = Object.values(HAEUSER).map((h) => h.eg + abstandSitzplatz(h, p) * terrain.boeschung.wert);
  return Math.min(grund(p), hang(p), ...boeschungen);
}

/** Fahrbahn der Einfahrt: gerade bis zum Bogenbeginn, dann entlang des Bogens. */
export function rampenhoehe(p: Punkt) {
  const west = punkte(kantenEinfahrt.rand_west);
  const [a, b] = [west[0]!, west[1]!];
  const m = einfahrt.bogen_mitte.wert;
  const l = abstand(a, b);
  const laengs = ((p[0] - m[0]!) * (b[0] - a[0]) + (p[1] - m[1]!) * (b[1] - a[1])) / l;
  const quer = ((p[0] - m[0]!) * (b[1] - a[1]) - (p[1] - m[1]!) * (b[0] - a[0])) / l;
  const radius = (einfahrt.innenradius.wert + einfahrt.aussenradius.wert) / 2;
  const strecke = einfahrt.bogen_beginn.wert + (laengs > 0 ? Math.atan2(laengs, quer) * radius : laengs);
  const profil = punkte(einfahrt.laengsprofil.wert);
  const i = Math.max(1, profil.findIndex(([s]) => s >= strecke));
  const [s0, h0] = profil[i - 1]!;
  const [s1, h1] = profil[i]!;
  return h0 + ((h1 - h0) * Math.min(1, Math.max(0, (strecke - s0) / (s1 - s0))));
}

/** Oberfläche, wie sie gebaut ist, für Schnittlinien. */
export const oberflaeche = (p: Punkt) => (enthaelt(RAMPE, p) ? rampenhoehe(p) : hoehe(p));

export const STRASSEN = Object.values(umgebung.strassen.raender).map((r) => {
  const [eins, zwei] = Object.values(r).map(punkte);
  return [...eins!, ...[...zwei!].reverse()];
});

function zielgroesse(d: Dreieck, laengste: number) {
  const m = schwerpunkt(d);
  if (abstandZurKante(RAMPE, m) < laengste) return 0.6;
  if (hang(m) < Infinity) return 0.4;
  if (STRASSEN.some((s) => abstandZurKante(s, m) < laengste)) return 3;
  if (Object.values(HAEUSER).some((h) => abstandSitzplatz(h, m) < laengste + 1.5)) return 0.5;
  return enthaelt(punkte(parzelle.ecken.wert), m) ? 2 : 12;
}

const PARZELLE = punkte(parzelle.ecken.wert);
/** Kanten der ebenerdigen Flächen, damit das Netz dort sauber knickt. */
const EBENERDIG = Object.values(HAEUSER).flatMap((h) => ebenerdig[h.name]!.map(({ u, v }) => rechteck(u, v).map((p) => nachLage(h, ...p))));
const SPIEL = punkte(plan.hof.spielflaeche);
const GRUEN = bepflanzung.gruenflaechen.map(punkte);

/** Belag nach Planseite 5: Grünfläche oder befestigt innerhalb der Parzelle, sonst Umgebung. */
function belag(m: Punkt) {
  if (enthaelt(RAMPE, m)) return 'rampe';
  if (STRASSEN.some((p) => enthaelt(p, m))) return 'strasse';
  if (GRUEN.some((p) => enthaelt(p, m))) return 'rasen';
  if (enthaelt(SPIEL, m)) return 'spiel';
  return enthaelt(PARZELLE, m) ? 'platz' : 'wiese';
}

/** Ein zusammenhängendes Netz, aufgeteilt nach Belag. */
export function gelaendenetz() {
  const [w, s, o, n] = BLATT;
  const start: Dreieck[] = [[[w, s], [o, s], [o, n]], [[w, s], [o, n], [w, n]]];
  const teile = { wiese: [] as number[], rasen: [] as number[], platz: [] as number[], spiel: [] as number[], strasse: [] as number[], rampe: [] as number[], mauer: [] as number[], tor: [] as number[] };
  for (const d of schneide(verfeinere(start, zielgroesse), [RAMPE, ...STRASSEN, PARZELLE, SPIEL, ...GRUEN, ...EBENERDIG])) {
    const art = belag(schwerpunkt(d));
    for (const p of d) teile[art].push(p[0], y(art === 'rampe' ? rampenhoehe(p) : hoehe(p)), -p[1]);
  }
  for (const [a, b] of kanten(RAMPE)) {
    const stuecke = Math.ceil(abstand(a, b));
    const bei = (i: number): Punkt => [a[0] + ((b[0] - a[0]) * i) / stuecke, a[1] + ((b[1] - a[1]) * i) / stuecke];
    for (let i = 0; i < stuecke; i++) teile.mauer.push(...wandstreifen(bei(i), bei(i + 1), rampenhoehe, hoehe));
  }
  teile.tor.push(...einstellhallentor());
  return Object.fromEntries(Object.entries(teile).map(([k, w]) => [k, ausDreiecken(w)])) as Record<keyof typeof teile, BufferGeometry>;
}

/** Einfahrt in die Einstellhalle am unteren Ende der Rampe, knapp vor der Mauer. */
function einstellhallentor() {
  const west = punkte(kantenEinfahrt.rand_west);
  const [a, b] = [west[west.length - 1]!, punkte(kantenEinfahrt.stuetzmauer)[0]!];
  const l = abstand(a, b);
  const vor: Punkt = [((b[1] - a[1]) / l) * 0.03, (-(b[0] - a[0]) / l) * 0.03];
  const bei = (p: Punkt): Punkt => [p[0] + vor[0], p[1] + vor[1]];
  return wandstreifen(bei(a), bei(b), rampenhoehe, (p) => rampenhoehe(p) + einfahrt.tor_lichte_hoehe.wert);
}

type Hoehe = (p: Punkt) => number;
/** Senkrechtes Viereck zwischen zwei Höhenfunktionen. */
export function wandstreifen(p: Punkt, q: Punkt, unten: Hoehe, oben: Hoehe) {
  const e = (r: Punkt, h: Hoehe) => [r[0], y(h(r)), -r[1]];
  return [e(p, unten), e(q, unten), e(q, oben), e(p, unten), e(q, oben), e(p, oben)].flat();
}
