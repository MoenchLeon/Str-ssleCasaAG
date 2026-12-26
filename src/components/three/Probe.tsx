import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type { Lage } from '../../lib/aufwand';

declare global {
  interface Window {
    __messen?: () => Record<string, number | string>;
    /** Aufwand für ein Bild samt Schatten [B2 bis B5]. */
    __aufwand?: () => Record<string, number>;
    /** Lage aller Öffnungen in Fassadenkoordinaten, für den Vergleich mit dem Plan [A7]. */
    __oeffnungen?: () => Lage[];
    /** Anzahl gezeichneter Bilder seit dem Start [B6]. */
    __bilder?: () => number;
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
      window.__aufwand = () => aufwand(gl, scene, camera);
      window.__oeffnungen = () => oeffnungslagen(scene);
      window.__messen = () => messe(scene);
    });
    return () => { aktiv = false; };
  }, [scene, gl, camera]);
  return null;
}
