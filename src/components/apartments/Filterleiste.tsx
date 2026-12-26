import { useState } from 'react';
import { useStore } from '@nanostores/react';
import { $filter } from '../../lib/auswahl';
import { geschosse, haeuser, zimmerzahlen } from '../../lib/wohnungen';

const felder = [
  { name: 'haus', titel: 'Haus', werte: haeuser },
  { name: 'geschoss', titel: 'Geschoss', werte: geschosse },
  { name: 'zimmer', titel: 'Zimmer', werte: zimmerzahlen.map(String) },
] as const;

export default function Filterleiste() {
  const filter = useStore($filter);
  const [offen, setOffen] = useState(false);
  const aktiv = felder.filter((f) => filter[f.name]).length;

  return (
    <div role="group" aria-label="Wohnungen filtern">
      <div className="filterfelder" id="filterfelder" data-offen={offen}>
        {felder.map(({ name, titel, werte }) => (
          <label key={name}>
            {titel}
            <select className="feld" value={filter[name]} onChange={(e) => $filter.setKey(name, e.target.value)}>
              <option value="">Alle</option>
              {werte.map((wert) => <option key={wert}>{wert}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="filterkopf">
        <button type="button" className="knopf filterknopf" aria-expanded={offen} aria-controls="filterfelder" onClick={() => setOffen(!offen)}>
          Filter{aktiv > 0 && ` (${aktiv})`}
        </button>
        <label className="nur-freie">
          <input type="checkbox" checked={filter.nurFreie} onChange={(e) => $filter.setKey('nurFreie', e.target.checked)} />
          nur freie anzeigen
        </label>
      </div>
    </div>
  );
}
