// Bildvorlagen nach renders/, 2400 x 1600 px, dazu renders/kameras.json [A11].
// Aufruf nach npm run build:test: node scripts/vorlagen.mjs [Namensteil]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { preview } from 'astro';
import { chromium } from '@playwright/test';

const alle = JSON.parse(readFileSync('src/data/vorlagen.json', 'utf8'));
const auswahl = alle.filter((v) => v.name.includes(process.argv[2] ?? ''));
mkdirSync('renders', { recursive: true });
const server = await preview({ root: '.', server: { port: 4332 }, logLevel: 'error' });
const browser = await chromium.launch();
try {
  const seite = await browser.newPage({ viewport: { width: 2400, height: 1600 } });
  seite.on('pageerror', (e) => { console.error('Seitenfehler:', e.message); process.exitCode = 1; });
  await seite.goto(`http://localhost:${server.port}/modell/`);
  await seite.waitForFunction(() => window.__vorlage);
  await seite.addStyleTag({ content: 'body{overflow:hidden}.modell-flaeche{position:fixed;inset:0;z-index:9;width:100vw;height:100vh;border:0}' });
  for (const v of auswahl) {
    await seite.evaluate((w) => window.__vorlage(w), v);
    for (let vorher = -1, n = 0; n !== vorher; ) {
      vorher = n;
      await seite.waitForTimeout(700);
      n = await seite.evaluate(() => window.__bilder());
    }
    await seite.screenshot({ path: `renders/${v.name}.png` });
    console.log(v.name);
  }
  const blatt = await seite.evaluate((liste) => liste.map((v) => window.__kamerablatt(v)), alle);
  writeFileSync('renders/kameras.json', `${JSON.stringify(blatt, null, 1)}\n`);
} finally {
  await browser.close();
  await server.stop();
}
