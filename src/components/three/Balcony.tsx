import { useMemo } from 'react';
import { balkonkoerper } from '../../lib/gebaeude';
import type { Haus } from '../../lib/geometrie';
import { Koerper } from './Koerper';

export default function Balcony({ haus, seite, geschoss }: { haus: Haus; seite: 1 | -1; geschoss: string }) {
  const { platte, bruestung } = useMemo(() => balkonkoerper(haus, seite, geschoss), [haus, seite, geschoss]);
  return (
    <>
      <Koerper form={platte} token="modell-wand" teil="balkonplatte" />
      <Koerper form={bruestung} token="modell-dach" teil="bruestung" />
    </>
  );
}
