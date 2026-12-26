import { useStore } from '@nanostores/react';
import { $filter, filtere, ohneFilter } from '../../lib/auswahl';
import { flaecheText, istVergeben, lageText, preise, wohnungen, type Wohnung } from '../../lib/wohnungen';
import Filterleiste from './Filterleiste';
import StatusMarke from './StatusMarke';

function Zeile({ w }: { w: Wohnung }) {
  return (
    <li>
      <a href={`#${w.id}`} data-wohnung={w.id} className={istVergeben(w) ? 'zeile vergeben' : 'zeile'}>
        <strong>{w.zimmer} Zimmer, <span className="ganz">{flaecheText(w.flaeche)}</span></strong>
        <span className="rechts kennung">{w.id}</span>
        <span>{lageText(w)}</span>
        <span className="rechts preise">
          {preise(w).map((p) => <span key={p.art} data-preis>{p.kurz} {p.text}</span>)}
        </span>
        <StatusMarke status={w.status} />
      </a>
    </li>
  );
}

export default function Liste() {
  const treffer = filtere(wohnungen, useStore($filter));
  return (
    <div>
      <Filterleiste />
      <p className="treffer leise" role="status">{treffer.length} Treffer</p>
      {treffer.length > 0 ? (
        <ul className="zeilen">{treffer.map((w) => <Zeile key={w.id} w={w} />)}</ul>
      ) : (
        <p>
          Keine Wohnung passt zu diesem Filter.{' '}
          <button type="button" className="knopf" onClick={() => $filter.set({ ...ohneFilter })}>Filter zurücksetzen</button>
        </p>
      )}
    </div>
  );
}
