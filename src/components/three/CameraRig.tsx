import { useEffect } from 'react';
import { OrbitControls, OrthographicCamera, PerspectiveCamera } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { ANSICHTEN, AUGENMITTE, type Ansicht, type AnsichtName } from '../../lib/ansichten';
import { BLATT, HAEUSER, y } from '../../lib/geometrie';
import Section from './Section';

const [MITTE_X, MITTE_Z] = [(BLATT[0] + BLATT[2]) / 2, -(BLATT[1] + BLATT[3]) / 2];

export default function CameraRig({ name }: { name: AnsichtName }) {
  const { invalidate, size } = useThree();
  const { schnitt, feld, eg = 0 }: Ansicht = ANSICHTEN[name];
  useEffect(() => invalidate(), [name, size, invalidate]);

  if (!feld) {
    const [ost, nord] = HAEUSER.nord.mitte;
    const [zx, zz] = [ost / 2, -nord / 2]; // zwischen beiden Häusern
    return (
      <>
        <PerspectiveCamera makeDefault position={[zx + 34, 40, zz + 62]} fov={38} near={1} far={600} />
        <OrbitControls target={[zx, 3, zz]} maxPolarAngle={1.5} minDistance={15} maxDistance={260} enableDamping={false} />
      </>
    );
  }
  const zoom = Math.min(size.width / feld[0], size.height / feld[1]);
  if (!schnitt) {
    return <OrthographicCamera key={name} makeDefault position={[MITTE_X, 100, MITTE_Z]} rotation={[-Math.PI / 2, 0, 0]} zoom={zoom} near={1} far={200} />;
  }
  const { von, nach } = schnitt;
  const drehung = Math.atan2(von[0] - nach[0], nach[1] - von[1]);
  return (
    <>
      <OrthographicCamera key={name} makeDefault position={[von[0], y(eg) + AUGENMITTE, -von[1]]} rotation={[0, drehung, 0]} zoom={zoom} near={0} far={200} />
      <Section key={name} schnitt={schnitt} />
    </>
  );
}
