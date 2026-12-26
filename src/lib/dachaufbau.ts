// Lukarnen, Dachfenster, Photovoltaik und Spenglerarbeiten.
import { CylinderGeometry, Matrix4, Vector3, type BufferGeometry } from 'three';
import { oberkante, untersicht } from './gebaeude';
import { bogenmass, typ, y, type Haus, type Punkt } from './geometrie';
import { prisma, vereint } from './koerper';
import type { Oeffnung } from './oeffnungen';
import { kasten, loch, tafel, wandflaeche } from './tafel';

const { dach, lukarne, oeffnungen: o, annahmen: a, blech, grundriss } = typ;
const first = dach.first_ueber_eg.wert;
const firstV = dach.firstlinie_v.wert;
const winkel = bogenmass(dach.neigung.wert);
const steigung = Math.tan(winkel);
const vorne = lukarne.vorderkante_ab_first.wert;
const flach = Math.tan(bogenmass(lukarne.dachneigung.wert));
/** Oberkante Lukarnendach im Abstand d vom First. */
const lukarnenhoehe = (d: number) => lukarne.dachoberkante_ueber_eg.wert + (vorne - d) * flach;
/** Abstand vom First, bei dem eine um t tiefere Lukarnenebene das Hauptdach trifft. */
const treffer = (t: number) => (first - lukarnenhoehe(0) + t) / (steigung - flach);
const halb = lukarne.breite.wert / 2;
// Lukarne in eigenen Koordinaten: Ursprung auf der Firstlinie, Front zur Balkonseite (-v).
const FRONT = tafel([-halb, -vorne], [halb, -vorne]);

function lukarnenfenster(): Oeffnung[] {
  const [t0, t1] = o.lukarne_z_ueber_eg.wert as [number, number];
  const { u, breite } = lukarne.fenster.wert;
  return u.map((m) => ({
    art: 'lukarnenfenster', basis: FRONT.matrix, s: [FRONT.s(m) - breite / 2, FRONT.s(m) + breite / 2], t: [t0, t1],
    sprosse: o.lukarne_sprosse_ueber_eg.wert, fluegel: 2, tiefe: o.lukarne_laibung.wert,
  }));
}

/** Eine Lukarne ohne Glas und Rahmen: Front mit Fensterlöchern, Wangen, Rinne und Dach. */
export function lukarnenform(): { kern: BufferGeometry; deckel: BufferGeometry } {
  const t = lukarne.dach_dicke.wert;
  const d1 = treffer(t);
  const unten = first - vorne * steigung;
  const oben = lukarnenhoehe(vorne) - t;
  const front = wandflaeche(FRONT, loch(0, 2 * halb, unten, oben), lukarnenfenster().map((f) => loch(...f.s, ...f.t)), o.lukarne_laibung.wert);
  const wange = ([1, -1] as const).map((s) => {
    const strecke: Punkt[] = [[s * halb, -vorne], [s * halb, -d1]];
    const w = tafel(...((s === 1 ? strecke : strecke.reverse()) as [Punkt, Punkt]));
    const p: Punkt[] = [[w.s(-vorne), unten], [w.s(-d1), first - d1 * steigung], [w.s(-vorne), oben]];
    return wandflaeche(w, p);
  });
  const rand = vorne + lukarne.dachueberstand_vorne.wert;
  const bd = lukarne.dachueberstand_breite.wert / 2;
  const br = blech.lukarne_rinne_breite.wert / 2;
  const deckel: Punkt[] = [[-rand, lukarnenhoehe(rand) - t], [-rand, lukarnenhoehe(rand)], [-treffer(0), first - treffer(0) * steigung], [-d1, first - d1 * steigung]];
  return { kern: vereint([front, ...wange, prisma(rinnenprofil(-rand, lukarnenhoehe(rand), -1), -br, br)]), deckel: prisma(deckel, -bd, bd) };
}

/** Lage jeder Lukarne eines Hauses. Auf der Eingangsseite um 180 Grad gedreht. */
export function lukarnenlagen(haus: Haus): Matrix4[] {
  const lage = (u: number, drehung: number) => new Matrix4().makeRotationY(drehung).setPosition(u, 0, -firstV);
  return [...haus.lukarnen.balkonseite.map((u) => lage(u, 0)), ...haus.lukarnen.eingangsseite.map((u) => lage(u, Math.PI))];
}
export const lukarnenoeffnungen = (haus: Haus) =>
  lukarnenlagen(haus).flatMap((m) => lukarnenfenster().map((f): Oeffnung => ({ ...f, basis: m.clone().multiply(f.basis) })));

/** Ebene der gezeichneten Eindeckung: s waagrecht, t die Schräge hinauf ab First, n senkrecht dazu. */
function dachebene(seite: 1 | -1) {
  const [c, s] = [Math.cos(winkel), Math.sin(winkel)];
  return new Matrix4()
    .makeBasis(new Vector3(-seite, 0, 0), new Vector3(0, s, seite * c), new Vector3(0, c, -seite * s))
    .setPosition(0, first + dach.eindeckung_ueber_first.wert, -firstV);
}
const EBENE = { 1: dachebene(1), [-1]: dachebene(-1) } as Record<1 | -1, Matrix4>;
/** Höhe über Boden EG als Lage t auf der Dachebene. */
const aufSchraege = (z: number) => (z - first - dach.eindeckung_ueber_first.wert) / Math.sin(winkel);

export function dachfenster(haus: Haus) {
  const { breite, laenge } = typ.dachfenster.wert;
  const m = aufSchraege(o.dachfenster_mitte_ueber_eg.wert);
  const r = o.dachfenster_rahmen.wert;
  const tief = -a.dachfenster_aufbau;
  const teile = { blech: [] as Matrix4[], glas: [] as Matrix4[] };
  for (const [seite, liste] of [[-1, haus.dachfenster.balkonseite], [1, haus.dachfenster.eingangsseite]] as const) {
    for (const u of liste) {
      const s = -seite * u;
      const [s0, s1, t0, t1] = [s - breite / 2, s + breite / 2, m - laenge / 2, m + laenge / 2];
      const stab = (x: Punkt, t: Punkt) => teile.blech.push(kasten(EBENE[seite], x, t, [tief, a.bank_ausladung]));
      stab([s0, s0 + r], [t0, t1]);
      stab([s1 - r, s1], [t0, t1]);
      stab([s0 + r, s1 - r], [t0, t0 + r]);
      stab([s0 + r, s1 - r], [t1 - r, t1]);
      teile.glas.push(kasten(EBENE[seite], [s0 + r, s1 - r], [t0 + r, t1 - r], [tief, 0]));
    }
  }
  return teile;
}

/** Module im Raster der Felder. Wo ein Dachfenster liegt, fehlt das Modul. */
export function photovoltaik(haus: Haus): Matrix4[] {
  const { breite, laenge } = typ.pv_modul.wert;
  const { seite, felder } = haus.pv;
  const hoch = laenge * Math.sin(winkel);
  const fuge = a.pv_fuge / 2;
  const fenster = seite === 1 ? haus.dachfenster.eingangsseite : haus.dachfenster.balkonseite;
  const [fb, fh] = [typ.dachfenster.wert.breite / 2, (typ.dachfenster.wert.laenge * Math.sin(winkel)) / 2];
  const fz = o.dachfenster_mitte_ueber_eg.wert;
  return felder.flatMap((f) => {
    const [spalten, reihen] = [Math.round(f.breite / breite), Math.round((f.z1 - f.z0) / hoch)];
    const [b, h] = [f.breite / spalten, (f.z1 - f.z0) / reihen];
    const z0 = y(f.z0) - y(haus.eg);
    return Array.from({ length: spalten * reihen }, (_, i) => {
      const u = f.u - f.breite / 2 + (i % spalten) * b;
      const z = z0 + Math.floor(i / spalten) * h;
      const belegt = fenster.some((w) => w + fb > u && w - fb < u + b && fz + fh > z && fz - fh < z + h);
      if (belegt) return null;
      const s = [-seite * u, -seite * (u + b)].sort((p, q) => p - q) as [number, number];
      return kasten(EBENE[seite], [s[0] + fuge, s[1] - fuge], [aufSchraege(z) + fuge, aufSchraege(z + h) - fuge], [-a.pv_dicke, 0]);
    }).filter((m) => m !== null);
  });
}

/** Querschnitt einer halbrunden Rinne, aussen in Richtung vz. */
function rinnenprofil(v: number, oben: number, vz: 1 | -1): Punkt[] {
  const { ausladung, hoehe } = blech.rinne.wert;
  return [[v, oben], [v + vz * ausladung, oben], [v + vz * ausladung * 0.85, oben - hoehe * 0.7], [v + vz * ausladung * 0.5, oben - hoehe], [v, oben - hoehe * 0.7]];
}

/** Dachrinnen und Fallrohre. */
export function spenglerarbeiten() {
  const traufe = dach.tiefe.wert / 2;
  const l = dach.laenge.wert / 2 + blech.rinne.wert.ueberstand;
  const r = blech.fallrohr.wert / 2;
  const rinnen = ([1, -1] as const).map((s) => prisma(rinnenprofil(firstV + s * traufe, oberkante(firstV + traufe), s), -l, l));
  const rohr = (u: number, v: number) => {
    const oben = untersicht(v);
    const g = new CylinderGeometry(r, r, oben, 8, 1, true).toNonIndexed();
    return g.translate(u, oben / 2, -v);
  };
  const { balkonseite, eingangsseite } = typ.fallrohre_u.wert;
  const wandB = grundriss.balkonseite_mitte.wert.v[0]! - 2 * r;
  const wandE = grundriss.hauptkoerper.wert.v[1]! + 2 * r;
  return vereint([...rinnen, ...balkonseite.map((u) => rohr(u, wandB)), ...eingangsseite.map((u) => rohr(u, wandE))]);
}
