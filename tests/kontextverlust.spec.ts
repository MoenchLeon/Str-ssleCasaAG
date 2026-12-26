import { expect, test } from '@playwright/test';
import { oeffne, starteModell } from './hilfen';

test('Nach Kontextverlust stehen Standbild und Knopf da, das Modell lädt neu [C2]', async ({ page }) => {
  await oeffne(page);
  await starteModell(page);
  await page.locator('[data-wohnung="S-1OG-W"]').click();
  await page.evaluate(() => {
    const gl = document.querySelector('canvas')!.getContext('webgl2')!;
    gl.getExtension('WEBGL_lose_context')!.loseContext();
  });
  await expect(page.locator('.modell')).toHaveAttribute('data-stand', 'unterbrochen');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('.modell-standbild')).toBeVisible();
  await expect(page.locator('#detail-titel')).toHaveText('Wohnung S-1OG-W');
  await page.getByRole('button', { name: 'Modell neu laden' }).click();
  await expect(page.locator('.modell')).toHaveAttribute('data-stand', 'bereit', { timeout: 20000 });
  await expect.poll(() => page.evaluate(() => window.__pruefblick!().wohnungen['S-1OG-W']!.zustand)).toBe('gewaehlt');
  // Das Abräumen des alten Modells darf das neue nicht stören.
  await page.waitForTimeout(1500);
  await expect(page.locator('.modell')).toHaveAttribute('data-stand', 'bereit');
});
