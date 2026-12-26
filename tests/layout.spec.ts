import { expect, test } from '@playwright/test';

const ordner = 'abnahme/ergebnis';
const breiten = [360, 390, 768, 1440];

for (const breite of breiten) {
  test(`kein Querscrollen bei ${breite} px [C10]`, async ({ page }) => {
    await page.setViewportSize({ width: breite, height: breite < 768 ? 800 : 900 });
    for (const [name, pfad] of [['liste', '/'], ['detail', '/#S-1OG-W']] as const) {
      await page.goto('about:blank');
      await page.goto(pfad);
      await expect(page.locator(name === 'liste' ? '.zeile' : '#detail-titel').first()).toBeVisible();
      const masse = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      expect(masse[0]).toBe(masse[1]);
      await page.screenshot({ path: `${ordner}/layout-${name}-${breite}.png`, fullPage: true });
    }
  });
}
