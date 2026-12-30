// Startet die gebaute Seite, schreibt Messwerte nach abnahme/ergebnis/ist.json und vergleicht mit referenz.json.
// Aufruf: npm run abnahme              alle Werte
//         npm run abnahme -- sued,nord nur Schlüssel mit diesem Anfang
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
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
  const { gebaeude, a } = await seite.evaluate(() => ({ gebaeude: window.__messen(), a: window.__aufwand() }));
  console.log(`Aufwand: ${JSON.stringify(a)}`);
  return { ...gebaeude, 'web.dreiecke': a.dreiecke, 'web.drawcalls': a.zeichenaufrufe, 'web.textur': a.textur };
}

function messeJsBundles() {
  const ordner = 'dist/_astro';
  if (!existsSync(ordner)) return {};
  const dateien = readdirSync(ordner).filter((f) => f.endsWith('.js'));
  let startBytes = 0;
  let dreiBytes = 0;
  for (const datei of dateien) {
    const inhalt = readFileSync(`${ordner}/${datei}`);
    const gz = gzipSync(inhalt).length;
    const ist3D = inhalt.includes('BufferGeometry') || inhalt.includes('WebGLRenderer');
    if (ist3D) dreiBytes += gz;
    else startBytes += gz;
  }
  return {
    'web.startjs': Math.round((startBytes / 1024) * 10) / 10,
    'web.dreidmb': Math.round((dreiBytes / (1024 * 1024)) * 100) / 100,
  };
}

async function messeWebVitals(browser, basis) {
  const seite = await browser.newPage({ viewport: { width: 360, height: 800 } });
  const cdp = await seite.context().newCDPSession(seite);
  await cdp.send('Performance.enable');
  let heroKb = 0;
  seite.on('response', async (r) => {
    const url = r.url();
    if (/\.(avif|webp|jpe?g|png)(\?|$)/i.test(url)) {
      const body = await r.body().catch(() => null);
      if (body && body.length > heroKb * 1024) heroKb = Math.round((body.length / 1024) * 10) / 10;
    }
  });
  await seite.goto(basis, { waitUntil: 'networkidle' });
  await seite.waitForTimeout(3000);
  const vitals = await seite.evaluate(() => new Promise((resolve) => {
    const ergebnis = { lcp: 0, cls: 0, tbt: 0 };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) ergebnis.lcp = e.startTime; })
      .observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) ergebnis.cls += e.value; })
      .observe({ type: 'layout-shift', buffered: true });
    for (const e of performance.getEntriesByType('longtask')) ergebnis.tbt += Math.max(0, e.duration - 50);
    setTimeout(() => resolve(ergebnis), 500);
  }));
  await seite.close();
  return {
    'web.hero': heroKb,
    'web.lcp': Math.round((vitals.lcp / 1000) * 100) / 100,
    'web.cls': Math.round(vitals.cls * 1000) / 1000,
    'web.tbt': Math.round(vitals.tbt),
  };
}

if (!existsSync('dist/index.html')) {
  console.error('dist fehlt, zuerst npm run build');
  process.exit(1);
}

const jsBundles = messeJsBundles();
const server = await preview({ root: '.', server: { port: 4330 }, logLevel: 'error' });
let ist = {};
try {
  const browser = await chromium.launch();
  try {
    const basis = `http://localhost:${server.port}`;
    const seite = await browser.newPage();
    const antwort = await seite.goto(basis);
    if (!antwort?.ok()) throw new Error(`Startseite antwortet mit ${antwort?.status()}`);
    ist = { ...(await messeGebaeude(browser, basis)), ...jsBundles, ...(await messeWebVitals(browser, basis)) };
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
