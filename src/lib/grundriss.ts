// Zuordnung von Wohnung zu Grundriss. Zeichnungen: public/grundrisse, erzeugt mit scripts/plan_grundriss.py.
import daten from '../data/grundrisse.json';
import type { Wohnung } from './wohnungen';

interface Grundriss {
  seite: number;
  /** Winkel des Nordpfeils gegen oben, im Uhrzeigersinn in Grad. */
  norden: number;
  ausschnitt: number[];
  orte: Record<string, number[]>;
}
export const grundrisse: Record<string, Grundriss> = daten;

/** 1. und 2. Obergeschoss haben denselben Grundriss. */
export const grundrissName = (w: Wohnung) => w.id.replace(/\dOG/, 'OG');

export interface Raumtext { name: string; zeilen: string[]; x: number; y: number }

export function grundrissVon(w: Wohnung) {
  const name = grundrissName(w);
  const g = grundrisse[name];
  if (!g) throw new Error(`Grundriss ${name} fehlt in src/data/grundrisse.json`);
  const flaechen: Record<string, number | undefined> = { ...w.raeume, aussen: w.aussenflaeche };
  const texte = Object.entries(g.orte).map(([raum, [x = 0, y = 0]]): Raumtext => {
    const wert = flaechen[raum];
    if (wert === undefined) throw new Error(`${w.id}: Fläche für ${raum} fehlt`);
    const titel = raum === 'aussen' ? w.aussenart : raum;
    return { name: titel, zeilen: [...titel.replace(/\/(?=Kochen|WC)/, '/\n').split('\n'), `${wert.toFixed(2)} m²`], x, y };
  });
  const [x = 0, y = 0, breite = 0, tiefe = 0] = g.ausschnitt;
  return { datei: `${import.meta.env.BASE_URL}grundrisse/${name}.svg`, norden: g.norden, rahmen: { x, y, breite, tiefe }, texte };
}
