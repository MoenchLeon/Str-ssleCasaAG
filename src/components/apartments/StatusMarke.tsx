import { STATUS, type Status } from '../../lib/status';
import { angebot, erlaubteZeichen } from '../../lib/wohnungen';

/** Status immer als Wort, die Farbmarke kommt nur dazu. */
export default function StatusMarke({ status }: { status: Status }) {
  return (
    <span className={`status status-${status}`}>
      {STATUS[status].text}
      {angebot.statusIstBeispiel && ' (Beispiel)'}
    </span>
  );
}

/** Legende der Zeichen im Modell. */
export function Zeichenerklaerung({ beispiel }: { beispiel: boolean }) {
  return (
    <span className="zeichenerklaerung">
      {erlaubteZeichen.map((s) => <span key={s} className={`status status-${s}`}>{STATUS[s].text}</span>)}
      {beispiel && <span>Status sind Beispiele</span>}
    </span>
  );
}
