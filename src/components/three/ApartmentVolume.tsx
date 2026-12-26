import { useEffect, useMemo } from 'react';
import { useStore } from '@nanostores/react';
import type { ThreeEvent } from '@react-three/fiber';
import { $gewaehlt } from '../../lib/auswahl';
import { farbe } from '../../lib/farben';
import type { Haus } from '../../lib/geometrie';
import { wohnkoerper, wohnungenVon } from '../../lib/wohnkoerper';

const KLICK = 5; // Pixel. Wer weiter zieht, dreht das Modell und wählt nichts.
const zeiger = (art: string) => { document.body.style.cursor = art; };

/** Eine unsichtbare Klickfläche pro Wohnung. Sichtbar wird nur die gewählte. */
export default function ApartmentVolume({ haus }: { haus: Haus }) {
  const gewaehlt = useStore($gewaehlt);
  const liste = useMemo(() => wohnungenVon(haus).map((w) => ({ id: w.id, form: wohnkoerper(haus, w) })), [haus]);
  useEffect(() => () => { liste.forEach((w) => w.form.dispose()); zeiger(''); }, [liste]);
  const waehle = (id: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta <= KLICK) $gewaehlt.set(id);
  };
  return liste.map(({ id, form }) => (
    <mesh
      key={id} geometry={form} visible={id === gewaehlt} renderOrder={1} userData={{ wohnung: id }}
      onClick={waehle(id)} onPointerOver={() => zeiger('pointer')} onPointerOut={() => zeiger('')}
    >
      <meshBasicMaterial color={farbe('modell-auswahl')} transparent opacity={0.4} depthWrite={false} />
    </mesh>
  ));
}
