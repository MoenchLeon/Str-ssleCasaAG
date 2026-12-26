import { useLayoutEffect, useRef } from 'react';
import { BoxGeometry, type BufferGeometry, type InstancedMesh, type Matrix4 } from 'three';
import { holeStoffe, type Stoff } from './stoffe';

const WUERFEL = new BoxGeometry();

interface Props {
  lagen: readonly Matrix4[];
  stoff: Stoff;
  /** Bezeichnung für die Messung, jede Instanz zählt einzeln. */
  teil: string;
  form?: BufferGeometry;
  wirftSchatten?: boolean;
}

/** Wiederholte Bauteile in einem einzigen Zeichenaufruf [B5]. */
export default function Instanzen({ lagen, stoff, teil, form = WUERFEL, wirftSchatten = false }: Props) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const netz = ref.current;
    if (!netz) return;
    lagen.forEach((m, i) => netz.setMatrixAt(i, m));
    netz.instanceMatrix.needsUpdate = true;
    netz.computeBoundingSphere();
  }, [lagen]);
  if (!lagen.length) return null;
  return (
    <instancedMesh
      ref={ref} args={[form, holeStoffe()[stoff], lagen.length]} dispose={null}
      castShadow={wirftSchatten} receiveShadow userData={{ teil }}
    />
  );
}
