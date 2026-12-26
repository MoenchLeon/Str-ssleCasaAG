import { useMemo } from 'react';
import type { Ansicht } from '../../lib/ansichten';
import type { Punkt } from '../../lib/geometrie';
import { oberflaeche, wandstreifen } from '../../lib/gelaende';
import { ausDreiecken } from '../../lib/koerper';
import { Koerper } from './Koerper';

const HALB = 60;
const UNTER_BODEN = 15;

/** Schnittfläche des Geländes knapp vor der Kamera, damit man in den Fassadenansichten nicht unter das Terrain sieht. */
export default function Section({ schnitt }: { schnitt: NonNullable<Ansicht['schnitt']> }) {
  const form = useMemo(() => {
    const { von, nach } = schnitt;
    const l = Math.hypot(nach[0] - von[0], nach[1] - von[1]);
    const r: Punkt = [(nach[0] - von[0]) / l, (nach[1] - von[1]) / l];
    const bei = (t: number): Punkt => [von[0] + r[0] * 0.1 + r[1] * t, von[1] + r[1] * 0.1 - r[0] * t];
    const streifen: number[] = [];
    for (let t = -HALB; t < HALB; t += 0.25) {
      streifen.push(...wandstreifen(bei(t), bei(t + 0.25), (p) => oberflaeche(p) - UNTER_BODEN, oberflaeche));
    }
    return ausDreiecken(streifen);
  }, [schnitt]);
  return <Koerper form={form} token="modell-schnitt" teil="schnitt" beidseitig wirftSchatten={false} />;
}
