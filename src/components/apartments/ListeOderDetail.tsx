import { useEffect, useRef } from 'react';
import { useStore } from '@nanostores/react';
import { $gewaehlt, $quelle, folgeAdresse } from '../../lib/auswahl';
import { wohnungen } from '../../lib/wohnungen';
import Detail from './Detail';
import Liste from './Liste';

export default function ListeOderDetail() {
  const gewaehlt = useStore($gewaehlt);
  const vorher = useRef<string | null>(null);
  const wohnung = wohnungen.find((w) => w.id === gewaehlt);

  useEffect(folgeAdresse, []);

  // Fokus mitnehmen: beim Öffnen auf den Titel, beim Zurück auf die zuletzt gewählte Zeile.
  // Nach einem Klick im Modell bleibt die Seite stehen, dort führt «Grundriss ansehen» weiter.
  useEffect(() => {
    if (gewaehlt && $quelle.get() === 'seite') {
      document.getElementById('detail-titel')?.focus({ preventScroll: true });
      document.getElementById('auswahl')?.scrollIntoView({ block: 'start' });
    } else if (!gewaehlt && vorher.current) {
      document.querySelector<HTMLElement>(`[data-wohnung="${vorher.current}"]`)?.focus();
    }
    vorher.current = gewaehlt;
  }, [gewaehlt]);

  return <div id="auswahl">{wohnung ? <Detail w={wohnung} /> : <Liste />}</div>;
}
