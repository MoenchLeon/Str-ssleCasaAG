import { useEffect, useState, type RefObject } from 'react';
import { $filter, $gewaehlt } from '../../lib/auswahl';

/** Prüft, ob der Browser 3D zeichnen kann, ohne three zu laden [C1]. */
export function kannWebgl() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/** Meldet einmal, dass 3D geladen werden darf: Das Modell ist nahe am Sichtbereich und
 *  die Seite wurde gescrollt, gefiltert oder eine Wohnung gewählt [B8]. */
export function useModellstart(ref: RefObject<HTMLElement | null>) {
  const [nahe, setNahe] = useState(false);
  const [benutzt, setBenutzt] = useState(false);
  useEffect(() => {
    const beobachter = new IntersectionObserver(([e]) => setNahe(!!e?.isIntersecting), { rootMargin: '200px' });
    if (ref.current) beobachter.observe(ref.current);
    const los = () => setBenutzt(true);
    // Wer über einen Link direkt bei einer Wohnung landet, hat schon gewählt, bevor dieser Teil bereit ist.
    if ($gewaehlt.get() || window.scrollY > 0) los();
    window.addEventListener('scroll', los, { once: true, passive: true });
    const ab = [$filter.listen(los), $gewaehlt.listen(los)];
    return () => {
      beobachter.disconnect();
      window.removeEventListener('scroll', los);
      ab.forEach((f) => f());
    };
  }, [ref]);
  return nahe && benutzt;
}
