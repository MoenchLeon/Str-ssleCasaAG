import { useStore } from '@nanostores/react';
import { $ansicht, $statusSichtbar, $stichtag, ANSICHTEN, type AnsichtName } from '../../lib/ansichten';
import { $gewaehlt } from '../../lib/auswahl';
import { STICHTAGE, type Stichtag } from '../../lib/sonne';
import { STATUS } from '../../lib/status';
import { angebot, erlaubteZeichen, lageText, wohnungen } from '../../lib/wohnungen';
import { $vorlage } from '../../lib/vorlagen';
import StatusMarke from '../apartments/StatusMarke';
import Scene from './Scene';

interface WahlProps<T extends string> {
  titel: string;
  werte: Record<T, { name: string }>;
  aktiv: T;
  waehle: (wert: T) => void;
}

function Wahl<T extends string>({ titel, werte, aktiv, waehle }: WahlProps<T>) {
  return (
    <div role="group" aria-label={titel} className="modell-wahl">
      {(Object.keys(werte) as T[]).map((k) => (
        <button key={k} type="button" className="knopf" aria-pressed={k === aktiv} onClick={() => waehle(k)}>{werte[k].name}</button>
      ))}
    </div>
  );
}

/** Legende direkt im Modell. Solange der Status erfunden ist, steht «Beispiel» dabei. */
function Legende() {
  return (
    <div className="modell-legende" data-legende>
      {angebot.statusIstBeispiel && <strong>Status: Beispiel, nicht echt</strong>}
      <ul>
        {erlaubteZeichen.map((s) => <li key={s} className={`status status-${s}`}>{STATUS[s].text}</li>)}
      </ul>
    </div>
  );
}

const mitFps = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('fps');

/** Prüfansicht des Modells, Phase 4. */
export default function ModelView() {
  const ansicht = useStore($ansicht);
  const stichtag = useStore($stichtag);
  const status = useStore($statusSichtbar);
  const vorlage = useStore($vorlage);
  const gewaehlt = useStore($gewaehlt);
  const wohnung = wohnungen.find((w) => w.id === gewaehlt);
  return (
    <>
      <div className="modell-leiste">
        <Wahl<AnsichtName> titel="Ansicht" werte={ANSICHTEN} aktiv={ansicht} waehle={(a) => $ansicht.set(a)} />
        <Wahl<Stichtag> titel="Sonnenstand" werte={STICHTAGE} aktiv={stichtag} waehle={(s) => $stichtag.set(s)} />
        <button type="button" className="knopf" aria-pressed={status} onClick={() => $statusSichtbar.set(!status)}>Status zeigen</button>
      </div>
      <div className="modell-flaeche">
        <Scene fps={mitFps} />
        {status && !vorlage && <Legende />}
      </div>
      <p className="modell-auswahl" aria-live="polite" data-auswahl={wohnung?.id}>
        {wohnung ? <><strong>{wohnung.id}</strong> {lageText(wohnung)} <StatusMarke status={wohnung.status} /></> : 'Wohnung im Modell anklicken.'}
      </p>
    </>
  );
}
