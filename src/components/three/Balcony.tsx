import { useMemo } from 'react';
import { balkonplatte } from '../../lib/gebaeude';
import type { Haus } from '../../lib/geometrie';
import { Koerper } from './Koerper';

/** Balkonplatte. Die Brüstung ist Teil der Lattung, siehe Slats.tsx. */
export default function Balcony({ haus, seite, geschoss }: { haus: Haus; seite: 1 | -1; geschoss: string }) {
  const form = useMemo(() => balkonplatte(haus, seite, geschoss), [haus, seite, geschoss]);
  return <Koerper form={form} stoff="hell" teil="balkonplatte" />;
}
