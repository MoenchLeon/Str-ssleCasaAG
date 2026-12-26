import { useMemo } from 'react';
import { hofmoebel } from '../../lib/hof';
import { Koerper } from './Koerper';

/** Bänke und Tisch im Hof, Planseite 5. */
export default function Furniture() {
  const form = useMemo(hofmoebel, []);
  return <Koerper form={form} token="modell-holz" teil="hofmoebel" />;
}
