import { ausrichtung, flaecheText, istVergeben, lageText, preise, type Wohnung } from '../../lib/wohnungen';
import StatusMarke from './StatusMarke';

export default function Detail({ w }: { w: Wohnung }) {
  const werte: [string, string][] = [
    ['Zimmer', String(w.zimmer)],
    ['Fläche gemäss Plan', flaecheText(w.flaeche)],
    [`${w.aussenart} ${ausrichtung(w)}`, flaecheText(w.aussenflaeche)],
    ...(w.estrich === null ? [] : [['Estrich', flaecheText(w.estrich)] as [string, string]]),
  ];
  const raeume = Object.entries(w.raeume).filter((r): r is [string, number] => r[1] !== undefined);

  return (
    <article className="detail" aria-labelledby="detail-titel">
      <p><a className="knopf" href="#wohnungen">‹ Zurück zur Liste</a></p>
      <h3 id="detail-titel" tabIndex={-1}>Wohnung {w.id}</h3>
      <p>{lageText(w)}</p>
      <StatusMarke status={w.status} />
      <div className="platzhalter grundriss">Grundriss {w.id} (Platzhalter)</div>
      <dl className="werte">
        {werte.map(([name, wert]) => <div key={name}><dt>{name}</dt><dd>{wert}</dd></div>)}
        {preise(w).map((p) => <div key={p.art} data-preis><dt>{p.name}</dt><dd>{p.text}</dd></div>)}
      </dl>
      <h4 style={{ margin: 0 }}>Räume</h4>
      <dl className="werte">
        {raeume.map(([name, wert]) => <div key={name}><dt>{name}</dt><dd>{flaecheText(wert)}</dd></div>)}
      </dl>
      {istVergeben(w) ? (
        <p>Diese Wohnung ist nicht mehr verfügbar.</p>
      ) : (
        <div className="anfragen"><a className="knopf knopf-haupt" href="#kontakt">Diese Wohnung anfragen</a></div>
      )}
    </article>
  );
}
