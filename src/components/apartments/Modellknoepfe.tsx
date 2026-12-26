import { BEFEHLE, befiehl, type Befehl } from '../../lib/kamerafahrt';

/** Linien auf einem Raster von 24 Einheiten. */
const ZEICHEN: Record<Befehl, string> = {
  links: 'M4 12a8 5 0 1 0 8-5M12 3 8 7l4 4',
  rechts: 'M20 12a8 5 0 1 1-8-5M12 3l4 4-4 4',
  naeher: 'M12 5v14M5 12h14',
  weiter: 'M5 12h14',
  zurueck: 'M4 11 12 4l8 7M6 10v10h12V10',
};

/** Alles, was Ziehen und Zoomen können, geht auch mit Knöpfen [C5]. */
export default function Modellknoepfe({ beenden }: { beenden?: (() => void) | undefined }) {
  return (
    <div className="modell-knoepfe">
      <div role="group" aria-label="Modell bewegen">
        {(Object.keys(BEFEHLE) as Befehl[]).map((art) => (
          <button key={art} type="button" className="knopf knopf-zeichen" aria-label={BEFEHLE[art]} title={BEFEHLE[art]} onClick={() => befiehl(art)}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d={ZEICHEN[art]} /></svg>
          </button>
        ))}
      </div>
      {beenden && <button type="button" className="knopf knopf-haupt" aria-label="Drehen beenden" onClick={beenden}>Beenden</button>}
    </div>
  );
}
