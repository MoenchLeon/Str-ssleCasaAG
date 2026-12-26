// Einzige Stelle, an der die erlaubten Status stehen. Anleitung: docs/STATUS.md
// vergeben: bleibt sichtbar, aber ohne Preis und Anfrage-Knopf.
export const STATUS = {
  frei: { text: 'Frei', vergeben: false, bei: ['miete', 'kauf'] },
  reserviert: { text: 'Reserviert', vergeben: false, bei: ['miete', 'kauf'] },
  verkauft: { text: 'Verkauft', vergeben: true, bei: ['kauf'] },
  vermietet: { text: 'Vermietet', vergeben: true, bei: ['miete'] },
} as const;

export type Status = keyof typeof STATUS;
export type Art = (typeof STATUS)[Status]['bei'][number];

/** Einstellung in angebot.json und was dabei angeboten wird. */
export const VERMARKTUNG = {
  miete: ['miete'],
  kauf: ['kauf'],
  beides: ['miete', 'kauf'],
} as const satisfies Record<string, readonly Art[]>;
export type Vermarktung = keyof typeof VERMARKTUNG;

export function erlaubteStatus(vermarktung: Vermarktung): Status[] {
  const arten: readonly Art[] = VERMARKTUNG[vermarktung];
  return (Object.keys(STATUS) as Status[]).filter((s) => STATUS[s].bei.some((art) => arten.includes(art)));
}

interface AngebotRoh {
  vermarktung?: unknown;
  statusIstBeispiel?: unknown;
}

/** Wirft bei jedem ungültigen Wert und bricht damit den Build ab. */
export function pruefeAngebot(angebot: AngebotRoh) {
  const { vermarktung, statusIstBeispiel } = angebot;
  const erlaubt = Object.keys(VERMARKTUNG);
  if (typeof vermarktung !== 'string' || !erlaubt.includes(vermarktung)) {
    throw new Error(`src/data/angebot.json: vermarktung ist ${JSON.stringify(vermarktung)}, erlaubt sind ${erlaubt.join(', ')}.`);
  }
  if (typeof statusIstBeispiel !== 'boolean') {
    throw new Error('src/data/angebot.json: statusIstBeispiel muss true oder false sein.');
  }
  return { vermarktung: vermarktung as Vermarktung, statusIstBeispiel };
}

/** Meldet alle falschen Status auf einmal, mit Wohnung und erlaubten Werten. */
export function pruefeStatus<T extends { id: string; status?: unknown }>(wohnungen: readonly T[], vermarktung: Vermarktung) {
  const erlaubt = erlaubteStatus(vermarktung);
  const fehler = wohnungen
    .filter((w) => !(erlaubt as unknown[]).includes(w.status))
    .map((w) => `  ${w.id}: ${JSON.stringify(w.status) ?? 'status fehlt'}`);
  if (fehler.length) {
    throw new Error(`src/data/apartments.json: ungültiger Status\n${fehler.join('\n')}\nErlaubt bei ${vermarktung}: ${erlaubt.join(', ')}`);
  }
  return wohnungen as readonly (Omit<T, 'status'> & { status: Status })[];
}
