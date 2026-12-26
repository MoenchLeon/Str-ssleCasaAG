import { expect, test } from '@playwright/test';
import { oeffne, wohnungen } from './hilfen';

// Browser ohne 3D-Schnittstelle, eigener Start nötig.
test.use({ launchOptions: { args: ['--disable-3d-apis'] } });

test('Liste, Filter und Grundrisse funktionieren [C1]', async ({ page }) => {
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await oeffne(page);
  expect(await page.evaluate(() => document.createElement('canvas').getContext('webgl2'))).toBeNull();
  await page.getByRole('button', { name: '3D-Modell starten' }).click();
  await expect(page.locator('.modell')).toHaveAttribute('data-stand', 'ohne');
  await expect(page.getByText('Dieser Browser zeigt das 3D-Modell nicht.')).toBeVisible();
  await expect(page.locator('.modell-standbild')).toBeVisible();
  for (const { id } of wohnungen) {
    await page.locator(`[data-wohnung="${id}"]`).click();
    await expect(page.locator('#detail-titel')).toHaveText(`Wohnung ${id}`);
    await expect(page.locator('.grundriss svg')).toBeVisible();
    await page.getByRole('link', { name: 'Zurück zur Liste' }).click();
  }
  await page.getByRole('combobox', { name: 'Haus', exact: true }).selectOption('Nord');
  await expect(page.locator('.zeile')).toHaveCount(8);
  expect(fehler).toEqual([]);
});
