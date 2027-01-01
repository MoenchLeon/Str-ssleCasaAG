// Zustand der Seite /modell und feste Kamerastandorte.
import { atom } from 'nanostores';
import { BLATT, HAEUSER, nachLage, type HausName, type Punkt } from './geometrie';
import type { Stichtag } from './sonne';

export interface Ansicht {
  name: string;
  /** Standort und Blickpunkt der Schnittebene [Ost, Nord], fehlt bei Aufsicht und Luftbild. */
  schnitt?: { von: Punkt; nach: Punkt };
  /** Boden EG des gezeigten Hauses über Meer. */
  eg?: number;
  /** Sichtbarer Ausschnitt in Metern [quer, hoch]. */
  feld?: Punkt;
}

const [ostNord = 0, nordNord = 0] = HAEUSER.nord.mitte;
/** Schrägblick von Südosten auf die Mitte zwischen beiden Häusern, in Szenenkoordinaten. Das Standbild nutzt denselben Blick [B8]. */
export const LUFTBILD = {
  ziel: [ostNord / 2, 2, -nordNord / 2] as [number, number, number],
  ort: [ostNord / 2 + 24, 28, -nordNord / 2 + 44] as [number, number, number],
  fov: 36,
};

/** Bildmitte der Fassadenansichten über dem Boden EG. */
export const AUGENMITTE = 5.5;
const FELD: Record<'laengs' | 'giebel', Punkt> = { laengs: [32, 18], giebel: [18, 18] };
// Kamera knapp vor dem äussersten Bauteil. Was davor liegt, ist abgeschnitten.
const VOR = { balkon: -7.1, eingang: 8.2, giebel: 14.8 };

/** Rechtwinklig zum gedrehten Haus, so wie die Planblätter 9 und 10 [A7]. */
function fassade(haus: HausName, seite: string, name: string, u: number, v: number): Ansicht {
  const h = HAEUSER[haus];
  return { name: `Haus ${name}, ${seite}`, schnitt: { von: nachLage(h, u, v), nach: nachLage(h, 0, 0) }, eg: h.eg, feld: FELD[u ? 'giebel' : 'laengs'] };
}

export const ANSICHTEN = {
  luft: { name: 'Vogelperspektive' },
  aufsicht: { name: 'Aufsicht', feld: [BLATT[2] - BLATT[0], BLATT[3] - BLATT[1]] },
  'sued-sued': fassade('sued', 'Süden', 'Süd', 0, VOR.balkon),
  'sued-nord': fassade('sued', 'Norden', 'Süd', 0, VOR.eingang),
  'sued-ost': fassade('sued', 'Osten', 'Süd', VOR.giebel, 0),
  'sued-west': fassade('sued', 'Westen', 'Süd', -VOR.giebel, 0),
  'nord-sued': fassade('nord', 'Süden', 'Nord', 0, VOR.eingang),
  'nord-nord': fassade('nord', 'Norden', 'Nord', 0, VOR.balkon),
  'nord-ost': fassade('nord', 'Osten', 'Nord', -VOR.giebel, 0),
  'nord-west': fassade('nord', 'Westen', 'Nord', VOR.giebel, 0),
} satisfies Record<string, Ansicht>;
export type AnsichtName = keyof typeof ANSICHTEN;

export const $ansicht = atom<AnsichtName>('luft');
export const $stichtag = atom<Stichtag>('juni');
export const $statusSichtbar = atom(true);
