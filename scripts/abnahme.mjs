// Startet die gebaute Seite, schreibt Messwerte nach abnahme/ergebnis/ist.json und vergleicht mit referenz.json.
// Aufruf: npm run abnahme              alle Werte
//         npm run abnahme -- sued,nord nur Schlüssel mit diesem Anfang
// Gerüst: Gebäudewerte liefert ab Phase 3 window.__messen(), Webwerte kommen in Phase 4 und 7 dazu.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { preview } from 'astro';
import { chromium } from '@playwright/test';

const ziel = 'abnahme/ergebnis/ist.json';

async function messeGebaeude(browser, basis) {
  if (!existsSync('dist/modell/index.html')) {
    console.log('Hinweis: Seite /modell fehlt noch (Phase 3), keine Gebäudewerte.');
    return {};
  }
  const seite = await browser.newPage();
  await seite.goto(`${basis}/modell/`);
  await seite.waitForFunction(() => typeof window.__messen === 'function', null, { timeout: 15000 });
  return seite.evaluate(() => window.__messen());
}

if (!existsSync('dist/index.html')) {
  console.error('dist fehlt, zuerst npm run build');
  process.exit(1);
}

const server = await preview({ root: '.', server: { port: 4330 }, logLevel: 'error' });
let ist = {};
try {
  const browser = await chromium.launch();
  try {
    const basis = `http://localhost:${server.port}`;
    const seite = await browser.newPage();
    const antwort = await seite.goto(basis);
    if (!antwort?.ok()) throw new Error(`Startseite antwortet mit ${antwort?.status()}`);
    ist = { ...(await messeGebaeude(browser, basis)) };
  } finally {
    await browser.close();
  }
} finally {
  await server.stop();
}

mkdirSync('abnahme/ergebnis', { recursive: true });
writeFileSync(ziel, JSON.stringify(ist, null, 1) + '\n');
const { status } = spawnSync(process.execPath, ['abnahme/vergleiche.mjs', ziel, ...process.argv.slice(2)], { stdio: 'inherit' });
process.exit(status ?? 1);
