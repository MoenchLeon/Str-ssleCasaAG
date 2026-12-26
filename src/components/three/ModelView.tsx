import { useStore } from '@nanostores/react';
import { $ansicht, $stichtag, ANSICHTEN, type AnsichtName } from '../../lib/ansichten';
import { STICHTAGE, type Stichtag } from '../../lib/sonne';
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

/** Prüfansicht der grauen Volumen, Phase 3. */
export default function ModelView() {
  const ansicht = useStore($ansicht);
  const stichtag = useStore($stichtag);
  return (
    <>
      <div className="modell-leiste">
        <Wahl<AnsichtName> titel="Ansicht" werte={ANSICHTEN} aktiv={ansicht} waehle={(a) => $ansicht.set(a)} />
        <Wahl<Stichtag> titel="Sonnenstand" werte={STICHTAGE} aktiv={stichtag} waehle={(s) => $stichtag.set(s)} />
      </div>
      <div className="modell-flaeche"><Scene /></div>
    </>
  );
}
