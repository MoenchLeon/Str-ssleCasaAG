// Kleine, gerechnete Normal Maps für Fugen und Putz [B4]. Keine Bilddateien, keine zusätzliche Geometrie.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { typ } from './geometrie';

/** Wandelt ein kachelbares Höhenfeld in eine Normal Map um. */
function normalen(b: number, h: number, hoehe: (x: number, y: number) => number, staerke: number) {
  const daten = new Uint8Array(b * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < b; x++) {
      const dx = (hoehe((x + b - 1) % b, y) - hoehe((x + 1) % b, y)) * staerke;
      const dy = (hoehe(x, (y + h - 1) % h) - hoehe(x, (y + 1) % h)) * staerke;
      const l = Math.hypot(dx, dy, 1);
      [dx / l, dy / l, 1 / l].forEach((n, k) => { daten[(y * b + x) * 4 + k] = Math.round((n * 0.5 + 0.5) * 255); });
      daten[(y * b + x) * 4 + 3] = 255;
    }
  }
  const t = new DataTexture(daten, b, h);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/** Senkrechte Fugen der Dachbahnen im Abstand nach Plan. Die Textur läuft in Richtung First gleich weiter. */
export function dachfugen() {
  const [b, h, falz] = [4, 64, 4];
  const t = normalen(b, h, (_, y) => (y < falz ? 1 : 0), 1.2);
  t.repeat.set(1, 1 / typ.oeffnungen.dachbahn_abstand.wert);
  return t;
}

/** Feines Korn des Verputzes, eine Kachel pro Meter. */
export function putzkorn() {
  const n = 128;
  let saat = 7;
  const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
  const werte = Float32Array.from({ length: n * n }, zufall);
  return normalen(n, n, (x, y) => werte[y * n + x]!, 0.25);
}
