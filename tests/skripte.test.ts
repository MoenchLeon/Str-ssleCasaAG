import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';

let root: string;
const schreibe = (datei: string, inhalt: string) => {
  mkdirSync(dirname(join(root, datei)), { recursive: true });
  writeFileSync(join(root, datei), inhalt);
};
const starte = (skript: string) => spawnSync(process.execPath, [`scripts/${skript}`, root], { encoding: 'utf8' });

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'struktur-'));
  schreibe('src/data/apartments.json', '[{"flaeche": 115.33, "preis": 1250000, "zimmer": 4.5}]');
  schreibe('src/pages/index.astro', "---\nimport Base from '../layouts/Base.astro';\n---\n<Base titel=\"Test\" />\n");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('pruefe-struktur meldet Verstösse', () => {
  test('saubere Struktur besteht', () => {
    schreibe('src/lib/ok.ts', '// Fläche 115.33 m2 steht im Plan\nexport const faktor = 0.5;\nexport const zimmer = 4.5;\n');
    const r = starte('pruefe-struktur.mjs');
    expect(r.stdout).toContain('Struktur in Ordnung');
    expect(r.status).toBe(0);
  });

  test.each([
    ['D1', 'mehr als 200 Zeilen', 'src/lib/lang.ts', 'export {};\n'.repeat(201)],
    ['D1', 'Logik im Seitenkopf', 'src/pages/a.astro', '---\nconst x = [1].map((n) => n);\n---\n<p>Hallo</p>\n'],
    ['D1', 'Logik im Markup', 'src/pages/a.astro', '<ul>{liste.map((n) => <li>{n}</li>)}</ul>\n'],
    ['D2', 'Planwert', 'src/lib/a.ts', 'export const x = 115.33;\n'],
    ['D2', 'Preis mit Trennzeichen', 'src/components/a.tsx', "export const t = \"1'250'000\";\n"],
    ['D2', 'Fläche im Text', 'src/components/a.astro', '<p>98 m²</p>\n'],
    ['D2', 'benanntes Mass', 'src/lib/a.ts', 'export const balkonTiefe = 2;\n'],
    ['D3', 'House.tsx fehlt', 'src/components/three/Roof.tsx', 'export {};\n'],
    ['D3', 'zweites Haus', 'src/components/three/HouseNord.tsx', 'export {};\n'],
  ])('%s: %s', (code, _name, datei, inhalt) => {
    schreibe(datei, inhalt);
    const r = starte('pruefe-struktur.mjs');
    expect(r.stdout).toContain(`FEHLER ${code}`);
    expect(r.status).toBe(1);
  });
});

test('offen listet Datei und Zeile, aber keine Auftragsdateien [E3]', () => {
  schreibe('src/lib/a.ts', '\n// Telefon [OFFEN]\n');
  schreibe('CLAUDE.md', 'Fehlendes als [OFFEN] markieren\n');
  const r = starte('offen.mjs');
  expect(r.stdout).toContain('src/lib/a.ts:2:');
  expect(r.stdout).toContain('1 offene Angaben');
});
