import { useCallback, useEffect, useRef, type ComponentRef } from 'react';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import type { PerspectiveCamera as Kamera } from 'three';
import { LUFTBILD } from '../../lib/ansichten';
import { $gewaehlt, $quelle } from '../../lib/auswahl';
import { $befehl, ABSTAND, DAUER, nachBefehl, wenigerBewegung, zwischenblick, type Blick, type Ort } from '../../lib/kamerafahrt';
import { wohnungsblick } from '../../lib/wohnkoerper';
import { wohnungen } from '../../lib/wohnungen';

interface Props {
  /** Ziehen dreht das Modell. Auf dem Handy erst nach dem Antippen [C3]. */
  bedienbar: boolean;
  /** Zoomen mit zwei Fingern. Das Mausrad scrollt immer die Seite. */
  zoom: boolean;
}

/** Kamera der Wohnungswahl: Ziehen, Knöpfe [C5] und Fahrt zur gewählten Wohnung. */
export default function WahlKamera({ bedienbar, zoom }: Props) {
  const kamera = useRef<Kamera>(null);
  const steuerung = useRef<ComponentRef<typeof OrbitControls>>(null);
  const fahrt = useRef<{ von: Blick; nach: Blick; beginn: number } | null>(null);
  const invalidate = useThree((s) => s.invalidate);

  const jetzt = useCallback((): Blick => ({
    ziel: steuerung.current!.target.toArray() as Ort,
    ort: kamera.current!.position.toArray() as Ort,
  }), []);

  const setze = useCallback(({ ziel, ort }: Blick) => {
    kamera.current!.position.set(...ort);
    steuerung.current!.target.set(...ziel);
    kamera.current!.lookAt(...ziel);
    steuerung.current!.update();
  }, []);

  /** Bei reduzierter Bewegung springt der Blick ohne Fahrt [C8]. */
  const gehe = useCallback((nach: Blick) => {
    if (wenigerBewegung()) {
      fahrt.current = null;
      setze(nach);
    } else {
      fahrt.current = { von: jetzt(), nach, beginn: performance.now() };
    }
    invalidate();
  }, [invalidate, jetzt, setze]);

  useEffect(() => $befehl.listen((b) => {
    if (b) gehe(nachBefehl(b.art, fahrt.current?.nach ?? jetzt(), LUFTBILD));
  }), [gehe, jetzt]);

  useEffect(() => $gewaehlt.subscribe((id) => {
    if (!id) { gehe({ ziel: LUFTBILD.ziel, ort: LUFTBILD.ort }); return; }
    const w = wohnungen.find((x) => x.id === id);
    if (w && $quelle.get() === 'seite') gehe(wohnungsblick(w));
  }), [gehe]);

  useFrame(() => {
    const f = fahrt.current;
    if (!f) return;
    const t = (performance.now() - f.beginn) / DAUER;
    setze(zwischenblick(f.von, f.nach, t));
    if (t >= 1) fahrt.current = null;
    else invalidate();
  });

  return (
    <>
      <PerspectiveCamera ref={kamera} makeDefault position={LUFTBILD.ort} fov={LUFTBILD.fov} near={1} far={600} />
      <OrbitControls
        ref={steuerung} target={LUFTBILD.ziel} enabled={bedienbar} enableZoom={zoom} enablePan={false} enableDamping={false}
        maxPolarAngle={1.5} minDistance={ABSTAND.nah} maxDistance={ABSTAND.fern} onStart={() => { fahrt.current = null; }}
      />
    </>
  );
}
