import { useStore } from '@nanostores/react';
import { $filter, $gewaehlt, filtere, ohneFilter } from '../../lib/auswahl';
import { anzahlFrei, flaecheText, istVergeben, wohnungen, type Wohnung } from '../../lib/wohnungen';
import Filterleiste from './Filterleiste';
import StatusMarke from './StatusMarke';

const RANG: Record<string, number> = { frei: 0, reserviert: 1, verkauft: 2, vermietet: 2 };

function sortiert(liste: Wohnung[]) {
  return [...liste].sort((a, b) => (RANG[a.status] ?? 9) - (RANG[b.status] ?? 9));
}

interface Gruppe { haus: string; geschoss: string; zeilen: Wohnung[] }

function gruppiere(liste: Wohnung[]): Gruppe[] {
  const gruppen: Gruppe[] = [];
  for (const w of liste) {
    const letzte = gruppen[gruppen.length - 1];
    if (letzte && letzte.haus === w.haus && letzte.geschoss === w.geschoss) {
      letzte.zeilen.push(w);
    } else {
      gruppen.push({ haus: w.haus, geschoss: w.geschoss, zeilen: [w] });
    }
  }
  return gruppen.map((g) => ({ ...g, zeilen: sortiert(g.zeilen) }));
}

function Zeile({ w, aktiv }: { w: Wohnung; aktiv: boolean }) {
  const vergeben = istVergeben(w);
  const klassen = ['zeile', vergeben && 'vergeben', aktiv && 'aktiv'].filter(Boolean).join(' ');
  return (
    <li>
      <a href={`#${w.id}`} data-wohnung={w.id} className={klassen}>
        <span className="zeile-kopf">
          <span className="zeile-haupt">
            <strong>{w.zimmer} Zimmer</strong>
            <span className="punkt">·</span>
            <span className="ganz">{flaecheText(w.flaeche)}</span>
          </span>
          <StatusMarke status={w.status} />
        </span>
      </a>
    </li>
  );
}

export default function Liste() {
  const filter = useStore($filter);
  const gewaehlt = useStore($gewaehlt);
  const treffer = filtere(wohnungen, filter);
  const gruppen = gruppiere(treffer);
  const hatFilter = !!(filter.haus || filter.geschoss || filter.zimmer || filter.nurFreie);

  return (
    <div>
      <div className="listen-kopf">
        <h3><strong>{anzahlFrei} von {wohnungen.length}</strong> Wohnungen frei</h3>
        <p className="preis-hinweis">Miete oder Kauf, Preis auf Anfrage</p>
      </div>
      <Filterleiste />
      {hatFilter && (
        <div className="treffer-zeile">
          <p className="treffer" role="status">{treffer.length} Treffer</p>
          <button type="button" className="zuruecksetzen" onClick={() => $filter.set({ ...ohneFilter })}>
            Zurücksetzen
          </button>
        </div>
      )}
      {gruppen.length > 0 ? (
        <div className="zeilen-gruppen">
          {gruppen.map((g) => (
            <section key={`${g.haus}-${g.geschoss}`} className="geschoss-gruppe">
              <h4 className="gruppen-titel">Haus {g.haus}, {g.geschoss}</h4>
              <ul className="zeilen">
                {g.zeilen.map((w) => <Zeile key={w.id} w={w} aktiv={w.id === gewaehlt} />)}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="leer">
          Keine Wohnung passt zu diesem Filter.
          <button type="button" className="knopf" onClick={() => $filter.set({ ...ohneFilter })}>Alle anzeigen</button>
        </p>
      )}
    </div>
  );
}
