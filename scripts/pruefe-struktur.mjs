// Prüft Dateigrösse, Seiten ohne Logik, Masse nur in src/data und genau eine House.tsx [D1, D2, D3].
// Aufruf: npm run pruefe:struktur   (optional: anderer Projektordner als Argument)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';

const root = process.argv[2] ?? '.';
const src = join(root, 'src');
const fehler = [];
const lies = (p) => readFileSync(p, 'utf8');
const dateien = readdirSync(src, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile() && /\.(astro|tsx?|jsx?|mjs|css|json|mdx?|html)$/.test(d.name))
  .map((d) => join(d.parentPath, d.name))
  .map((pfad) => ({ pfad, rel: relative(root, pfad).replaceAll('\\', '/') }));
const istDaten = (rel) => rel.startsWith('src/data/');

// Kommentare durch Leerzeichen ersetzen, damit Zeilennummern stimmen.
const leer = (s) => s.replace(/[^\n]/g, ' ');
const ohneKommentare = (t) =>
  t.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, leer).replace(/(^|[^:"'`\w])\/\/.*$/gm, (m, vor) => vor + leer(m.slice(vor.length)));
const zeileVon = (t, i) => t.slice(0, i).split('\n').length;

// D1: Dateigrösse. JSON in src/data ist ausgenommen, das sind Datensätze und kein Code.
for (const { pfad, rel } of dateien) {
  if (istDaten(rel) && rel.endsWith('.json')) continue;
  const zeilen = lies(pfad).trimEnd().split(/\r?\n/).length;
  if (zeilen > 200) fehler.push(`D1 ${rel}: ${zeilen} Zeilen, erlaubt sind 200`);
}

// D1: Seiten dürfen nur importieren und zusammensetzen.
for (const { pfad, rel } of dateien.filter((d) => d.rel.startsWith('src/pages/'))) {
  if (/\.mdx?$/.test(rel)) continue;
  if (!rel.endsWith('.astro')) { fehler.push(`D1 ${rel}: in src/pages sind nur .astro und .md erlaubt`); continue; }
  const text = ohneKommentare(lies(pfad));
  const kopf = /^\s*---\r?\n([\s\S]*?)\r?\n?---/.exec(text);
  const rest = (kopf?.[1] ?? '')
    .replace(/^\s*import\s[\s\S]*?['"][^'"]+['"];?/gm, '')
    .replace(/^\s*export\s*\{[^}]*\}\s*from\s*['"][^'"]+['"];?/gm, '')
    .replace(/^\s*export const prerender = (true|false);?/gm, '')
    .trim();
  if (rest) fehler.push(`D1 ${rel}: Logik im Kopf der Seite: ${rest.split('\n')[0].trim()}`);
  const vorlage = kopf ? text.slice(kopf[0].length) : text;
  if (/<script|=>|&&|\|\||\{[^{}]*\?[^{}]*:[^{}]*\}/.test(vorlage)) fehler.push(`D1 ${rel}: Logik im Markup der Seite`);
}

// D2: Werte aus src/data und referenz.json, die unverwechselbar genug sind, um sie im Code zu erkennen.
const werte = new Set();
const sammle = (v) => {
  if (typeof v === 'number') {
    const a = Math.abs(v);
    const stellen = (String(v).split('.')[1] ?? '').length;
    if ((stellen >= 1 && a >= 10) || (stellen >= 2 && a >= 2) || stellen >= 3 || (stellen === 0 && a >= 10000)) werte.add(a);
  } else if (v && typeof v === 'object') Object.values(v).forEach(sammle);
};
for (const { pfad, rel } of dateien) if (istDaten(rel) && rel.endsWith('.json')) sammle(JSON.parse(lies(pfad)));
const referenz = join(root, 'abnahme/referenz.json');
if (existsSync(referenz)) {
  for (const [k, r] of Object.entries(JSON.parse(lies(referenz)))) if (/^(sued|nord)\./.test(k)) sammle(r.soll);
}

const zahl = /(?<![\w.#])\d+(?:['’_]\d{3})*(?:\.\d+)?(?![\w]*[\d.])/g;
const verdacht = [
  [/\d(?:[.,]\d+)?\s?(?:m²|m2\b|m<sup>2)/g, 'Fläche'],
  [/\d[.,]\d+\s?m\b/g, 'Mass'],
  [/\b(?:CHF|Fr\.)\s?\d/g, 'Preis'],
];
const benannt = /(?:breite|h(?:oe|ö)he|tiefe|l(?:ae|ä)nge|fl(?:ae|ä)che|preis|neigung|kote|dicke)\w*["']?\s*(?::\s*number\s*)?[:=]\s*\{?\s*-?(?!0(?![.\d]))\d[\d.]*/gi;
const formen = /\bargs=\{\[[^\]]*\d\.\d[^\]]*\]\}/g;

for (const { pfad, rel } of dateien.filter((d) => !istDaten(d.rel))) {
  const text = ohneKommentare(lies(pfad));
  const css = rel.endsWith('.css');
  const treffer = new Map();
  const melde = (i, art, was) => { const z = zeileVon(text, i); if (!treffer.has(z)) treffer.set(z, `D2 ${rel}:${z}: ${art} ausserhalb von src/data: ${was}`); };
  for (const [regex, art] of verdacht) for (const m of text.matchAll(regex)) melde(m.index, art, m[0]);
  if (!css) {
    for (const m of text.matchAll(zahl)) if (werte.has(Number(m[0].replace(/['’_]/g, '')))) melde(m.index, 'Planwert', m[0]);
    for (const m of text.matchAll(benannt)) melde(m.index, 'Mass', m[0]);
    if (rel.startsWith('src/components/three/')) for (const m of text.matchAll(formen)) melde(m.index, 'Mass', m[0]);
  }
  fehler.push(...treffer.values());
}

// D3: Ab Phase 3, erkennbar an der ersten Datei in components/three oder der Seite modell.
const haeuser = dateien.filter((d) => basename(d.rel) === 'House.tsx');
const abPhase3 = dateien.some((d) => /^src\/(components\/three\/|pages\/modell)/.test(d.rel));
if (haeuser.length > 1 || (abPhase3 && haeuser.length !== 1)) fehler.push(`D3 genau eine House.tsx verlangt, gefunden: ${haeuser.length}`);
for (const { rel } of dateien) {
  if (/^(house|haus).+\.[jt]sx$/i.test(basename(rel))) fehler.push(`D3 ${rel}: zweite Haus-Komponente, stattdessen House.tsx mit Parametern`);
}

fehler.forEach((f) => console.log(`FEHLER ${f}`));
console.log(fehler.length ? `${fehler.length} Verstösse` : `Struktur in Ordnung (${dateien.length} Dateien, House.tsx ${abPhase3 ? 'geprüft' : 'erst ab Phase 3 nötig'})`);
process.exit(fehler.length ? 1 : 0);
