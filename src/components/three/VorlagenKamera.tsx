import { useLayoutEffect, useRef } from 'react';
import { PerspectiveCamera } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import type { PerspectiveCamera as Kamera } from 'three';
import { kamera, type Vorlage } from '../../lib/vorlagen';

/** Kamera einer Bildvorlage: waagrecht, Bildausschnitt senkrecht verschoben. */
export default function VorlagenKamera({ vorlage }: { vorlage: Vorlage }) {
  const ref = useRef<Kamera>(null);
  const { size, invalidate } = useThree();
  const { position, drehung, fov, verschub } = kamera(vorlage);
  useLayoutEffect(() => {
    ref.current?.setViewOffset(size.width, size.height, 0, verschub * size.height, size.width, size.height);
    invalidate();
  }, [vorlage, size, verschub, invalidate]);
  return <PerspectiveCamera ref={ref} makeDefault position={position} rotation={[0, drehung, 0]} fov={fov} near={0.1} far={600} />;
}
