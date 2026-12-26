import { expect, test } from '@playwright/test';

test('Startseite lädt und bleibt bis zur Freigabe auf noindex [E4]', async ({ page }) => {
  const antwort = await page.goto('/');
  expect(antwort?.ok()).toBe(true);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});
