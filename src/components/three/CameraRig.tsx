import { useEffect } from 'react';
import { OrbitControls, OrthographicCamera, PerspectiveCamera } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { ANSICHTEN, type Ansicht, type AnsichtName } from '../../lib/ansichten';
import { BLATT } from '../../lib/geometrie';
import Section from './Section';

const [MITTE_X, MITTE_Z] = [(BLATT[0] + BLATT[2]) / 2, -(BLATT[1] + BLATT[3]) / 2];
const AUGENMITTE = 5; // Bildmitte der Fassadenansichten über dem Boden EG Süd

export default function CameraRig({ name }: { name: AnsichtName }) {
  const { invalidate, size } = useThree();
  const { schnitt, feld }: Ansicht = ANSICHTEN[name];
  useEffect(() => invalidate(), [name, size, invalidate]);

  if (!feld) {
    return (
      <>
        <PerspectiveCamera makeDefault position={[MITTE_X + 45, 135, MITTE_Z + 140]} fov={38} near={1} far={600} />
        <OrbitControls target={[MITTE_X, 0, MITTE_Z + 14]} maxPolarAngle={1.5} minDistance={15} maxDistance={260} enableDamping={false} />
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
      <OrthographicCamera key={name} makeDefault position={[von[0], AUGENMITTE, -von[1]]} rotation={[0, drehung, 0]} zoom={zoom} near={0} far={200} />
      <Section schnitt={schnitt} />
    </>
  );
}
