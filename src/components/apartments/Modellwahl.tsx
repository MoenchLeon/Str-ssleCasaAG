import { useStore } from '@nanostores/react';
import { $filterAktiv, $gewaehlt, $treffer } from '../../lib/auswahl';
import { lageText, wohnungen } from '../../lib/wohnungen';

/** Zeile unter dem Modell: was gewählt oder durch den Filter hervorgehoben ist. */
export default function Modellwahl() {
  const id = useStore($gewaehlt);
  const treffer = useStore($treffer);
  const gefiltert = useStore($filterAktiv);
  const w = wohnungen.find((x) => x.id === id);
  let text = 'Wohnung im Modell anklicken oder in der Liste wählen.';
  if (w) text = `Gewählt: ${w.id}, ${lageText(w)}`;
  else if (gefiltert) text = treffer.size === 1 ? '1 Wohnung ist im Modell hervorgehoben.' : `${treffer.size} Wohnungen sind im Modell hervorgehoben.`;
  return (
    <div className="modell-wahlzeile">
      <p aria-live="polite" data-modellwahl={id ?? ''}>{text}</p>
      {w && <a className="knopf zum-grundriss" href="#auswahl">Grundriss ansehen</a>}
    </div>
  );
}
