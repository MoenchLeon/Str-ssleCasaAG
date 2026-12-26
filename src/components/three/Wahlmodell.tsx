import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import Scene from './Scene';
import WahlKamera from './WahlKamera';

interface Meldungen {
  /** Das erste Bild steht, das Standbild darf weg. */
  onBereit: () => void;
  /** Der Browser hat dem Modell die Grafik entzogen [C2]. */
  onVerloren: () => void;
}

function Waechter({ onBereit, onVerloren }: Meldungen) {
  const flaeche = useThree((s) => s.gl.domElement);
  const bilder = useRef(0);
  useEffect(() => {
    flaeche.addEventListener('webglcontextlost', onVerloren);
    return () => flaeche.removeEventListener('webglcontextlost', onVerloren);
  }, [flaeche, onVerloren]);
  useFrame(({ invalidate }) => {
    bilder.current += 1;
    if (bilder.current === 1) invalidate();
    if (bilder.current === 2) onBereit();
  });
  return null;
}

/** Modell der Wohnungswahl. Wird erst bei Bedarf geladen, siehe Modellbereich.tsx [B8]. */
export default function Wahlmodell({ bedienbar, zoom, ...meldungen }: Meldungen & { bedienbar: boolean; zoom: boolean }) {
  return <Scene kamera={<><WahlKamera bedienbar={bedienbar} zoom={zoom} /><Waechter {...meldungen} /></>} />;
}
