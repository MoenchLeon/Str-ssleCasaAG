// Lighthouse SEO für alle Seiten, verlangt min. 95 [E7]. Aufruf nach npm run build: npm run seo
// Die Prüfung «is-crawlable» ist ausgenommen: noindex ist bis zur Freigabe Absicht [E4].
import { preview } from 'astro';
import { chromium } from '@playwright/test';
import lighthouse from 'lighthouse';

const PORT = 9333;
const server = await preview({ root: '.', server: { port: 4335 }, logLevel: 'error' });
const browser = await chromium.launch({ args: [`--remote-debugging-port=${PORT}`] });
try {
  for (const pfad of ['/', '/impressum/', '/datenschutz/']) {
    const { lhr } = await lighthouse(`http://localhost:${server.port}${pfad}`, { port: PORT, onlyCategories: ['seo'], skipAudits: ['is-crawlable'], logLevel: 'error' });
    const punkte = Math.round(lhr.categories.seo.score * 100);
    const fehler = Object.values(lhr.audits).filter((a) => a.score !== null && a.score < 1).map((a) => a.id);
    console.log(`${pfad} SEO ${punkte}${fehler.length ? `, nicht erfüllt: ${fehler.join(', ')}` : ''}`);
    if (punkte < 95) process.exitCode = 1;
  }
} finally {
  await browser.close();
  await server.stop();
}
