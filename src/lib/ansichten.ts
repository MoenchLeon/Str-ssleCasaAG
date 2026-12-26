// Zustand der Seite /modell und feste Kamerastandorte.
import { atom } from 'nanostores';
import { BLATT, HAEUSER, nachLage, type Punkt } from './geometrie';
import type { Stichtag } from './sonne';

/** Fassadenansichten schauen im Winkel der Planblätter 9 und 10, also rechtwinklig zu Haus Süd.
 *  Die Kamera steht zwischen Neubau und Nachbarn, was davor liegt, ist abgeschnitten. */
const { sued } = HAEUSER;
const lage = (u: number, v: number) => nachLage(sued, u, v);

export interface Ansicht {
  name: string;
  /** Standort und Blickpunkt der Schnittebene [Ost, Nord], fehlt bei Aufsicht und Luftbild. */
  schnitt?: { von: Punkt; nach: Punkt };
  /** Sichtbarer Ausschnitt in Metern [quer, hoch]. */
  feld?: Punkt;
}

export const ANSICHTEN = {
  luft: { name: 'Vogelperspektive' },
  aufsicht: { name: 'Aufsicht', feld: [BLATT[2] - BLATT[0], BLATT[3] - BLATT[1]] },
  sued: { name: 'Süden', schnitt: { von: lage(0, -7.2), nach: lage(0, 0) }, feld: [44, 22] },
  ost: { name: 'Osten', schnitt: { von: lage(21, 10), nach: lage(0, 10) }, feld: [48, 22] },
  west: { name: 'Westen', schnitt: { von: lage(-17, 10), nach: lage(0, 10) }, feld: [48, 22] },
} satisfies Record<string, Ansicht>;
export type AnsichtName = keyof typeof ANSICHTEN;

export const $ansicht = atom<AnsichtName>('luft');
export const $stichtag = atom<Stichtag>('juni');
