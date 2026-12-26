// Kleinstes umschliessendes Rechteck einer Punktmenge. Findet Lage und Drehung ohne Vorwissen.
type P = readonly [number, number];
export interface Rechteck {
  laenge: number;
  breite: number;
  mitte: P;
  /** Längsachse gegen +x, gedreht in Richtung +y, 0 bis 180 Grad. */
  winkel: number;
}

const kreuz = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

function huelle(punkte: readonly P[]): P[] {
  const p = [...punkte].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const kette = (liste: P[]) => {
    const k: P[] = [];
    for (const q of liste) {
      while (k.length > 1 && kreuz(k[k.length - 2]!, k[k.length - 1]!, q) <= 1e-9) k.pop();
      k.push(q);
    }
    return k.slice(0, -1);
  };
  return [...kette(p), ...kette(p.reverse())];
}

export function kleinstesRechteck(punkte: readonly P[]): Rechteck {
  const h = huelle(punkte);
  let bestes: Rechteck | undefined;
  h.forEach((a, i) => {
    const b = h[(i + 1) % h.length]!;
    // Kurze Kanten geben die Richtung wegen Rundung nur ungenau wieder.
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.5) return;
    const w = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const [c, s] = [Math.cos(w), Math.sin(w)];
    const u = h.map((p) => p[0] * c + p[1] * s);
    const v = h.map((p) => p[1] * c - p[0] * s);
    const [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)];
    const [du, dv] = [u1 - u0, v1 - v0];
    if (bestes && du * dv >= bestes.laenge * bestes.breite - 1e-6) return;
    const [mu, mv] = [(u0 + u1) / 2, (v0 + v1) / 2];
    const grad = ((du >= dv ? w : w + Math.PI / 2) * 180) / Math.PI;
    bestes = { laenge: Math.max(du, dv), breite: Math.min(du, dv), mitte: [mu * c - mv * s, mu * s + mv * c], winkel: ((grad % 180) + 180) % 180 };
  });
  if (!bestes) throw new Error('Kein Umriss messbar');
  return bestes;
}
