// Listet alle [OFFEN] mit Datei und Zeile [E3]. Aufruf: npm run offen
// Auftragsdateien erklären den Vermerk nur und zählen deshalb nicht.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.argv[2] ?? '.';
const auftrag = new Set(['ABDECKUNG.md', 'CHECKLISTE.md', 'CLAUDE.md', 'PLAN.md', 'START.md', 'BEWEIS.md']);
const textdatei = /\.(astro|tsx?|m?js|json|css|mdx?|html|svg|txt)$/;

const ordner = ['src', 'docs', 'public', 'renders']
  .map((o) => join(root, o))
  .filter((o) => existsSync(o))
  .flatMap((o) => readdirSync(o, { recursive: true, withFileTypes: true }))
  .filter((d) => d.isFile())
  .map((d) => join(d.parentPath, d.name));
const oben = readdirSync(root).filter((f) => f.endsWith('.md') && !auftrag.has(f)).map((f) => join(root, f));

let n = 0;
for (const datei of [...oben, ...ordner].filter((f) => textdatei.test(f)).sort()) {
  readFileSync(datei, 'utf8').split(/\r?\n/).forEach((zeile, i) => {
    if (!zeile.includes('[OFFEN]')) return;
    n++;
    console.log(`${relative(root, datei).replaceAll('\\', '/')}:${i + 1}: ${zeile.trim()}`);
  });
}
console.log(`${n} offene Angaben`);
