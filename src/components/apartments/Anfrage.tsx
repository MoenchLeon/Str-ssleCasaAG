import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { $gewaehlt } from '../../lib/auswahl';
import { arten, istVergeben, lageText, wohnungen } from '../../lib/wohnungen';

const anfragbar = wohnungen.filter((w) => !istVergeben(w));

/** Phase 2: nur das Layout. Der Versand folgt in Phase 6 [E8]. */
export default function Anfrage() {
  const gewaehlt = useStore($gewaehlt);
  const [id, setId] = useState('');
  useEffect(() => {
    if (gewaehlt) setId(anfragbar.some((w) => w.id === gewaehlt) ? gewaehlt : '');
  }, [gewaehlt]);

  return (
    <form className="anfrage" onSubmit={(e) => e.preventDefault()}>
      <label>
        Wohnung
        <select className="feld" value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Noch offen</option>
          {anfragbar.map((w) => <option key={w.id} value={w.id}>{w.id}: {lageText(w)}</option>)}
        </select>
      </label>
      {arten.length > 1 && (
        <label>
          Ich möchte
          <select className="feld" name="art">
            <option value="">Noch offen</option>
            {arten.map((art) => <option key={art} value={art}>{art === 'miete' ? 'mieten' : 'kaufen'}</option>)}
          </select>
        </label>
      )}
      <label>Name<input className="feld" name="name" autoComplete="name" /></label>
      <label>E-Mail<input className="feld" name="email" type="email" autoComplete="email" /></label>
      <label className="breit">Nachricht<textarea className="feld" name="nachricht" rows={4} /></label>
      <p className="breit">Demo: Dieses Formular sendet noch nichts.</p>
      <button className="knopf" disabled>Senden</button>
    </form>
  );
}
