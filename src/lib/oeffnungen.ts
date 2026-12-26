// Fenster und Türen als Instanzen: Rahmenleisten, Blechteile und eine Glasfläche pro Öffnung.
import { Matrix4 } from 'three';
import { typ, type Punkt } from './geometrie';
import { kasten } from './tafel';

export type Art = 'fenster' | 'balkontuer' | 'nebentuer' | 'loggiatuer' | 'nebenfenster' | 'hauseingang' | 'lukarnenfenster' | 'dachfenster';

export interface Oeffnung {
  art: Art;
  basis: Matrix4;
  s: readonly [number, number];
  t: readonly [number, number];
  fluegel: number;
  /** Höhe der waagrechten Sprosse. */
  sprosse?: number;
  /** Flügel stossen ohne breiten Pfosten zusammen. */
  stoss?: boolean;
  tiefe: number;
  /** Geschlossene Blende neben dem Glas: Vorzeichen gibt die Seite an. */
  blende?: number;
}

export interface Bauteile { rahmen: Matrix4[]; blech: Matrix4[]; glas: Map<Art, Matrix4[]> }

const { oeffnungen: o, annahmen: a } = typ;

export function bauteile(liste: readonly Oeffnung[]): Bauteile {
  const teile: Bauteile = { rahmen: [], blech: [], glas: new Map() };
  for (const f of liste) baue(f, teile);
  return teile;
}

function baue(f: Oeffnung, { rahmen, blech, glas }: Bauteile) {
  const r = o.rahmen.wert;
  const n: Punkt = [-f.tiefe, -f.tiefe + a.rahmen_tiefe];
  const mitte = -f.tiefe + a.rahmen_tiefe / 2;
  const leiste = (s: Punkt, t: Punkt) => rahmen.push(kasten(f.basis, s, t, n));
  const tuer = !f.art.endsWith('fenster');
  // Unten: Fensterbank mit Tropfkante oder Türschwelle, darüber das untere Rahmenholz.
  const bank = f.t[0] + (tuer ? o.schwelle.wert : o.fensterbank.wert);
  blech.push(kasten(f.basis, f.s, [f.t[0], bank], [-f.tiefe, tuer ? -f.tiefe + a.rahmen_tiefe : a.bank_ausladung]));
  const unten = bank + (tuer ? 0 : o.rahmen_unten.wert);
  if (!tuer) leiste(f.s, [bank, unten]);
  const [s0, s1] = f.s;
  leiste([s0, s0 + r], [bank, f.t[1]]);
  leiste([s1 - r, s1], [bank, f.t[1]]);
  leiste(f.s, [f.t[1] - r, f.t[1]]);
  const pfosten = (f.stoss ? a.fluegelstoss : o.pfosten.wert) / 2;
  for (let i = 1; i < f.fluegel; i++) {
    const m = s0 + ((s1 - s0) * i) / f.fluegel;
    leiste([m - pfosten, m + pfosten], [bank, f.t[1]]);
  }
  if (f.sprosse) leiste(f.s, [f.sprosse - r / 2, f.sprosse + r / 2]);
  if (f.blende) leiste(f.blende > 0 ? [s1 - f.blende, s1] : [s0, s0 - f.blende], [bank, f.t[1]]);
  const scheibe = kasten(f.basis, f.s, [bank, f.t[1]], [mitte - a.glas_dicke, mitte]);
  glas.set(f.art, [...(glas.get(f.art) ?? []), scheibe]);
}
