import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';

declare global {
  interface Window {
    __messen?: () => Record<string, number | string>;
    /** Anzahl gezeichneter Bilder seit dem Start [B6]. */
    __bilder?: () => number;
  }
}

/** Messzugang für die Abnahme. Fehlt im normalen Build, siehe Scene.tsx. */
export default function Probe() {
  const { scene, gl } = useThree();
  useEffect(() => {
    let aktiv = true;
    void import('../../lib/messen').then(({ messe }) => {
      if (!aktiv) return;
      window.__bilder = () => gl.info.render.frame;
      window.__messen = () => messe(scene);
    });
    return () => { aktiv = false; };
  }, [scene, gl]);
  return null;
}
