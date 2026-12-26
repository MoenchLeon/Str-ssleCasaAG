import { useEffect, useMemo } from 'react';
import { DoubleSide, FrontSide, type BufferGeometry } from 'three';
import { farbe } from '../../lib/farben';

interface Props {
  form: BufferGeometry;
  token: string;
  /** Bezeichnung für die Messung, siehe lib/messen.ts. */
  teil?: string;
  beidseitig?: boolean;
}

/** Graues Volumen. Gibt seine Geometrie beim Entfernen wieder frei. */
export function Koerper({ form, token, teil, beidseitig = false }: Props) {
  const ton = useMemo(() => farbe(token), [token]);
  useEffect(() => () => form.dispose(), [form]);
  return (
    <mesh geometry={form} castShadow receiveShadow userData={teil ? { teil } : {}}>
      <meshLambertMaterial color={ton} side={beidseitig ? DoubleSide : FrontSide} />
    </mesh>
  );
}
