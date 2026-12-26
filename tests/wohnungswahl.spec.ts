import { expect, test, type Page } from '@playwright/test';

const start = async (page: Page) => {
  await page.goto('/');
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
};
const zeile = (page: Page, id: string) => page.locator(`[data-wohnung="${id}"]`);

test('Filter und Zähler', async ({ page }) => {
  await start(page);
  await expect(page.locator('.zeile')).toHaveCount(16);
  await expect(page.locator('[data-zaehler]')).toHaveText('10 von 16 frei');
  await page.getByLabel('nur freie anzeigen').check();
  await expect(page.locator('.zeile')).toHaveCount(10);
  await expect(page.locator('[data-zaehler]')).toHaveText('10 von 16 frei');
  await page.getByRole('combobox', { name: 'Haus', exact: true }).selectOption('Süd');
  await page.getByRole('combobox', { name: 'Zimmer', exact: true }).selectOption('3.5');
  await expect(page.locator('.zeile')).toHaveCount(1);
  await page.getByRole('combobox', { name: 'Geschoss', exact: true }).selectOption('Erdgeschoss');
  await page.getByRole('button', { name: 'Filter zurücksetzen' }).click();
  await expect(page.locator('.zeile')).toHaveCount(16);
});

test('Status steht als Text da und ist als Beispiel gekennzeichnet', async ({ page }) => {
  await start(page);
  for (const text of await page.locator('.zeile .status').allTextContents()) expect(text).toMatch(/^(Frei|Reserviert|Verkauft|Vermietet) \(Beispiel\)$/);
});

for (const [id, wort] of [['S-EG-W', 'Verkauft'], ['N-DG-W', 'Vermietet']] as const) {
  test(`${wort}: sichtbar, aber ohne Preis und Anfrage-Knopf`, async ({ page }) => {
    await start(page);
    await expect(zeile(page, id)).toContainText(wort);
    await expect(zeile(page, id).locator('[data-preis]')).toHaveCount(0);
    await zeile(page, id).click();
    await expect(page.locator('#detail-titel')).toHaveText(`Wohnung ${id}`);
    await expect(page.locator('.detail [data-preis]')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Diese Wohnung anfragen' })).toHaveCount(0);
    await expect(page.locator('.anfrage select').first().locator(`option[value="${id}"]`)).toHaveCount(0);
  });
}

test('Wohnung wählen, anfragen und zurück, auch mit Zurück-Taste', async ({ page }) => {
  await start(page);
  await zeile(page, 'N-2OG-O').click();
  await expect(page.locator('.detail [data-preis]')).toHaveCount(2);
  await page.getByRole('link', { name: 'Diese Wohnung anfragen' }).click();
  await expect(page.getByRole('combobox', { name: 'Wohnung', exact: true })).toHaveValue('N-2OG-O');
  await page.getByRole('link', { name: 'Zurück zur Liste' }).click();
  await expect(zeile(page, 'N-2OG-O')).toBeFocused();
  await page.goBack();
  await page.goBack();
  await expect(page.locator('#detail-titel')).toHaveText('Wohnung N-2OG-O');
});
