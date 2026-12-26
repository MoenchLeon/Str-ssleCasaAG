// Messwerte für Budget und Planvergleich. Nur in Entwicklung und Testbuild geladen, siehe Probe.tsx.
import { InstancedMesh, Mesh, Texture, Vector3, type Camera, type Object3D, type Scene, type WebGLRenderer } from 'three';
import { exemplare, himmelsrichtung } from './messen';

const ARTEN = ['fenster', 'balkontuer', 'nebentuer', 'loggiatuer', 'hauseingang', 'lukarnenfenster', 'dachfenster', 'pv'];

/** Zeichnet ein Bild mit neu gerechnetem Schatten und zählt, was die Grafikkarte dafür tut. */
export function aufwand(gl: WebGLRenderer, scene: Scene, camera: Camera) {
  gl.shadowMap.needsUpdate = true;
  gl.render(scene, camera);
  const { calls, triangles } = gl.info.render;
  let [netze, instanziert, textur] = [0, 0, 0];
  const pruefe = (t: unknown) => {
    if (!(t instanceof Texture)) return;
    const { width = 0, height = 0 } = (t.image ?? {}) as { width?: number; height?: number };
    textur = Math.max(textur, width, height);
  };
  scene.traverse((o) => {
    if (o instanceof Mesh) netze++;
    if (o instanceof InstancedMesh) instanziert += o.count;
    const { material, shadow } = o as Partial<Mesh> & { shadow?: { mapSize: { x: number; y: number } } };
    for (const m of [material ?? []].flat()) Object.values(m).forEach(pruefe);
    if (shadow) textur = Math.max(textur, shadow.mapSize.x, shadow.mapSize.y);
  });
  pruefe(scene.environment);
  gl.render(scene, camera);
  return { zeichenaufrufe: calls, dreiecke: triangles, ohneSchatten: gl.info.render.calls, netze, instanzen: instanziert, textur };
}

/** Kanten einer Öffnung von aussen gesehen: x nach rechts ab Hausmitte, z ab Boden EG. */
export interface Lage { haus: string; art: string; seite: string; x0: number; x1: number; z0: number; z1: number }

export function oeffnungslagen(scene: Object3D): Lage[] {
  scene.updateMatrixWorld(true);
  const lagen: Lage[] = [];
  scene.traverse((haus) => {
    if (typeof haus.userData.haus !== 'string') return;
    const zurueck = haus.matrixWorld.clone().invert();
    for (const art of ARTEN) {
      for (const e of exemplare(haus, art)) {
        const blick = e.blick.clone().transformDirection(zurueck).setY(0).normalize();
        const rechts = new Vector3(blick.z, 0, -blick.x);
        const lokal = e.punkte.map((p) => p.clone().applyMatrix4(zurueck));
        const x = lokal.map((p) => p.dot(rechts));
        const z = lokal.map((p) => p.y);
        lagen.push({ haus: haus.userData.haus as string, art, seite: himmelsrichtung(e), x0: Math.min(...x), x1: Math.max(...x), z0: Math.min(...z), z1: Math.max(...z) });
      }
    }
  });
  return lagen;
}
