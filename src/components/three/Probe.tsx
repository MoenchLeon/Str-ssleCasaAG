import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type { Lage } from '../../lib/aufwand';
import { $vorlage, kamerablatt, type Vorlage } from '../../lib/vorlagen';
import { pruefblick, type Pruefblick } from '../../lib/pruefblick';
import { JAHR, sonnenstand } from '../../lib/sonne';

declare global {
  interface Window {
    __messen?: () => Record<string, number | string>;
    /** Aufwand für ein Bild samt Schatten [B2 bis B5]. */
    __aufwand?: () => Record<string, number>;
    /** Lage aller Öffnungen in Fassadenkoordinaten, für den Vergleich mit dem Plan [A7]. */
    __oeffnungen?: () => Lage[];
    /** Anzahl gezeichneter Bilder seit dem Start [B6]. */
    __bilder?: () => number;
    /** Anzahl Geometrien und Texturen laut Three.js-Speicherzähler [B15]. */
    __speicher?: () => { geometrien: number; texturen: number };
    /** Darstellung jeder Wohnung im Modell und Ort der Kamera [C5, C8, C9]. */
    __pruefblick?: () => Pruefblick;
    /** Kamera einer Bildvorlage einstellen, siehe scripts/vorlagen.mjs. */
    __vorlage?: (v: Vorlage | null) => void;
    __kamerablatt?: (v: Vorlage) => object;
  }
}

/** Messzugang für die Abnahme. Fehlt im normalen Build, siehe Scene.tsx. */
export default function Probe() {
  const { scene, gl, camera } = useThree();
  useEffect(() => {
    let aktiv = true;
    void Promise.all([import('../../lib/messen'), import('../../lib/aufwand')]).then(([{ messe }, { aufwand, oeffnungslagen }]) => {
      if (!aktiv) return;
      window.__bilder = () => gl.info.render.frame;
      window.__speicher = () => ({ geometrien: gl.info.memory.geometries, texturen: gl.info.memory.textures });
      window.__vorlage = (v) => $vorlage.set(v);
      window.__kamerablatt = (v) => {
        const { azimut, hoehenwinkel } = sonnenstand(v.zeit);
        return { ...kamerablatt(v), sonne: { ...v.zeit, jahr: JAHR, azimut: Math.round(azimut), hoehenwinkel: Math.round(hoehenwinkel) } };
      };
      window.__pruefblick = () => pruefblick(scene, camera, gl.domElement);
      window.__aufwand = () => aufwand(gl, scene, camera);
      window.__oeffnungen = () => oeffnungslagen(scene);
      window.__messen = () => messe(scene);
    });
    return () => { aktiv = false; };
  }, [scene, gl, camera]);
  return null;
}
