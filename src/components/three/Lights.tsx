import { useEffect, useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { BackSide, Mesh, MeshBasicMaterial, Object3D, PMREMGenerator, Scene, SphereGeometry, Color, Float32BufferAttribute } from 'three';
import { farbe } from '../../lib/farben';
import { HAEUSER } from '../../lib/geometrie';
import { holeStoffe } from './stoffe';
import { sonnenstand, type Stichtag } from '../../lib/sonne';

const ENTFERNUNG = 160;
const HALB = 62; // halbe Seite des Bereichs mit Schatten
const KARTE = 2048; // Obergrenze nach [B4]

/** Einfacher Himmel mit hellem Horizont für Spiegelungen in Glas und Photovoltaik. */
function himmel() {
  const kugel = new SphereGeometry(10, 16, 12);
  const [oben, horizont, unten] = [new Color(farbe('modell-glas')), new Color(farbe('modell-himmel')), new Color(farbe('modell-rasen'))];
  const p = kugel.getAttribute('position');
  const farben = Array.from({ length: p.count }, (_, i) => {
    const h = p.getY(i) / 10;
    return (h < -0.01 ? unten.clone() : horizont.clone().lerp(oben, Math.min(1, h * 1.4))).toArray();
  }).flat();
  kugel.setAttribute('color', new Float32BufferAttribute(farben, 3));
  const s = new Scene();
  s.add(new Mesh(kugel, new MeshBasicMaterial({ vertexColors: true, side: BackSide })));
  return s;
}

/** Sonne, Umgebungslicht und Schatten. Die Schattenkarte wird nur bei neuem Sonnenstand
 *  oder geänderter Szene (Bepflanzung ein oder aus) neu gerechnet, nicht beim Drehen. */
export default function Lights({ stichtag, bepflanzt }: { stichtag: Stichtag; bepflanzt: boolean }) {
  const { gl, invalidate } = useThree();
  const ziel = useMemo(() => {
    const o = new Object3D();
    const [ost, nord] = HAEUSER.nord.mitte;
    o.position.set(ost / 2, 0, -nord / 2);
    return o;
  }, []);

  useEffect(() => {
    const erzeuger = new PMREMGenerator(gl);
    const karte = erzeuger.fromScene(himmel());
    const { glas, pv } = holeStoffe();
    glas.envMap = pv.envMap = karte.texture;
    glas.needsUpdate = pv.needsUpdate = true;
    erzeuger.dispose();
    invalidate();
    return () => { glas.envMap = pv.envMap = null; karte.dispose(); };
  }, [gl, invalidate]);

  useLayoutEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [gl, stichtag, bepflanzt, invalidate]);

  const { richtung } = sonnenstand(stichtag);
  const ort = richtung.map((r, i) => ziel.position.getComponent(i) + r * ENTFERNUNG) as [number, number, number];
  return (
    <>
      <hemisphereLight intensity={1.6} groundColor={farbe('modell-platz')} />
      <primitive object={ziel} />
      <directionalLight
        position={ort} target={ziel} intensity={1.7} castShadow
        shadow-mapSize={[KARTE, KARTE]} shadow-normalBias={0.05} shadow-radius={2}
      >
        <orthographicCamera attach="shadow-camera" args={[-HALB, HALB, HALB, -HALB, 1, 2 * ENTFERNUNG]} />
      </directionalLight>
    </>
  );
}
