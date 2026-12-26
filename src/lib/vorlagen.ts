// Kamerastandorte der Bildvorlagen, Phase 5. Werte stehen in src/data/vorlagen.json.
// Die Kamera schaut immer waagrecht, senkrechte Linien bleiben gerade. Der Horizont wird wie mit einem Shift-Objektiv verschoben.
import { atom } from 'nanostores';
import daten from '../data/vorlagen.json';
import { geschossboden } from './gebaeude';
import { oberflaeche } from './gelaende';
import { HAEUSER, nachLage, plan, punkte, y, type HausName } from './geometrie';
import type { Zeit } from './sonne';

export interface Vorlage {
  name: string;
  titel: string;
  /** Worauf man steht: Gelände, Geschoss eines Hauses oder frei in der Luft. */
  stand: string;
  haus?: string;
  /** Standort und Blickpunkt [Ost, Nord] oder in Hauskoordinaten [u, v]. */
  ort?: number[];
  blick?: number[];
  ort_uv?: number[];
  blick_uv?: number[];
  augenhoehe?: number;
  /** Nur Luftbild: Höhe über dem Gelände. */
  hoehe?: number;
  /** Kleinbild in mm. */
  brennweite: number;
  /** Lage des Horizonts im Bild, 0 unten bis 1 oben. */
  horizont: number;
  zeit: Zeit;
}

export const VORLAGEN: Vorlage[] = daten;
export const $vorlage = atom<Vorlage | null>(null);
const SENSOR = 24; // Bildhöhe Kleinbild in mm, Format 3:2

export function kamera(v: Vorlage) {
  const haus = v.haus ? HAEUSER[v.haus as HausName] : undefined;
  const lage = (frei?: number[], uv?: number[]) => {
    const [p] = punkte([frei ?? uv ?? []]);
    return haus && uv ? nachLage(haus, ...p!) : p!;
  };
  const [ort, blick] = [lage(v.ort, v.ort_uv), lage(v.blick, v.blick_uv)];
  const standhoehe = haus ? haus.eg + geschossboden(v.stand) : oberflaeche(ort);
  const auge = standhoehe + (v.augenhoehe ?? v.hoehe ?? 0);
  return {
    ort, standhoehe, auge,
    position: [ort[0], y(auge), -ort[1]] as [number, number, number],
    drehung: Math.atan2(ort[0] - blick[0], blick[1] - ort[1]),
    /** Blickrichtung ab Norden im Uhrzeigersinn. */
    richtung: ((Math.atan2(blick[0] - ort[0], blick[1] - ort[1]) * 180) / Math.PI + 360) % 360,
    fov: (2 * Math.atan(SENSOR / 2 / v.brennweite) * 180) / Math.PI,
    verschub: v.horizont - 0.5,
  };
}

/** Angaben für renders/kameras.json. */
export function kamerablatt(v: Vorlage) {
  const k = kamera(v);
  const rund = (n: number) => Math.round(n * 100) / 100;
  return {
    name: v.name, titel: v.titel, standort: k.ort.map(rund), nullpunkt: 'Mitte Haus Süd, [Ost, Nord] in Metern',
    standhoehe: rund(k.standhoehe), kamerahoehe: rund(k.auge), ueber_standort: rund(k.auge - k.standhoehe),
    brennweite: v.brennweite, blickrichtung: rund(k.richtung), horizont: v.horizont, zeitzone: plan.standort.zeitzone,
  };
}
