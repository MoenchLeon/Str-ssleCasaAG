import { useEffect, useMemo } from 'react';
import { useStore } from '@nanostores/react';
import type { ThreeEvent } from '@react-three/fiber';
import type { BufferGeometry } from 'three';
import { $filterAktiv, $gewaehlt, $treffer, waehleImModell } from '../../lib/auswahl';
import { farbe } from '../../lib/farben';
import type { Haus } from '../../lib/geometrie';
import { vereint } from '../../lib/koerper';
import { wohnkoerper, wohnungenVon, zeichenorte } from '../../lib/wohnkoerper';

const KLICK = 5; // Pixel. Wer weiter zieht, dreht das Modell und wählt nichts.
const zeiger = (art: string) => { document.body.style.cursor = art; };

/** Tönung je Zustand. Ohne Filter und Wahl bleibt die Fassade unverändert. */
const TON = {
  gewaehlt: { token: 'modell-auswahl', deckung: 0.55 },
  treffer: { token: 'modell-auswahl', deckung: 0.32 },
  blass: { token: 'modell-himmel', deckung: 0.66 },
} as const;
type Zustand = keyof typeof TON | 'ruhig';

/** Alle Wohnungen eines Zustands in einem einzigen Zeichenaufruf [B3]. */
function Toenung({ zustand, formen, ids }: { zustand: keyof typeof TON; formen: BufferGeometry[]; ids: string }) {
  const form = useMemo(() => vereint(formen.map((f) => f.clone())), [ids]); // ids nennt genau diese Formen
  useEffect(() => () => form.dispose(), [form]);
  return (
    <mesh geometry={form} renderOrder={1} raycast={() => null} userData={{ toent: ids.split(' ') }}>
      <meshBasicMaterial color={farbe(TON[zustand].token)} transparent opacity={TON[zustand].deckung} depthWrite={false} />
    </mesh>
  );
}

/** Eine unsichtbare Klickfläche pro Wohnung und darüber die Tönung. Zeigt Wahl und Filter der Liste [C9]. */
export default function ApartmentVolume({ haus }: { haus: Haus }) {
  const gewaehlt = useStore($gewaehlt);
  const treffer = useStore($treffer);
  const gefiltert = useStore($filterAktiv);
  const liste = useMemo(() => wohnungenVon(haus).map((w) => ({ id: w.id, form: wohnkoerper(haus, w), punkt: zeichenorte(haus, w)[0] })), [haus]);
  useEffect(() => () => { liste.forEach((w) => w.form.dispose()); zeiger(''); }, [liste]);
  const zustandVon = (id: string): Zustand => {
    if (id === gewaehlt) return 'gewaehlt';
    if (!gefiltert) return 'ruhig';
    return treffer.has(id) ? 'treffer' : 'blass';
  };
  const waehle = (id: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta <= KLICK) waehleImModell(id);
  };
  return (
    <>
      {liste.map(({ id, form, punkt }) => (
        <mesh
          key={id} geometry={form} visible={false} userData={{ wohnung: id, zustand: zustandVon(id), punkt }}
          onClick={waehle(id)} onPointerOver={() => zeiger('pointer')} onPointerOut={() => zeiger('')}
        />
      ))}
      {(Object.keys(TON) as (keyof typeof TON)[]).map((zustand) => {
        const teil = liste.filter(({ id }) => zustandVon(id) === zustand);
        const ids = teil.map(({ id }) => id).join(' ');
        return ids && <Toenung key={zustand + ids} zustand={zustand} ids={ids} formen={teil.map((w) => w.form)} />;
      })}
    </>
  );
}
