// Statuszeichen im Modell, gleiche Formen wie die Marken der Liste: voll, halb, leerer Ring. Nie nur Farbe.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { farbe } from './farben';
import { STATUS, type Status } from './status';

export type Zeichen = 'frei' | 'reserviert' | 'vergeben';
export const zeichenVon = (s: Status): Zeichen => (STATUS[s].vergeben ? 'vergeben' : (s as Zeichen));
/** Grösse in CSS-Pixeln. Vergebene Wohnungen treten zurück. */
export const GROESSE: Record<Zeichen, number> = { frei: 24, reserviert: 24, vergeben: 16 };

export function zeichenbild(art: Zeichen): CanvasTexture {
  const n = 96;
  const m = n / 2;
  const bild = document.createElement('canvas');
  bild.width = bild.height = n;
  const c = bild.getContext('2d')!;
  const kreis = (r: number, von = 0, bis = 2 * Math.PI) => { c.beginPath(); c.arc(m, m, r, von, bis); };
  c.fillStyle = farbe('papier');
  kreis(m - 1);
  c.fill();
  c.strokeStyle = c.fillStyle = farbe(`status-${art}`);
  c.lineWidth = 10;
  kreis(m - 12);
  c.stroke();
  if (art === 'frei') { kreis(m - 12); c.fill(); }
  if (art === 'reserviert') { kreis(m - 12, Math.PI / 2, 1.5 * Math.PI); c.fill(); }
  const t = new CanvasTexture(bild);
  t.colorSpace = SRGBColorSpace;
  return t;
}
