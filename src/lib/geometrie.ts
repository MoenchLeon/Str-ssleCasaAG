// Zugriff auf geometry.json und Umrechnung zwischen Hauskoordinaten (u, v), Lage [Ost, Nord] und Szene.
import daten from '../data/geometry.json';

export type Punkt = readonly [number, number];
export type HausName = keyof typeof daten.haeuser;

export const plan = daten;
export const typ = daten.haustyp;
export const punkte = (liste: number[][]) => liste.map(([a = 0, b = 0]): Punkt => [a, b]);

/** Meter über Meer in Szenenhöhe. */
export const y = (hoeheUeberMeer: number) => hoeheUeberMeer - daten.nullhoehe;
export const bogenmass = (grad: number) => (grad * Math.PI) / 180;

export interface Haus {
  name: HausName;
  mitte: Punkt;
  drehungY: number;
  eg: number;
  lukarnen: { balkonseite: number[]; eingangsseite: number[] };
  dachfenster: { balkonseite: number[]; eingangsseite: number[] };
  treppenfensterU: number;
  /** Unterkante der Fenster auf der Balkonseite je Geschoss, wo sie vom Haustyp abweicht. */
  fensterUnten?: number[];
  eingang: {
    oeffnung: { u: number; breite: number; hoehe: number; blende: number };
    vordach: { u0: number; u1: number; unterkant_ueber_eg: number; dicke: number };
    seitenwandU: number;
    seitenwand: { laenge: number; dicke: number };
  };
  /** Dachseite mit Photovoltaik, 1 Eingangsseite, -1 Balkonseite. Höhen der Felder über Meer. */
  pv: { seite: 1 | -1; felder: { u: number; breite: number; z0: number; z1: number; module: number }[] };
  /** +1, wenn +u nach Osten zeigt. */
  ost: 1 | -1;
  /** Geländer am Sitzplatz über der Einfahrt. */
  gelaender?: { v: number[]; z_ueber_eg: number[] };
  /** Kleinerer Balkon: Aussparung an der vorderen Ecke gegen die Hausmitte. */
  kerbe?: { seite: 1 | -1; geschosse: string[]; u: number; v: number };
}

function lies(name: HausName): Haus {
  const h = daten.haeuser[name];
  const [ost = 0, nord = 0] = h.mitte.wert;
  const klein = 'balkon_nordost' in h ? h.balkon_nordost.wert : undefined;
  const drehungY = bogenmass(h.rotation_y);
  const ostseite = Math.cos(drehungY) > 0 ? 1 : -1;
  return {
    name,
    mitte: [ost, nord],
    drehungY,
    eg: h.eg.wert,
    lukarnen: { balkonseite: h.lukarnen.balkonseite_u.wert, eingangsseite: h.lukarnen.eingangsseite_u.wert },
    dachfenster: { balkonseite: h.dachfenster.balkonseite_u.wert, eingangsseite: h.dachfenster.eingangsseite_u.wert },
    treppenfensterU: h.treppenfenster_u.wert,
    eingang: { oeffnung: h.eingang.oeffnung.wert, vordach: h.eingang.vordach.wert, seitenwandU: h.eingang.seitenwand_u.wert, seitenwand: h.eingang.seitenwand.wert },
    pv: { seite: h.pv.seite === h.balkonseite ? -1 : 1, felder: h.pv.felder.wert },
    fensterUnten: 'fenster_unten_balkonseite' in h ? h.fenster_unten_balkonseite.wert : undefined,
    ost: ostseite,
    gelaender: 'bruestung_sitzplatz_ost' in h ? h.bruestung_sitzplatz_ost.wert : undefined,
    kerbe: klein && {
      seite: ostseite,
      geschosse: klein.geschosse,
      u: klein.ausschnitt,
      v: klein.ausschnitt_tiefe,
    },
  };
}

export const HAEUSER: Record<HausName, Haus> = { sued: lies('sued'), nord: lies('nord') };

/** Hauskoordinaten nach [Ost, Nord]. Gleiche Drehung wie rotation.y, mit z = -v. */
export function nachLage(h: Haus, u: number, v: number): Punkt {
  const c = Math.cos(h.drehungY);
  const s = Math.sin(h.drehungY);
  return [h.mitte[0] + u * c - v * s, h.mitte[1] + u * s + v * c];
}

/** [Ost, Nord] nach Hauskoordinaten. */
export function nachHaus(h: Haus, [ost, nord]: Punkt): Punkt {
  const c = Math.cos(h.drehungY);
  const s = Math.sin(h.drehungY);
  const [e, n] = [ost - h.mitte[0], nord - h.mitte[1]];
  return [e * c + n * s, n * c - e * s];
}

/** Ausschnitt von Planseite 2: [West, Süd, Ost, Nord], gegeben durch die am Blattrand abgeschnittenen Gebäude. */
export const BLATT = (() => {
  const alle = daten.umgebung.nachbarn.gebaeude.flatMap((g) => punkte(g.ecken));
  const ost = alle.map((p) => p[0]);
  const nord = alle.map((p) => p[1]);
  return [Math.min(...ost), Math.min(...nord), Math.max(...ost), Math.max(...nord)] as const;
})();
