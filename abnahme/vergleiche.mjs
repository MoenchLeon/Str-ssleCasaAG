// Vergleicht gemessene Werte mit referenz.json. Aufruf: node abnahme/vergleiche.mjs abnahme/ergebnis/ist.json
import { readFileSync } from 'node:fs';
const soll = JSON.parse(readFileSync(new URL('./referenz.json', import.meta.url)));
const ist = JSON.parse(readFileSync(process.argv[2]));
const nur = process.argv[3]; // optional: nur Schlüssel mit diesem Anfang, z.B. "sued"
let fehler = 0, n = 0;
for (const [k, r] of Object.entries(soll)) {
  if (nur && !nur.split(',').some((p) => k.startsWith(p))) continue;
  const v = ist[k]; n++;
  const zahl = typeof v === 'number' && Number.isFinite(v);
  const ok = 'max' in r ? zahl && v <= r.max
    : typeof r.soll === 'string' ? v === r.soll
    : zahl && Math.abs(v - r.soll) <= r.tol + 1e-9;
  if (!ok) fehler++;
  console.log(`${ok ? 'OK    ' : 'FEHLER'} ${k}: ist ${v ?? 'fehlt'}, soll ${'max' in r ? 'max. ' + r.max : r.soll + (r.tol ? ' ±' + r.tol : '')}`);
}
console.log(`\n${n - fehler} von ${n} Werten erfüllt`);
process.exit(fehler || !n ? 1 : 0);
