// Bilder der Startseite für die Freigabe nach abnahme/ergebnis/design-*.png, bei 390, 768 und 1440 px.
// Aufruf nach npm run build:test: node scripts/seiten-bilder.mjs [Namensteil]
import { preview } from 'astro';
import { chromium } from '@playwright/test';

const groessen = { 390: 844, 768: 1024, 1440: 900 };
const ansichten = { start: '/', filter: '/', wohnung: '/#N-1OG-O', dach: '/#S-DG-W', impressum: '/impressum/' };
const auftraege = Object.entries(ansichten).flatMap(([name, pfad]) => Object.entries(groessen).map(([breite, hoehe]) => ({ name: `${name}-${breite}`, art: name, pfad, breite: +breite, hoehe })))
  .filter((a) => a.name.includes(process.argv[2] ?? ''));

const server = await preview({ root: '.', server: { port: 4334 }, logLevel: 'error' });
// Unter Windows mit Grafikkarte, sonst dauert das Zeichnen zu lange.
const browser = await chromium.launch({ args: process.platform === 'win32' ? ['--enable-gpu', '--use-angle=d3d11'] : [] });

async function zeichne({ name, art, pfad, breite, hoehe }) {
  const seite = await browser.newPage({ viewport: { width: breite, height: hoehe }, reducedMotion: 'reduce', hasTouch: breite < 1000 });
  seite.setDefaultTimeout(10000);
  seite.on('pageerror', (e) => { console.error(`${name}: ${e.message}`); process.exitCode = 1; });
  await seite.goto(`http://localhost:${server.port}${pfad}`);
  await seite.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
  if (art === 'filter') {
    if (breite < 1024) await seite.getByRole('button', { name: /^Filter/ }).click();
    await seite.getByRole('combobox', { name: 'Zimmer', exact: true }).selectOption('3.5');
  }
  if (pfad.startsWith('/#') || art === 'filter') {
    // Am Handy steht das Modell über der gewählten Wohnung und lädt erst, wenn man es sieht.
    if (breite < 1024) await seite.evaluate(() => document.querySelector('.modell').scrollIntoView());
    await seite.locator('[data-stand="bereit"]').waitFor({ timeout: 20000 });
    await seite.waitForTimeout(800);
  }
  if (art !== 'filter') {
    // Bilder laden erst beim Scrollen.
    await seite.evaluate(() => Promise.all([...document.querySelectorAll('img[loading="lazy"]')].map((b) => { b.loading = 'eager'; return b.decode().catch(() => {}); })));
  }
  await seite.screenshot({ path: `abnahme/ergebnis/design-${name}.png`, fullPage: art === 'start' || art === 'impressum' });
  if (art === 'wohnung' || art === 'dach') await seite.locator('.detail').screenshot({ path: `abnahme/ergebnis/design-${name}-detail.png` });
  await seite.close();
  console.log(name);
}

try {
  // Drei Seiten gleichzeitig, mehr würde den Rechner ohne Grafikkarte überlasten.
  await Promise.all([0, 1, 2].map(async (i) => { for (const a of auftraege.filter((_, n) => n % 3 === i)) await zeichne(a); }));
} finally {
  await browser.close();
  await server.stop();
}
