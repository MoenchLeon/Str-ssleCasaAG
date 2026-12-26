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
  await page.getByRole('button', { name: 'Süden' }).click();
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

for (const breite of [360, 768]) {
  test(`kein Querscrollen auf /modell bei ${breite} px`, async ({ page }) => {
    await page.setViewportSize({ width: breite, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(breite);
  });
}
