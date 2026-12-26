import { useMemo } from 'react';
import { GESCHOSSE_MIT_BALKON, stuetzen, waende } from '../../lib/gebaeude';
import { y, type Haus } from '../../lib/geometrie';
import { Koerper } from './Koerper';
import Balcony from './Balcony';
import Dormer from './Dormer';
import Roof from './Roof';

/** Ein Haustyp für beide Häuser. Lage, Höhe und Abweichungen kommen als Parameter [D3]. */
export default function House({ haus }: { haus: Haus }) {
  const [ost, nord] = haus.mitte;
  const koerper = useMemo(() => ({ wand: waende(), stuetzen: stuetzen() }), []);
  return (
    <group position={[ost, y(haus.eg), -nord]} rotation-y={haus.drehungY} userData={{ haus: haus.name }}>
      <Koerper form={koerper.wand} token="modell-wand" teil="wand" />
      <Koerper form={koerper.stuetzen} token="modell-wand" teil="stuetzen" />
      <Roof />
      {haus.lukarnen.balkonseite.map((u) => <Dormer key={`b${u}`} u={u} seite={-1} />)}
      {haus.lukarnen.eingangsseite.map((u) => <Dormer key={`e${u}`} u={u} seite={1} />)}
      {GESCHOSSE_MIT_BALKON.flatMap((g) =>
        ([1, -1] as const).map((s) => <Balcony key={`${g}${s}`} haus={haus} seite={s} geschoss={g} />))}
    </group>
  );
}
