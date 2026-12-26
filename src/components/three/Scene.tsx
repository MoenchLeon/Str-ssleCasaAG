import { useStore } from '@nanostores/react';
import { Canvas } from '@react-three/fiber';
import { $ansicht, $stichtag } from '../../lib/ansichten';
import { farbe } from '../../lib/farben';
import { HAEUSER, plan } from '../../lib/geometrie';
import CameraRig from './CameraRig';
import Context from './Context';
import House from './House';
import Lights from './Lights';
import Probe from './Probe';
import Terrain from './Terrain';

const MIT_PROBE = import.meta.env.DEV || import.meta.env.MODE === 'test';

export default function Scene() {
  const ansicht = useStore($ansicht);
  const stichtag = useStore($stichtag);
  return (
    <Canvas frameloop="demand" shadows="percentage" flat dpr={[1, 2]}>
      <color attach="background" args={[farbe('modell-himmel')]} />
      <group userData={{ nullhoehe: plan.nullhoehe }}>
        <House haus={HAEUSER.sued} />
        <House haus={HAEUSER.nord} />
        <Terrain />
        <Context />
      </group>
      <Lights stichtag={stichtag} />
      <CameraRig name={ansicht} />
      {MIT_PROBE && <Probe />}
    </Canvas>
  );
}
