import { useMemo } from 'react';
import { satteldach } from '../../lib/gebaeude';
import { Koerper } from './Koerper';

export default function Roof() {
  const form = useMemo(satteldach, []);
  return <Koerper form={form} token="modell-dach" teil="dach" />;
}
