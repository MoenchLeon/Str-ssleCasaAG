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
  const aktiv = felder.filter((f) => filter[f.name]).length + (filter.nurFreie ? 1 : 0);

  return (
    <div className="filter-bereich" role="group" aria-label="Wohnungen filtern">
      <div className="filter-titel-zeile">
        <button type="button" className="knopf filterknopf" aria-expanded={offen} aria-controls="filterfelder" onClick={() => setOffen(!offen)}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M1 3h14M3 8h10M5.5 13h5" />
          </svg>
          Filter{aktiv > 0 && <span className="filter-badge">{aktiv}</span>}
        </button>
        <label className="nur-freie">
          <input type="checkbox" checked={filter.nurFreie} onChange={(e) => $filter.setKey('nurFreie', e.target.checked)} />
          nur freie
        </label>
      </div>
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
    </div>
  );
}
