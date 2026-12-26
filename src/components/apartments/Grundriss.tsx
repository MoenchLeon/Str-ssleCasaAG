import { grundrissVon } from '../../lib/grundriss';
import { lageText, type Wohnung } from '../../lib/wohnungen';

const ZEILE = 0.46;
const FUSS = 1.7; // Streifen unter dem Plan für Nordpfeil und Massstab

/** Plan in Metern: Zeichnung aus der Datei, Namen und Flächen aus den Wohnungsdaten. */
export default function Grundriss({ w }: { w: Wohnung }) {
  const { datei, norden, rahmen, texte } = grundrissVon(w);
  const { x, y, breite, tiefe } = rahmen;
  const unten = y + tiefe + FUSS / 2;
  return (
    <figure className="grundriss">
      <svg viewBox={`${x} ${y} ${breite} ${tiefe + FUSS}`} role="img" aria-label={`Grundriss Wohnung ${w.id}, ${lageText(w)}. ${texte.map((t) => `${t.name} ${t.zeilen.at(-1)}`).join(', ')}`}>
        <image href={datei} x={x} y={y} width={breite} height={tiefe} />
        {texte.map((t) => (
          <text key={t.name} x={t.x} y={t.y - ((t.zeilen.length - 1) * ZEILE) / 2} textAnchor="middle" dominantBaseline="central">
            {t.zeilen.map((zeile, i) => <tspan key={zeile} x={t.x} dy={i ? ZEILE : 0} className={i === t.zeilen.length - 1 ? 'mass' : undefined}>{zeile}</tspan>)}
          </text>
        ))}
        <g className="nordpfeil" data-norden={norden} transform={`translate(${x + 1} ${unten}) rotate(${norden})`}>
          <circle r="0.62" />
          <path d="M0-.62.26.3 0 .14-.26.3Z" />
        </g>
        <text x={x + 1.9} y={unten} dominantBaseline="central">Norden</text>
        <g className="massstab" transform={`translate(${x + breite - 5.3} ${unten + 0.2})`}>
          <path d="M0-.12V.12M0 0H5M5-.12V.12" />
          <text x="2.5" y="-0.32" textAnchor="middle">5 Meter</text>
        </g>
      </svg>
      <figcaption className="leise">Möblierung als Vorschlag. Flächen gemäss Plan.</figcaption>
    </figure>
  );
}
