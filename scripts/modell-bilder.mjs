// Bilder der Seite /modell nach abnahme/ergebnis/volumen-*.png. Aufruf nach npm run build:test: node scripts/modell-bilder.mjs
import { preview } from 'astro';
import { chromium } from '@playwright/test';

const bilder = [
  ['aufsicht', 'Aufsicht', '21. Juni', 1410, 1430],
  ['sued', 'Süden', '21. Juni', 1760, 880],
  ['ost', 'Osten', '21. Juni', 1920, 880],
  ['west', 'Westen', '21. Juni', 1920, 880],
  ['luft-juni', 'Vogelperspektive', '21. Juni', 1600, 1000],
  ['luft-dezember', 'Vogelperspektive', '21. Dezember', 1600, 1000],
  ['aufsicht-dezember', 'Aufsicht', '21. Dezember', 1410, 1430],
];

const server = await preview({ root: '.', server: { port: 4331 }, logLevel: 'error' });
const browser = await chromium.launch();

async function zeichne(auftraege) {
  const seite = await browser.newPage();
  seite.on('pageerror', (e) => { console.error('Seitenfehler:', e.message); process.exitCode = 1; });
  await seite.goto(`http://localhost:${server.port}/modell/`);
  await seite.waitForFunction(() => window.__messen);
  // Nur die Zeichenfläche, in fester Grösse für den Vergleich mit den Plänen.
  await seite.addStyleTag({ content: '.modell-flaeche{position:fixed;inset:0;width:100vw;height:100vh;border:0}.modell-leiste{position:relative;z-index:1;opacity:0}' });
  for (const [name, ansicht, datum, breite, hoehe] of auftraege) {
    await seite.setViewportSize({ width: breite, height: hoehe });
    for (const knopf of [ansicht, datum]) await seite.getByRole('button', { name: knopf }).click();
    // Warten, bis der Bildzähler ruht.
    for (let vorher = -1, n = 0; n !== vorher; ) {
      vorher = n;
      await seite.waitForTimeout(300);
      n = await seite.evaluate(() => window.__bilder());
    }
    await seite.screenshot({ path: `abnahme/ergebnis/volumen-${name}.png` });
    console.log(name);
  }
}

try {
  // Drei Seiten gleichzeitig, mehr würde den Rechner ohne Grafikkarte überlasten.
  await Promise.all([0, 1, 2].map((i) => zeichne(bilder.filter((_, n) => n % 3 === i))));
} finally {
  await browser.close();
  await server.stop();
}
