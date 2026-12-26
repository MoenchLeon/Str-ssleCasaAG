// Kamerabefehle der Knöpfe [C5] und die Rechnung dazu. Ohne three, damit die Startseite schlank bleibt.
import { atom } from 'nanostores';

export type Ort = [number, number, number];
export interface Blick { ziel: Ort; ort: Ort }

export const BEFEHLE = {
  links: 'Nach links drehen',
  rechts: 'Nach rechts drehen',
  naeher: 'Näher',
  weiter: 'Weiter weg',
  zurueck: 'Ansicht zurücksetzen',
} as const;
export type Befehl = keyof typeof BEFEHLE;

/** Die Nummer macht denselben Befehl zweimal hintereinander möglich. */
export const $befehl = atom<{ art: Befehl; nr: number } | null>(null);
export const befiehl = (art: Befehl) => $befehl.set({ art, nr: ($befehl.get()?.nr ?? 0) + 1 });

const SCHRITT = Math.PI / 6;
const ZOOM = 0.8;
export const ABSTAND = { nah: 15, fern: 160 };
export const DAUER = 700; // Millisekunden

const klemme = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** Kugelkoordinaten um das Ziel: Drehung um die Hochachse, Höhenwinkel, Abstand. */
function kugel({ ziel, ort }: Blick) {
  const [x, h, z] = ort.map((n, i) => n - ziel[i]!) as Ort;
  const r = Math.hypot(x, h, z);
  return { dreh: Math.atan2(x, z), hoch: Math.asin(h / r), r };
}

function ausKugel(ziel: Ort, { dreh, hoch, r }: ReturnType<typeof kugel>): Blick {
  const flach = r * Math.cos(hoch);
  return { ziel, ort: [ziel[0] + flach * Math.sin(dreh), ziel[1] + r * Math.sin(hoch), ziel[2] + flach * Math.cos(dreh)] };
}

export function nachBefehl(art: Befehl, jetzt: Blick, start: Blick): Blick {
  if (art === 'zurueck') return start;
  const k = kugel(jetzt);
  if (art === 'links') k.dreh -= SCHRITT;
  if (art === 'rechts') k.dreh += SCHRITT;
  if (art === 'naeher') k.r = klemme(k.r * ZOOM, ABSTAND.nah, ABSTAND.fern);
  if (art === 'weiter') k.r = klemme(k.r / ZOOM, ABSTAND.nah, ABSTAND.fern);
  return ausKugel(jetzt.ziel, k);
}

/** Zwischenstand einer Fahrt, t von 0 bis 1. Fährt im Bogen um das Haus statt hindurch. */
export function zwischenblick(von: Blick, nach: Blick, t: number): Blick {
  if (t >= 1) return nach;
  const s = t * t * (3 - 2 * t);
  const [a, b] = [kugel(von), kugel(nach)];
  const weg = ((b.dreh - a.dreh + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
  const mische = (p: number, q: number) => p + (q - p) * s;
  const ziel = von.ziel.map((n, i) => mische(n, nach.ziel[i]!)) as Ort;
  return ausKugel(ziel, { dreh: a.dreh + weg * s, hoch: mische(a.hoch, b.hoch), r: mische(a.r, b.r) });
}

export const wenigerBewegung = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
