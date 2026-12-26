import { useMemo } from 'react';
import { plan, punkte, y } from '../../lib/geometrie';
import { hoehe } from '../../lib/gelaende';
import { platte, vereint } from '../../lib/koerper';
import { Koerper } from './Koerper';

const { gebaeude, annahme_hoehe: annahme } = plan.umgebung.nachbarn;

/** Nachbarhäuser nach Planseite 2 als einfache Körper [A8]. Umriss gemessen, Höhe [OFFEN] angenommen. */
function koerper(art: 'bestehend' | 'hellgrau') {
  return vereint(gebaeude.filter((g) => g.art === art).map((g) => {
    const umriss = punkte(g.ecken);
    const boden = umriss.map(hoehe);
    const mittel = boden.reduce((s, h) => s + h, 0) / boden.length;
    return platte(umriss, y(Math.min(...boden)) - 1, y(mittel) + annahme[art]);
  }));
}

export default function Context() {
  const formen = useMemo(() => ({ bestehend: koerper('bestehend'), hellgrau: koerper('hellgrau') }), []);
  return (
    <>
      <Koerper form={formen.bestehend} token="modell-nachbar" teil="nachbarn" />
      <Koerper form={formen.hellgrau} token="modell-nachbar-hell" teil="nachbarn-hellgrau" />
    </>
  );
}
