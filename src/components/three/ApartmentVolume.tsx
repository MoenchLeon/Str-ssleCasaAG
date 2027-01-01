import { useCallback, useEffect, useMemo, useState } from 'react';
import { useStore } from '@nanostores/react';
import { Html } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import type { BufferGeometry } from 'three';
import { $filterAktiv, $gewaehlt, $treffer, waehleImModell } from '../../lib/auswahl';
import { farbe } from '../../lib/farben';
import type { Haus } from '../../lib/geometrie';
import { vereint } from '../../lib/koerper';
import { wohnkoerper, wohnungenVon, zeichenorte } from '../../lib/wohnkoerper';
import { STATUS } from '../../lib/status';
import { flaecheText, lageText, type Wohnung } from '../../lib/wohnungen';

const KLICK = 5;
const zeiger = (art: string) => { document.body.style.cursor = art; };

const TON = {
  gewaehlt: { css: '#a07050', deckung: 0.55 },
  hover: { css: farbe('modell-auswahl'), deckung: 0.35 },
  treffer: { css: farbe('modell-auswahl'), deckung: 0.32 },
  blass: { css: farbe('modell-himmel'), deckung: 0.66 },
};
type Zustand = keyof typeof TON | 'ruhig';

function Toenung({ zustand, formen, ids }: { zustand: keyof typeof TON; formen: BufferGeometry[]; ids: string }) {
  const form = useMemo(() => vereint(formen.map((f) => f.clone())), [ids]);
  useEffect(() => () => form.dispose(), [form]);
  return (
    <mesh geometry={form} renderOrder={1} raycast={() => null} userData={{ toent: ids.split(' ') }}>
      <meshBasicMaterial color={TON[zustand].css} transparent opacity={TON[zustand].deckung} depthWrite={false} />
    </mesh>
  );
}

const labelStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.93)', backdropFilter: 'blur(8px)',
  padding: '6px 10px', borderRadius: '4px', boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
  fontSize: '12px', lineHeight: '1.4', whiteSpace: 'nowrap', pointerEvents: 'none',
  fontFamily: 'Inter, -apple-system, sans-serif', color: '#252724', letterSpacing: '0.01em',
  border: '1px solid rgba(0,0,0,0.06)',
};

const statusFarbe: Record<string, string> = {
  frei: '#5A7A52', reserviert: '#8B7520', verkauft: '#8A8A82', vermietet: '#8A8A82',
};

function Label({ w, punkt }: { w: Wohnung; punkt: [number, number, number] }) {
  return (
    <Html position={punkt} center style={labelStyle} zIndexRange={[10, 0]}>
      <div style={{ fontWeight: 600 }}>{w.zimmer} Zimmer · {flaecheText(w.flaeche)}</div>
      <div style={{ color: '#6E706B', fontSize: '11px' }}>{lageText(w)}</div>
      <div style={{ color: statusFarbe[w.status] ?? '#8A8A82', fontSize: '11px', fontWeight: 600 }}>{STATUS[w.status].text}</div>
    </Html>
  );
}

export default function ApartmentVolume({ haus }: { haus: Haus }) {
  const gewaehlt = useStore($gewaehlt);
  const treffer = useStore($treffer);
  const gefiltert = useStore($filterAktiv);
  const [hover, setHover] = useState<string | null>(null);

  const liste = useMemo(() => wohnungenVon(haus).map((w) => ({
    id: w.id, wohnung: w, form: wohnkoerper(haus, w), punkt: zeichenorte(haus, w)[0],
  })), [haus]);

  useEffect(() => () => { liste.forEach((w) => w.form.dispose()); zeiger(''); }, [liste]);

  const zustandVon = useCallback((id: string): Zustand => {
    if (id === gewaehlt) return 'gewaehlt';
    if (id === hover && id !== gewaehlt) return 'hover';
    if (!gefiltert) return 'ruhig';
    return treffer.has(id) ? 'treffer' : 'blass';
  }, [gewaehlt, hover, gefiltert, treffer]);

  const waehle = (id: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta <= KLICK) waehleImModell(id);
  };

  const labelEintrag = liste.find(({ id }) => id === gewaehlt) ?? liste.find(({ id }) => id === hover);

  return (
    <>
      {liste.map(({ id, form, punkt }) => (
        <mesh
          key={id} geometry={form} visible={false} userData={{ wohnung: id, zustand: zustandVon(id), punkt }}
          onClick={waehle(id)}
          onPointerOver={(e) => { e.stopPropagation(); setHover(id); zeiger('pointer'); }}
          onPointerOut={() => { setHover((h) => (h === id ? null : h)); zeiger(''); }}
        />
      ))}
      {(Object.keys(TON) as (keyof typeof TON)[]).map((zustand) => {
        const teil = liste.filter(({ id }) => zustandVon(id) === zustand);
        const ids = teil.map(({ id }) => id).join(' ');
        return ids && <Toenung key={zustand + ids} zustand={zustand} ids={ids} formen={teil.map((w) => w.form)} />;
      })}
      {labelEintrag && <Label w={labelEintrag.wohnung} punkt={labelEintrag.punkt} />}
    </>
  );
}
