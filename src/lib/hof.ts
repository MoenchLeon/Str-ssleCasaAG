// Bänke und Tisch im Hof nach Planseite 5. Höhen und Form sind Annahmen [OFFEN], siehe MATERIAL.md.
import { hoehe } from './gelaende';
import { plan, punkte, y, type Punkt } from './geometrie';
import { platte, vereint } from './koerper';

const { baenke, tisch, annahme } = plan.hof;

/** Rechnet im Umriss: a entlang der ersten Seite, b entlang der zweiten, beide in Metern ab der Mitte. */
function rahmen(ecken: number[][]) {
  const [p, q, r] = punkte(ecken) as [Punkt, Punkt, Punkt];
  const [la, lb] = [Math.hypot(q[0] - p[0], q[1] - p[1]), Math.hypot(r[0] - q[0], r[1] - q[1])];
  const mitte: Punkt = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2];
  const boden = y(hoehe(mitte));
  const bei = (a: number, b: number): Punkt => [
    mitte[0] + ((q[0] - p[0]) / la) * a + ((r[0] - q[0]) / lb) * b,
    mitte[1] + ((q[1] - p[1]) / la) * a + ((r[1] - q[1]) / lb) * b,
  ];
  const quader = (a: Punkt, b: Punkt, z0: number, z1: number) =>
    platte([bei(a[1], b[0]), bei(a[0], b[0]), bei(a[0], b[1]), bei(a[1], b[1])], boden + z0, boden + z1);
  return { la, lb, quader };
}

function bank(ecken: number[][]) {
  const { la, lb, quader } = rahmen(ecken);
  const { sitzhoehe: h, brett, fuss } = annahme;
  const [a, b] = [la / 2, lb / 2];
  return [
    quader([-a, a], [-b, b], h - brett, h),
    ...[-a, a - fuss].map((u) => quader([u, u + fuss], [-b, b], -brett, h - brett)),
  ];
}

/** Tisch mit einer festen Bank auf jeder Seite, der Umriss umfasst beide. */
function tischgruppe(ecken: number[][]) {
  const { la, lb, quader } = rahmen(ecken);
  const { sitzhoehe, tischhoehe, brett, fuss, sitztiefe, tischbreite } = annahme;
  const [a, b, t] = [la / 2, lb / 2, tischbreite / 2];
  return [
    quader([-t, t], [-b, b], tischhoehe - brett, tischhoehe),
    ...[-a, a - sitztiefe].map((u) => quader([u, u + sitztiefe], [-b, b], sitzhoehe - brett, sitzhoehe)),
    ...[-b / 2, b / 2 - fuss].flatMap((v) => [
      quader([-a, a], [v, v + fuss], sitzhoehe - 2 * brett, sitzhoehe - brett),
      ...[-a, a - fuss, -t, t - fuss].map((u) => quader([u, u + fuss], [v, v + fuss], -brett, sitzhoehe - brett)),
      ...[-t, t - fuss].map((u) => quader([u, u + fuss], [v, v + fuss], sitzhoehe - brett, tischhoehe - brett)),
    ]),
  ];
}

export const hofmoebel = () => vereint([...baenke.flatMap(bank), ...tisch.flatMap(tischgruppe)]);
