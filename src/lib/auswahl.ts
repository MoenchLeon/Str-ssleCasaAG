// Gemeinsamer Zustand für Liste, Detail und Anfrage, ab Phase 6 auch für das Modell [C9].
import { atom, map } from 'nanostores';
import { wohnungen, type Wohnung } from './wohnungen';

export interface Filter {
  haus: string;
  geschoss: string;
  zimmer: string;
  nurFreie: boolean;
}

/** Leerer Text heisst: alle. */
export const ohneFilter: Filter = { haus: '', geschoss: '', zimmer: '', nurFreie: false };
export const $filter = map<Filter>({ ...ohneFilter });
export const $gewaehlt = atom<string | null>(null);

export function filtere(liste: readonly Wohnung[], f: Filter) {
  return liste.filter(
    (w) =>
      (!f.haus || w.haus === f.haus) &&
      (!f.geschoss || w.geschoss === f.geschoss) &&
      (!f.zimmer || String(w.zimmer) === f.zimmer) &&
      (!f.nurFreie || w.status === 'frei'),
  );
}

/** Die Adresse bestimmt die Wahl: #S-1OG-W öffnet die Wohnung, #wohnungen die Liste, andere Anker ändern nichts. */
export function wahlAusAdresse(hash: string, bisher: string | null) {
  const ziel = hash.replace(/^#/, '');
  if (wohnungen.some((w) => w.id === ziel)) return ziel;
  return ziel === '' || ziel === 'wohnungen' ? null : bisher;
}

export function folgeAdresse() {
  const lies = () => $gewaehlt.set(wahlAusAdresse(window.location.hash, $gewaehlt.get()));
  lies();
  window.addEventListener('hashchange', lies);
  return () => window.removeEventListener('hashchange', lies);
}
