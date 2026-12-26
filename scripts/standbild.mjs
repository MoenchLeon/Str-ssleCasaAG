// Standbild des Modells für die Startseite [B8], gleicher Blick wie beim Start von 3D. Ohne Statuszeichen, damit es nie veraltet.
// Aufruf nach npm run build:test: node scripts/standbild.mjs   Danach neu bauen.
import { preview } from 'astro';
import { chromium } from '@playwright/test';

const server = await preview({ root: '.', server: { port: 4333 }, logLevel: 'error' });
const browser = await chromium.launch();
try {
  const seite = await browser.newPage({ viewport: { width: 1920, height: 1200 } });
  await seite.goto(`http://localhost:${server.port}/modell/`);
  await seite.waitForFunction(() => window.__bilder);
  await seite.getByRole('button', { name: 'Status zeigen' }).click();
  await seite.addStyleTag({ content: 'body{overflow:hidden}.modell-flaeche{position:fixed!important;inset:0;z-index:9;width:100vw!important;height:100vh!important;border:0!important}' });
  for (let vorher = -1, n = 0; n !== vorher; ) {
    vorher = n;
    await seite.waitForTimeout(700);
    n = await seite.evaluate(() => window.__bilder());
  }
  await seite.screenshot({ path: 'src/assets/modell-standbild.png' });
} finally {
  await browser.close();
  await server.stop();
}
