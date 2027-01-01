import { ausrichtung, flaecheText, istVergeben, lageText, preise, type Wohnung } from '../../lib/wohnungen';
import Grundriss from './Grundriss';
import StatusMarke from './StatusMarke';

export default function Detail({ w }: { w: Wohnung }) {
  const werte: [string, string][] = [
    ['Zimmer', String(w.zimmer)],
    ['Fläche gemäss Plan', flaecheText(w.flaeche)],
    [`${w.aussenart} ${ausrichtung(w)}`, flaecheText(w.aussenflaeche)],
    ...(w.estrich === null ? [] : [['Estrich', flaecheText(w.estrich)] as [string, string]]),
  ];
  const raeume = Object.entries(w.raeume).filter((r): r is [string, number] => r[1] !== undefined);
  const vergeben = istVergeben(w);

  return (
    <article className="detail" aria-labelledby="detail-titel">
      <nav className="detail-nav">
        <a className="zurueck-link" href="#wohnungen">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M10 3L5 8l5 5" />
          </svg>
          Alle Wohnungen
        </a>
      </nav>
      <header className="detail-kopf">
        <div className="detail-kopf-links">
          <h3 id="detail-titel" tabIndex={-1}>{w.id}</h3>
          <p className="detail-untertitel">{w.zimmer} Zimmer · {flaecheText(w.flaeche)}</p>
        </div>
        <StatusMarke status={w.status} />
      </header>
      <p className="detail-lage">{lageText(w)}</p>
      <Grundriss w={w} />
      <dl className="werte">
        {werte.map(([name, wert]) => <div key={name}><dt>{name}</dt><dd>{wert}</dd></div>)}
        {preise(w).map((p) => (
          <div key={p.art} data-preis className="wert-preis">
            <dt>{p.name}</dt><dd>{p.text}</dd>
          </div>
        ))}
      </dl>
      <details className="raeume-details">
        <summary>Räume im Einzelnen</summary>
        <dl className="werte">
          {raeume.map(([name, wert]) => <div key={name}><dt>{name}</dt><dd>{flaecheText(wert)}</dd></div>)}
        </dl>
      </details>
      {vergeben ? (
        <p className="leise detail-vergeben">Diese Wohnung ist nicht mehr verfügbar.</p>
      ) : (
        <div className="anfragen"><a className="knopf knopf-haupt" href="#kontakt">Wohnung anfragen</a></div>
      )}
    </article>
  );
}
