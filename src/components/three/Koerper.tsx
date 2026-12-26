import { useEffect, useMemo } from 'react';
import { DoubleSide, FrontSide, type BufferGeometry } from 'three';
import { farbe } from '../../lib/farben';
import { holeStoffe, type Stoff } from './stoffe';

interface Props {
  form: BufferGeometry;
  /** Einfache Farbe aus tokens.css oder gemeinsames Material. */
  token?: string;
  stoff?: Stoff;
  /** Bezeichnung für die Messung, siehe lib/messen.ts. */
  teil?: string;
  beidseitig?: boolean;
  wirftSchatten?: boolean;
}

/** Einzelner Körper. Gibt seine Geometrie beim Entfernen wieder frei. */
export function Koerper({ form, token, stoff, teil, beidseitig = false, wirftSchatten = true }: Props) {
  const ton = useMemo(() => (token ? farbe(token) : undefined), [token]);
  useEffect(() => () => form.dispose(), [form]);
  return (
    <mesh geometry={form} castShadow={wirftSchatten} receiveShadow userData={teil ? { teil } : {}}>
      {stoff
        ? <primitive object={holeStoffe()[stoff]} attach="material" dispose={null} />
        : <meshLambertMaterial color={ton} side={beidseitig ? DoubleSide : FrontSide} />}
    </mesh>
  );
}
