import { useEffect, useMemo } from 'react';
import { useStore } from '@nanostores/react';
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { $treffer } from '../../lib/auswahl';
import { HAEUSER, y } from '../../lib/geometrie';
import { GROESSE, zeichenbild, zeichenVon, type Zeichen } from '../../lib/statuszeichen';
import { wohnungenVon, zeichenorte } from '../../lib/wohnkoerper';

/** Statuszeichen der gefilterten Wohnungen eines Zeichens in Weltkoordinaten, immer zur Kamera gerichtet. */
function orte(art: Zeichen, treffer: ReadonlySet<string>) {
  const werte = Object.values(HAEUSER).flatMap((h) => {
    const [c, s] = [Math.cos(h.drehungY), Math.sin(h.drehungY)];
    return wohnungenVon(h).filter((w) => zeichenVon(w.status) === art && treffer.has(w.id)).flatMap((w) => zeichenorte(h, w))
      .flatMap(([x, hoch, z]) => [h.mitte[0] + x * c + z * s, y(h.eg) + hoch, -h.mitte[1] - x * s + z * c]);
  });
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(werte, 3));
}

function Gruppe({ art }: { art: Zeichen }) {
  const treffer = useStore($treffer);
  const form = useMemo(() => orte(art, treffer), [art, treffer]);
  const bild = useMemo(() => zeichenbild(art), [art]);
  useEffect(() => () => form.dispose(), [form]);
  useEffect(() => () => bild.dispose(), [bild]);
  return (
    <points geometry={form} renderOrder={2} userData={{ zeichen: art }}>
      <pointsMaterial map={bild} size={GROESSE[art]} sizeAttenuation={false} alphaTest={0.5} />
    </points>
  );
}

export default function StatusMarks() {
  return (Object.keys(GROESSE) as Zeichen[]).map((art) => <Gruppe key={art} art={art} />);
}
