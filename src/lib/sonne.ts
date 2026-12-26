// Sonnenstand für Schönholzerswilen mit suncalc. Version 2 liefert Grad, Azimut ab Norden im Uhrzeigersinn.
import { getPosition } from 'suncalc';
import { bogenmass, plan } from './geometrie';

const { breitengrad, laengengrad, zeitzone } = plan.standort;

export interface Zeit { monat: number; tag: number; stunde: number }

export const STICHTAGE = {
  juni: { name: '21. Juni, 12 Uhr', monat: 6, tag: 21, stunde: 12 },
  dezember: { name: '21. Dezember, 12 Uhr', monat: 12, tag: 21, stunde: 12 },
} as const;
export type Stichtag = keyof typeof STICHTAGE;
export const JAHR = 2026;

/** Uhrzeit am Ort (mit Sommerzeit) als Zeitpunkt. */
export function zeitpunkt(monat: number, tag: number, stunde: number) {
  const utc = new Date(Date.UTC(JAHR, monat - 1, tag, stunde));
  const teil = new Intl.DateTimeFormat('en', { timeZone: zeitzone, hour: 'numeric', hourCycle: 'h23' }).format(utc);
  const versatz = (Number(teil) - utc.getUTCHours() + 24) % 24;
  return new Date(utc.getTime() - versatz * 3_600_000);
}

export function sonnenstand(wann: Stichtag | Zeit) {
  const { monat, tag, stunde } = typeof wann === 'string' ? STICHTAGE[wann] : wann;
  const { azimuth, altitude } = getPosition(zeitpunkt(monat, tag, stunde), breitengrad, laengengrad);
  const [a, h] = [bogenmass(azimuth), bogenmass(altitude)];
  const richtung = [Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h)] as const;
  return { azimut: azimuth, hoehenwinkel: altitude, richtung };
}
