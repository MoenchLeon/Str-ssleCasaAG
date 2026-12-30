import { expect, test, type Page } from '@playwright/test';

const bilder = (page: Page) => page.evaluate(() => window.__bilder!());
async function ruhe(page: Page) {
  let vorher = -1;
  await expect.poll(async () => { const n = await bilder(page); const still = n === vorher; vorher = n; return still; }, { intervals: [400] }).toBe(true);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/modell/');
  await page.waitForFunction(() => window.__messen && window.__bilder);
  await ruhe(page);
});

test('zeichnet im Ruhezustand keine neuen Bilder, bei Änderung schon [B6]', async ({ page }) => {
  const start = await bilder(page);
  expect(start).toBeGreaterThan(0);
  await page.waitForTimeout(3000);
  expect(await bilder(page)).toBe(start);
  await page.getByRole('button', { name: 'Haus Süd, Süden' }).click();
  await expect.poll(() => bilder(page)).toBeGreaterThan(start);
  await ruhe(page);
  const nachher = await bilder(page);
  await page.getByRole('button', { name: '21. Dezember' }).click();
  await expect.poll(() => bilder(page)).toBeGreaterThan(nachher);
});

test('beide Häuser sind gebaut und die Annahme zu den Nachbarn ist gekennzeichnet [A6, A8]', async ({ page }) => {
  const werte = await page.evaluate(() => window.__messen!());
  expect(werte['sued.balkonseite']).toBe('sued');
  expect(werte['nord.balkonseite']).toBe('nord');
  await expect(page.getByText('Höhen der Nachbarhäuser [OFFEN]')).toBeVisible();
});

test('Budget: Dreiecke, Zeichenaufrufe, Texturen und Anzahl Netze [B2, B3, B4, B5]', async ({ page }) => {
  const a = await page.evaluate(() => window.__aufwand!());
  expect(a.dreiecke).toBeLessThanOrEqual(150_000);
  expect(a.zeichenaufrufe).toBeLessThanOrEqual(100);
  expect(a.textur).toBeLessThanOrEqual(2048);
  expect(a.netze).toBeLessThanOrEqual(80);
  expect(a.instanzen).toBeGreaterThan(1000);
  // Schatten nur bei neuem Sonnenstand: ein weiteres Bild kommt mit weniger Aufrufen aus.
  expect(a.ohneSchatten).toBeLessThan(a.zeichenaufrufe!);
});

test('Klick auf die Fassade wählt die Wohnung, Status steht als Wort und als Beispiel da', async ({ page }) => {
  await expect(page.locator('[data-legende]')).toContainText('Beispiel');
  await page.getByRole('button', { name: 'Haus Süd, Süden' }).click();
  await ruhe(page);
  const flaeche = (await page.locator('canvas').boundingBox())!;
  // Rechts der Mitte auf Höhe 1. OG liegt die Wohnung Ost.
  await page.mouse.click(flaeche.x + flaeche.width * 0.62, flaeche.y + flaeche.height * 0.56);
  await expect(page.locator('[data-auswahl="S-1OG-O"]')).toContainText('Reserviert (Beispiel)');
});

test('Ziehen dreht das Modell und wählt nichts', async ({ page }) => {
  const f = (await page.locator('canvas').boundingBox())!;
  await page.mouse.move(f.x + f.width / 2, f.y + f.height / 2);
  await page.mouse.down();
  await page.mouse.move(f.x + f.width / 2 + 80, f.y + f.height / 2, { steps: 4 });
  await page.mouse.up();
  await expect(page.locator('[data-auswahl]')).toHaveCount(0);
});

const IDS = ['S-EG-W','S-EG-O','S-1OG-W','S-1OG-O','S-2OG-W','S-2OG-O','S-DG-W','S-DG-O',
  'N-EG-W','N-EG-O','N-1OG-W','N-1OG-O','N-2OG-W','N-2OG-O','N-DG-W','N-DG-O'];

test('Speicher: 20 Wohnungswechsel ohne wachsende Geometrien und Texturen [B15]', async ({ page }) => {
  await page.waitForFunction(() => window.__speicher);
  const vorher = await page.evaluate(() => window.__speicher!());
  for (let i = 0; i < 20; i++) {
    await page.evaluate((id) => { window.location.hash = id; }, IDS[i % IDS.length]!);
    await ruhe(page);
  }
  await page.evaluate(() => { window.location.hash = 'wohnungen'; });
  await ruhe(page);
  const nachher = await page.evaluate(() => window.__speicher!());
  expect(nachher.geometrien).toBeLessThanOrEqual(vorher.geometrien);
  expect(nachher.texturen).toBeLessThanOrEqual(vorher.texturen);
});

for (const breite of [360, 768]) {
  test(`kein Querscrollen auf /modell bei ${breite} px`, async ({ page }) => {
    await page.setViewportSize({ width: breite, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(breite);
  });
}
