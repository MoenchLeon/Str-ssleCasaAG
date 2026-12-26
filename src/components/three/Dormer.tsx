import { useMemo } from 'react';
import { lukarnenkoerper } from '../../lib/gebaeude';
import { Koerper } from './Koerper';

/** seite: 1 Eingangsseite, -1 Balkonseite. */
export default function Dormer({ u, seite }: { u: number; seite: 1 | -1 }) {
  const { kern, deckel } = useMemo(() => lukarnenkoerper(u, seite), [u, seite]);
  return (
    <group userData={{ teil: 'lukarne' }}>
      <Koerper form={kern} token="modell-wand" />
      <Koerper form={deckel} token="modell-dach" />
    </group>
  );
}
