// Gemeinsamer Zustand für Liste, Detail, Anfrage und Modell [C9].
import { atom, computed, map } from 'nanostores';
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

/** Kennungen, die zum Filter passen. Das Modell hebt sie hervor und blendet die anderen ab. */
export const $treffer = computed($filter, (f) => new Set(filtere(wohnungen, f).map((w) => w.id)));
export const $filterAktiv = computed($filter, (f) => !!(f.haus || f.geschoss || f.zimmer || f.nurFreie));

/** Woher die letzte Wahl kam. Nach einem Klick im Modell bleiben Kamera, Fokus und Seite stehen. */
export const $quelle = atom<'seite' | 'modell'>('seite');

export function waehleImModell(id: string) {
  $quelle.set('modell');
  $gewaehlt.set(id);
  window.location.hash = id;
}

/** Die Adresse bestimmt die Wahl: #S-1OG-W öffnet die Wohnung, #wohnungen die Liste, andere Anker ändern nichts. */
export function wahlAusAdresse(hash: string, bisher: string | null) {
  const ziel = hash.replace(/^#/, '');
  if (wohnungen.some((w) => w.id === ziel)) return ziel;
  return ziel === '' || ziel === 'wohnungen' ? null : bisher;
}

export function folgeAdresse() {
  const lies = () => {
    const neu = wahlAusAdresse(window.location.hash, $gewaehlt.get());
    if (neu === $gewaehlt.get()) return;
    $quelle.set('seite');
    $gewaehlt.set(neu);
  };
  lies();
  window.addEventListener('hashchange', lies);
  return () => window.removeEventListener('hashchange', lies);
}
