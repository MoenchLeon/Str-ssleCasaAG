// Geprüfte Daten für die ganze Seite. Komponenten importieren von hier, nie direkt aus src/data.
import angebotRoh from '../data/angebot.json';
import wohnungenRoh from '../data/apartments.json';
import { erlaubteStatus, pruefeAngebot, pruefeStatus, STATUS, VERMARKTUNG, type Art } from './status';

interface WohnungRoh {
  id: string;
  haus: string;
  geschoss: string;
  lage: string;
  zimmer: number;
  flaeche: number;
  estrich: number | null;
  aussenart: string;
  aussenflaeche: number;
  raeume: Record<string, number | undefined>;
  preis: number | null;
  mietpreis: number | null;
  status: string;
}

export const angebot = pruefeAngebot(angebotRoh);
export const arten: readonly Art[] = VERMARKTUNG[angebot.vermarktung];
export const wohnungen = pruefeStatus(wohnungenRoh as WohnungRoh[], angebot.vermarktung);
/** Status, die bei der eingestellten Vermarktung vorkommen können, für Legenden. */
export const erlaubteZeichen = erlaubteStatus(angebot.vermarktung);
export type Wohnung = (typeof wohnungen)[number];

const verschiedene = <T>(werte: T[]) => [...new Set(werte)];
export const haeuser = verschiedene(wohnungen.map((w) => w.haus));
export const geschosse = verschiedene(wohnungen.map((w) => w.geschoss));
export const zimmerzahlen = verschiedene(wohnungen.map((w) => w.zimmer)).sort((a, b) => a - b);
export const anzahlFrei = wohnungen.filter((w) => w.status === 'frei').length;

export const istVergeben = (w: Wohnung) => STATUS[w.status].vergeben;
export const lageText = (w: Wohnung) => `Haus ${w.haus}, ${w.geschoss}, ${w.lage}`;
export const flaecheText = (wert: number) => `${wert.toFixed(2)} m²`;

/** Balkone und Sitzplätze liegen auf der Balkonseite des Hauses, Loggien im Giebel. */
export function ausrichtung(w: Wohnung) {
  const seite = w.aussenart === 'Loggia' ? w.lage : w.haus;
  return `nach ${seite === 'West' ? 'Westen' : seite === 'Ost' ? 'Osten' : `${seite}en`}`;
}

/** Eine Zeile pro Angebotsart. Fehlende Preise bleiben als offen erkennbar [E3]. */
export function preise(w: Wohnung) {
  if (istVergeben(w)) return [];
  return arten.map((art) => {
    const betrag = art === 'miete' ? w.mietpreis : w.preis;
    const text = betrag === null ? 'Preis auf Anfrage' : `CHF ${betrag.toLocaleString('de-CH')}`;
    return { art, name: art === 'miete' ? 'Miete pro Monat' : 'Kaufpreis', kurz: art === 'miete' ? 'Miete' : 'Kauf', text };
  });
}
