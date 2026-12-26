import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';

interface Eintrag { id: string; haus: string; geschoss: string; lage: string; zimmer: number }
/** Direkt aus der Datei, Playwright lädt JSON nicht über die Importe der Seite. */
export const wohnungen = JSON.parse(readFileSync('src/data/apartments.json', 'utf8')) as Eintrag[];

/** Seite öffnen und warten, bis alle interaktiven Teile bereit sind. */
export async function oeffne(page: Page, pfad = '/') {
  await page.goto(pfad);
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
}

export const blick = (page: Page) => page.evaluate(() => window.__pruefblick!());

/** Wartet, bis keine neuen Bilder mehr gezeichnet werden, die Kamera also steht. */
export async function ruhe(page: Page) {
  let vorher = -1;
  await expect.poll(async () => {
    const n = await page.evaluate(() => window.__bilder!());
    const still = n === vorher;
    vorher = n;
    return still;
  }, { intervals: [250], timeout: 15000 }).toBe(true);
}

export async function starteModell(page: Page) {
  const knopf = page.getByRole('button', { name: '3D-Modell starten' });
  // Startet 3D schon von selbst, verschwindet der Knopf vor dem Klick. Das ist in Ordnung.
  if (await knopf.isVisible()) await knopf.click({ timeout: 2000 }).catch(() => {});
  await expect(page.locator('.modell')).toHaveAttribute('data-stand', 'bereit', { timeout: 20000 });
  await page.waitForFunction(() => window.__pruefblick);
  await ruhe(page);
}
