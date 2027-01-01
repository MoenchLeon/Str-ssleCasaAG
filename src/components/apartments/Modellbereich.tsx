import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { HINWEIS } from '../../lib/hinweis';
import { angebot } from '../../lib/wohnungen';
import Modellknoepfe from './Modellknoepfe';
import Modellwahl from './Modellwahl';
import { Zeichenerklaerung } from './StatusMarke';
import { kannWebgl, useModellstart } from './useModellstart';

const lade = () => lazy(() => import('../three/Wahlmodell'));

/** Fängt Fehler beim Laden oder Zeichnen ab, damit Liste und Grundrisse weiterlaufen. */
class Auffang extends Component<{ onFehler: () => void; children: ReactNode }> {
  state = { kaputt: false };
  static getDerivedStateFromError = () => ({ kaputt: true });
  componentDidCatch() { this.props.onFehler(); }
  render() { return this.state.kaputt ? null : this.props.children; }
}

type Stand = 'standbild' | 'laedt' | 'bereit' | 'unterbrochen' | 'ohne';
export interface Standbild { src: string; srcSet: string; width: number; height: number }

export default function Modellbereich({ bild }: { bild: Standbild }) {
  const figur = useRef<HTMLElement>(null);
  const buehne = useRef<HTMLDivElement>(null);
  const startknopf = useRef<HTMLButtonElement>(null);
  const hatteFokus = useRef(false);
  const [stand, setStand] = useState<Stand>('standbild');
  const [Modell, setModell] = useState(lade);
  const [versuch, setVersuch] = useState(0);
  const [finger, setFinger] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [bedienbar, setBedienbar] = useState(true);
  const darf = useModellstart(buehne);

  const starte = useCallback(() => setStand((s) => (s === 'standbild' ? (kannWebgl() ? 'laedt' : 'ohne') : s)), []);
  useEffect(() => { if (darf) starte(); }, [darf, starte]);
  useEffect(() => {
    const beruehrbar = window.matchMedia('(any-pointer: coarse)').matches;
    setFinger(beruehrbar);
    setZoom(window.matchMedia('(pointer: coarse)').matches); // Am Laptop mit Touchscreen gehört das Mausrad der Seite.
    setBedienbar(!beruehrbar);
  }, []);

  const onBereit = useCallback(() => {
    hatteFokus.current = document.activeElement === startknopf.current;
    setStand('bereit');
  }, []);
  // Der Startknopf verschwindet, der Tastaturfokus geht an die Knöpfe des Modells weiter [C4].
  useEffect(() => {
    if (stand === 'bereit' && hatteFokus.current) figur.current?.querySelector<HTMLElement>('.modell-knoepfe button')?.focus({ preventScroll: true });
  }, [stand]);
  const onVerloren = useCallback(() => setStand('unterbrochen'), []);
  const neuLaden = () => {
    setModell(lade);
    setVersuch((n) => n + 1);
    setStand(kannWebgl() ? 'laedt' : 'ohne');
  };
  const laeuft = stand === 'laedt' || stand === 'bereit';

  return (
    <figure ref={figur} className="modell" data-visualisierung data-stand={stand}>
      <div className="modell-buehne" ref={buehne}>
        <img
          className="modell-standbild" {...bild} sizes="(min-width: 64rem) 62vw, 100vw" fetchPriority="high"
          alt="3D-Modell der beiden Häuser von Südosten, vorne Haus Süd an der Feldstrasse, dahinter Haus Nord"
        />
        {laeuft && (
          <div className="modell-zeichnung" role="img" aria-label="Drehbares 3D-Modell. Alle Wohnungen stehen auch in der Liste.">
            <Auffang key={versuch} onFehler={onVerloren}>
              <Suspense fallback={null}>
                <Modell bedienbar={bedienbar} zoom={zoom} onBereit={onBereit} onVerloren={onVerloren} />
              </Suspense>
            </Auffang>
          </div>
        )}
        {stand === 'bereit' && <Modellknoepfe beenden={finger && bedienbar ? () => setBedienbar(false) : undefined} />}
        {stand === 'bereit' && finger && !bedienbar && (
          <button type="button" className="modell-antippen" onClick={() => setBedienbar(true)}>
            <span className="knopf">Antippen und Modell drehen</span>
          </button>
        )}
        {(stand === 'standbild' || stand === 'laedt') && (
          <button ref={startknopf} type="button" className="knopf modell-mitte" aria-disabled={stand === 'laedt'} onClick={starte}>
            {stand === 'laedt' ? 'Modell lädt' : '3D-Modell starten'}
          </button>
        )}
        {stand === 'unterbrochen' && (
          <div className="modell-mitte modell-meldung" role="alert">
            <p>Das Modell wurde unterbrochen. Liste und Grundrisse funktionieren weiter.</p>
            <button type="button" className="knopf" onClick={neuLaden}>Modell neu laden</button>
          </div>
        )}
        {stand === 'ohne' && (
          <p className="modell-mitte modell-meldung" role="status">Dieser Browser zeigt das 3D-Modell nicht. Alle Wohnungen und Grundrisse finden Sie in der Liste.</p>
        )}
      </div>
      <figcaption className="modell-fuss">
        <span data-hinweis>{HINWEIS}</span>
        {stand === 'bereit' && <Zeichenerklaerung beispiel={angebot.statusIstBeispiel} />}
      </figcaption>
      {stand === 'bereit' && <Modellwahl />}
    </figure>
  );
}
