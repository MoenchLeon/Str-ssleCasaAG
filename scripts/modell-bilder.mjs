// Bilder der Seite /modell nach abnahme/ergebnis. Aufruf nach npm run build:test: node scripts/modell-bilder.mjs [Namensteil]
// fassade-<haus>-<seite>.png und oeffnungen.json sind die Vorlagen für scripts/ueberlagerung.py [A7].
import { writeFileSync } from 'node:fs';
import { preview } from 'astro';
import { chromium } from '@playwright/test';

const fassade = (haus, name, seite) => [`fassade-${haus}-${seite.toLowerCase().replace('ü', 'ue').replace(/en$/, '')}`, `Haus ${name}, ${seite}`, '21. Juni', false, /Ost|West/.test(seite) ? 1080 : 1920, 1080];
const bilder = [
  ...['Süden', 'Norden', 'Osten', 'Westen'].flatMap((s) => [fassade('sued', 'Süd', s), fassade('nord', 'Nord', s)]),
  ['details-luft-juni', 'Vogelperspektive', '21. Juni', true, 1600, 1000],
  ['details-luft-dezember', 'Vogelperspektive', '21. Dezember', false, 1600, 1000],
  ['details-aufsicht', 'Aufsicht', '21. Juni', false, 1410, 1430],
].filter(([name]) => name.includes(process.argv[2] ?? ''));

const server = await preview({ root: '.', server: { port: 4331 }, logLevel: 'error' });
const browser = await chromium.launch();

async function zeichne(auftraege, erste) {
  if (!auftraege.length) return;
  const seite = await browser.newPage();
  seite.on('pageerror', (e) => { console.error('Seitenfehler:', e.message); process.exitCode = 1; });
  await seite.goto(`http://localhost:${server.port}/modell/`);
  await seite.waitForFunction(() => window.__messen);
  if (erste) writeFileSync('abnahme/ergebnis/oeffnungen.json', JSON.stringify(await seite.evaluate(() => window.__oeffnungen()), (_, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)));
  // Nur die Zeichenfläche, in fester Grösse für den Vergleich mit den Plänen.
  await seite.addStyleTag({ content: '.modell-flaeche{position:fixed;inset:0;width:100vw;height:100vh;border:0}.modell-leiste{position:relative;z-index:1;opacity:0}' });
  for (const [name, ansicht, datum, status, breite, hoehe] of auftraege) {
    await seite.setViewportSize({ width: breite, height: hoehe });
    for (const knopf of [ansicht, datum]) await seite.getByRole('button', { name: knopf }).click();
    const schalter = seite.getByRole('button', { name: 'Status zeigen' });
    if ((await schalter.getAttribute('aria-pressed')) !== String(status)) await schalter.click();
    // Warten, bis der Bildzähler ruht.
    for (let vorher = -1, n = 0; n !== vorher; ) {
      vorher = n;
      await seite.waitForTimeout(400);
      n = await seite.evaluate(() => window.__bilder());
    }
    await seite.screenshot({ path: `abnahme/ergebnis/${name}.png` });
    console.log(name);
  }
}

try {
  // Drei Seiten gleichzeitig, mehr würde den Rechner ohne Grafikkarte überlasten.
  await Promise.all([0, 1, 2].map((i) => zeichne(bilder.filter((_, n) => n % 3 === i), i === 0)));
} finally {
  await browser.close();
  await server.stop();
}
