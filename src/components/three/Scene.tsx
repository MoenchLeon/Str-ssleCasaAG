import type { ReactNode } from 'react';
import { useStore } from '@nanostores/react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei';
import { $ansicht, $statusSichtbar, $stichtag, ANSICHTEN, type Ansicht } from '../../lib/ansichten';
import { farbe } from '../../lib/farben';
import { HAEUSER, plan } from '../../lib/geometrie';
import { STICHTAGE } from '../../lib/sonne';
import { $vorlage } from '../../lib/vorlagen';
import CameraRig from './CameraRig';
import Context from './Context';
import Furniture from './Furniture';
import House from './House';
import Lights from './Lights';
import FpsAnzeige from './FpsAnzeige';
import Probe from './Probe';
import StatusMarks from './StatusMarks';
import Terrain from './Terrain';
import Trees from './Trees';
import VorlagenKamera from './VorlagenKamera';

const MIT_PROBE = import.meta.env.DEV || import.meta.env.MODE === 'test';

/** Ohne eigene Kamera gilt die Ansicht der Prüfseite /modell. */
export default function Scene({ kamera, fps }: { kamera?: ReactNode; fps?: boolean }) {
  const ansicht = useStore($ansicht);
  const stichtag = useStore($stichtag);
  const status = useStore($statusSichtbar);
  const vorlage = useStore($vorlage);
  const { schnitt }: Ansicht = ANSICHTEN[ansicht];
  const bepflanzt = !schnitt || !!vorlage; // Fassadenansichten zeigen den Bau ohne Bäume davor, wie im Plan
  return (
    <Canvas frameloop="demand" shadows="percentage" flat dpr={[1, 2]}>
      <color attach="background" args={[farbe('modell-himmel')]} />
      <group userData={{ nullhoehe: plan.nullhoehe }}>
        <House haus={HAEUSER.sued} />
        <House haus={HAEUSER.nord} />
        <Terrain />
        <Context />
        {bepflanzt && <Trees />}
        {bepflanzt && <Furniture />}
        {status && !vorlage && <StatusMarks />}
      </group>
      <Lights zeit={vorlage?.zeit ?? STICHTAGE[stichtag]} bepflanzt={bepflanzt} />
      {vorlage ? <VorlagenKamera vorlage={vorlage} /> : (kamera ?? <CameraRig name={ansicht} />)}
      <AdaptiveDpr pixelated />
      {fps && <FpsAnzeige />}
      {MIT_PROBE && <Probe />}
    </Canvas>
  );
}
