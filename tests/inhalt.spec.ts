import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { oeffne, starteModell } from './hilfen';

const seiten = ['/', '/modell/', '/impressum/', '/datenschutz/'];

test('Jedes Bild und das Modell tragen einen sichtbaren Hinweis [A13]', async ({ page }) => {
  await oeffne(page);
  // Kein Bild ohne Kennzeichnung.
  expect(await page.locator('img:not([data-visualisierung] img)').count()).toBe(0);
  const pruefe = async (anzahl: number) => {
    const alle = page.locator('[data-visualisierung]');
    await expect(alle).toHaveCount(anzahl);
    for (const teil of await alle.all()) {
      const hinweis = teil.locator('[data-hinweis]');
      await hinweis.scrollIntoViewIfNeeded();
      await expect(hinweis).toBeInViewport();
      await expect(hinweis).toContainText('Visualisierung, Änderungen vorbehalten');
      if (await teil.locator('picture').count()) await expect(hinweis).toContainText('KI-unterstützt');
    }
  };
  await pruefe(6);
  await page.evaluate(() => window.scrollTo(0, 0));
  await starteModell(page);
  await pruefe(6);
  await oeffne(page, '/modell/');
  await pruefe(1);
});

test('Impressum und Datenschutz sind im Fuss jeder Seite verlinkt [E1, E2]', async ({ page }) => {
  for (const pfad of ['/', '/impressum/', '/datenschutz/']) {
    for (const [name, titel] of [['Impressum', 'Impressum'], ['Datenschutz', 'Datenschutzerklärung']] as const) {
      await page.goto(pfad);
      await page.locator('footer').getByRole('link', { name }).click();
      await expect(page.locator('h1')).toHaveText(titel);
    }
  }
  await page.goto('/impressum/');
  await expect(page.locator('main')).toContainText('Strässle Casa AG');
});

test('Gebaute Seite enthält kein PDF, keinen Schutzraum und keine Technikräume [E5]', () => {
  const dateien = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((d) => d.isFile());
  expect(dateien.length).toBeGreaterThan(10);
  for (const d of dateien) {
    const inhalt = readFileSync(join(d.parentPath, d.name));
    expect(d.name, 'Dateiname').not.toMatch(/\.pdf$|seite-\d|plaene/i);
    expect(inhalt.subarray(0, 5).toString('latin1'), d.name).not.toBe('%PDF-');
    if (/\.(html|js|css|svg|json|txt|xml)$/.test(d.name)) expect(inhalt.toString('utf8'), d.name).not.toMatch(/schutzr(aum|äume)|technikr(aum|äume)|haustechnik|heizung|elektror|plaene\.pdf/i);
  }
});

test('Keine Anfragen an fremde Server [E6]', async ({ page, baseURL }) => {
  const fremd: string[] = [];
  page.on('request', (r) => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(baseURL!)) fremd.push(r.url()); });
  for (const pfad of seiten) {
    await oeffne(page, pfad);
    if (pfad === '/') {
      await starteModell(page);
      await page.locator('[data-wohnung="S-DG-W"]').click();
      for (const bild of await page.locator('picture img').all()) await bild.scrollIntoViewIfNeeded();
    }
    await page.waitForLoadState('networkidle');
  }
  expect(fremd).toEqual([]);
  expect(await page.evaluate(() => document.fonts.check('16px Archivo'))).toBe(true);
  expect(await page.context().cookies()).toEqual([]);
});

test('Titel, Beschreibung, Vorschaubild und Alt-Texte, bis zur Freigabe noindex [E7, E4]', async ({ page, request }) => {
  const titel = new Set<string>();
  for (const pfad of seiten) {
    await page.goto(pfad);
    titel.add(await page.title());
    const text = async (s: string) => (await page.locator(s).getAttribute('content')) ?? '';
    const beschreibung = await text('meta[name="description"]');
    expect(beschreibung.length, pfad).toBeGreaterThan(40);
    expect(beschreibung.length, pfad).toBeLessThanOrEqual(160);
    expect(await text('meta[name="robots"]')).toContain('noindex');
    const bild = await request.get(await text('meta[property="og:image"]'));
    expect(bild.headers()['content-type']).toBe('image/jpeg');
    await expect(page.locator('h1')).toHaveCount(1);
    for (const b of await page.locator('img').all()) expect(((await b.getAttribute('alt')) ?? '').length).toBeGreaterThan(20);
  }
  expect(titel.size).toBe(seiten.length);
});

test('Formular ist als Demo gekennzeichnet und sendet nichts [E8]', async ({ page }) => {
  await oeffne(page);
  await expect(page.locator('[data-demo]')).toBeVisible();
  await expect(page.locator('[data-demo]')).toContainText('sendet noch nichts');
  await expect(page.getByRole('button', { name: 'Senden (Demo)' })).toBeDisabled();
  const anfragen: string[] = [];
  page.on('request', (r) => { if (r.method() !== 'GET') anfragen.push(r.url()); });
  await page.getByLabel('Name', { exact: true }).fill('Test');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  expect(anfragen).toEqual([]);
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Test');
});
