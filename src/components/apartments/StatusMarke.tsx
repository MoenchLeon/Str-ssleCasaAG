import { STATUS, type Status } from '../../lib/status';
import { angebot } from '../../lib/wohnungen';

/** Status immer als Wort, die Farbmarke kommt nur dazu. */
export default function StatusMarke({ status }: { status: Status }) {
  return (
    <span className={`status status-${status}`}>
      {STATUS[status].text}
      {angebot.statusIstBeispiel && ' (Beispiel)'}
    </span>
  );
}
