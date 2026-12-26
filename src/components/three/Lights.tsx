import { useMemo } from 'react';
import { Object3D } from 'three';
import { HAEUSER } from '../../lib/geometrie';
import { sonnenstand, type Stichtag } from '../../lib/sonne';

const ENTFERNUNG = 160;
const HALB = 105; // halbe Seite des Bereichs mit Schatten

export default function Lights({ stichtag }: { stichtag: Stichtag }) {
  const ziel = useMemo(() => {
    const o = new Object3D();
    const [ost, nord] = HAEUSER.nord.mitte;
    o.position.set(ost / 2, 0, -nord / 2);
    return o;
  }, []);
  const { richtung } = sonnenstand(stichtag);
  const ort = richtung.map((r, i) => ziel.position.getComponent(i) + r * ENTFERNUNG) as [number, number, number];
  return (
    <>
      <hemisphereLight intensity={1.25} />
      <primitive object={ziel} />
      <directionalLight
        position={ort} target={ziel} intensity={2} castShadow
        shadow-mapSize={[4096, 4096]} shadow-normalBias={0.06}
      >
        <orthographicCamera attach="shadow-camera" args={[-HALB, HALB, HALB, -HALB, 1, 2 * ENTFERNUNG]} />
      </directionalLight>
    </>
  );
}
