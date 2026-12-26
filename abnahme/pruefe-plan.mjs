// Prüft, ob jeder Punkt der Checkliste in genau der vorgesehenen Phase beauftragt ist und einen Nachweis hat.
import { readFileSync, readdirSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const liste = JSON.parse(readFileSync(new URL('abnahme/checkliste.json', root)));
const dateien = readdirSync(new URL('prompts/', root)).filter((f) => /^\d\d-/.test(f)).sort();
const text = Object.fromEntries(dateien.map((f) => [f.slice(0, 2), readFileSync(new URL('prompts/' + f, root), 'utf8')]));
const tags = (t) => new Set([...t.matchAll(/\[([A-E]\d+(?:, ?[A-E]\d+)*)\]/g)].flatMap((m) => m[1].split(/, ?/)));
let fehler = 0;
for (const p of liste) {
  const maengel = [];
  if (!text[p.phase] || !tags(text[p.phase]).has(p.id)) maengel.push(`kein Auftrag in Phase ${p.phase}`);
  if (!p.nachweis) maengel.push('kein Nachweis');
  if (!p.quelle) maengel.push('keine Quelle');
  if (maengel.length) { fehler++; console.log(`FEHLT ${p.id} ${p.fehler}: ${maengel.join(', ')}`); }
}
const bekannt = new Set(liste.map((p) => p.id));
for (const [ph, t] of Object.entries(text)) for (const id of tags(t)) if (!bekannt.has(id)) { fehler++; console.log(`UNBEKANNT ${id} in Phase ${ph}`); }
console.log(`${liste.length - fehler} von ${liste.length} Punkten im Plan abgedeckt`);
process.exit(fehler ? 1 : 0);
