// Zustand der Wohnungen im Modell für die Tests [C9]. Läuft nur im Testmodus, siehe Probe.tsx.
import { Vector3, type Camera, type Scene } from 'three';

export interface Pruefblick {
  kamera: number[];
  zeichen: number;
  wohnungen: Record<string, { zustand: string; sichtbar: boolean; punkt: [number, number] }>;
}

export function pruefblick(szene: Scene, kamera: Camera, flaeche: HTMLCanvasElement): Pruefblick {
  const wohnungen: Pruefblick['wohnungen'] = {};
  const r = flaeche.getBoundingClientRect();
  let zeichen = 0;
  const getoent = new Set<string>();
  szene.traverse((o) => { if (o.visible) (o.userData.toent as string[] | undefined)?.forEach((id) => getoent.add(id)); });
  szene.traverse((o) => {
    if (o.userData.zeichen && 'geometry' in o) zeichen += (o.geometry as { getAttribute(n: string): { count: number } }).getAttribute('position').count;
    if (typeof o.userData.wohnung !== 'string') return;
    const p = o.localToWorld(new Vector3(...(o.userData.punkt as [number, number, number]))).project(kamera);
    wohnungen[o.userData.wohnung] = {
      zustand: o.userData.zustand as string,
      sichtbar: getoent.has(o.userData.wohnung),
      punkt: [r.x + ((p.x + 1) / 2) * r.width, r.y + ((1 - p.y) / 2) * r.height],
    };
  });
  return { kamera: kamera.position.toArray(), zeichen, wohnungen };
}
