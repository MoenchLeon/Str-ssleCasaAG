import { devices, expect, test, type Page } from '@playwright/test';
import { blick, oeffne, starteModell } from './hilfen';

const { defaultBrowserType: _, ...handy } = devices['Pixel 7'];
test.use(handy);

/** Ein Finger wischt über die Mitte des Modells nach oben. */
async function wische(page: Page) {
  const f = (await page.locator('.modell-buehne').boundingBox())!;
  const cdp = await page.context().newCDPSession(page);
  const finger = (t: number) => [{ x: f.x + f.width / 2 + 40 * t, y: f.y + f.height / 2 - 120 * t }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: finger(0) });
  for (let i = 1; i <= 10; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: finger(i / 10) });
    await page.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(300);
}

test('Ein Finger scrollt die Seite, das Modell reagiert erst nach Antippen [C3]', async ({ page }) => {
  await oeffne(page);
  await starteModell(page);
  const hoehe = () => page.evaluate(() => window.scrollY);
  const zurueck = () => page.evaluate(() => window.scrollTo(0, 0));

  await zurueck();
  const start = (await blick(page)).kamera;
  await wische(page);
  expect(await hoehe()).toBeGreaterThan(50);
  expect((await blick(page)).kamera).toEqual(start);

  await zurueck();
  await page.getByRole('button', { name: 'Antippen und Modell drehen' }).tap();
  await wische(page);
  expect(await hoehe()).toBe(0);
  const gedreht = (await blick(page)).kamera;
  expect(gedreht).not.toEqual(start);

  await page.getByRole('button', { name: 'Drehen beenden' }).tap();
  await zurueck();
  await wische(page);
  expect(await hoehe()).toBeGreaterThan(50);
  expect((await blick(page)).kamera).toEqual(gedreht);
});

test('Antippen einer Wohnung im Modell lässt die Seite stehen und führt zum Grundriss', async ({ page }) => {
  await oeffne(page);
  await starteModell(page);
  await page.getByRole('button', { name: 'Antippen und Modell drehen' }).tap();
  await expect(page.getByRole('button', { name: 'Drehen beenden' })).toBeVisible();
  await page.waitForTimeout(500); // zwei Berührungen, kein Doppeltipp
  const vorher = await page.evaluate(() => window.scrollY);
  const [x, y] = (await blick(page)).wohnungen['S-DG-O']!.punkt;
  await page.touchscreen.tap(x, y);
  await expect(page.locator('[data-modellwahl]')).toContainText('Gewählt: S-DG-O');
  expect(await page.evaluate(() => window.scrollY)).toBe(vorher);
  await page.getByRole('link', { name: 'Grundriss ansehen' }).tap();
  await expect(page.locator('.grundriss svg')).toBeInViewport();
});
