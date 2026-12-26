import { useMemo } from 'react';
import { GESCHOSSE_MIT_BALKON } from '../../lib/gebaeude';
import { y, type Haus } from '../../lib/geometrie';
import { giebelfuss } from '../../lib/huelle';
import { hausteile } from '../../lib/hausteile';
import ApartmentVolume from './ApartmentVolume';
import Balcony from './Balcony';
import Dormer from './Dormer';
import { Koerper } from './Koerper';
import Openings from './Openings';
import Roof from './Roof';
import Slats from './Slats';

/** Ein Haustyp für beide Häuser. Lage, Höhe und Abweichungen kommen als Parameter [D3]. */
export default function House({ haus }: { haus: Haus }) {
  const [ost, nord] = haus.mitte;
  const t = useMemo(() => hausteile(haus), [haus]);
  const fuss = useMemo(() => (haus.gelaender ? giebelfuss(haus) : null), [haus]);
  return (
    <group position={[ost, y(haus.eg), -nord]} rotation-y={haus.drehungY} userData={{ haus: haus.name }}>
      <Koerper form={t.wand} stoff={haus.name} teil="wand" />
      <Koerper form={t.hell} stoff="hell" teil="nischen" />
      {fuss && <Koerper form={fuss} stoff={haus.name} teil="giebelfuss" />}
      <Roof form={t.dach} spengler={t.spengler} pv={t.pv} />
      <Dormer form={t.lukarne} lagen={t.lukarnen} />
      {GESCHOSSE_MIT_BALKON.flatMap((g) =>
        ([1, -1] as const).map((s) => <Balcony key={`${g}${s}`} haus={haus} seite={s} geschoss={g} />))}
      <Slats lagen={t.holz} />
      <Openings rahmen={t.rahmen} blech={t.blech} glas={t.glas} />
      <ApartmentVolume haus={haus} />
    </group>
  );
}
