import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { oeffne, starteModell } from './hilfen';

async function tabBis(page: Page, ziel: string) {
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const stand = await page.evaluate((z) => {
      const a = document.activeElement!;
      const s = getComputedStyle(a);
      return { da: a.matches(z), rahmen: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2, was: a.outerHTML.slice(0, 80) };
    }, ziel);
    expect(stand.rahmen, `Fokus sichtbar: ${stand.was}`).toBe(true);
    if (stand.da) return;
  }
  throw new Error(`${ziel} mit Tab nicht erreicht`);
}

test('Wohnung nur mit der Tastatur wählen, Fokus immer sichtbar [C4]', async ({ page }) => {
  await oeffne(page);
  await tabBis(page, '.modell-mitte');
  await page.keyboard.press('Enter');
  await expect(page.locator('.modell')).toHaveAttribute('data-stand', 'bereit', { timeout: 20000 });
  await expect(page.getByRole('button', { name: 'Nach links drehen' })).toBeFocused();
  await tabBis(page, '[data-wohnung="S-1OG-W"]');
  await page.keyboard.press('Enter');
  await expect(page.locator('#detail-titel')).toBeFocused();
  await expect(page.locator('#detail-titel')).toHaveText('Wohnung S-1OG-W');
  await tabBis(page, '.anfragen a');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('combobox', { name: 'Wohnung', exact: true })).toHaveValue('S-1OG-W');
});

const faelle = [
  { name: 'Handy, Liste', breite: 390, pfad: '/' },
  { name: 'Handy, Wohnung', breite: 390, pfad: '/#S-1OG-W' },
  { name: 'Desktop, Liste', breite: 1440, pfad: '/' },
  { name: 'Desktop, Wohnung', breite: 1440, pfad: '/#N-DG-O' },
  { name: 'Impressum', breite: 390, pfad: '/impressum/' },
  { name: 'Datenschutz', breite: 390, pfad: '/datenschutz/' },
];
for (const { name, breite, pfad } of faelle) {
  test(`Klickflächen min. 44 x 44 px und axe ohne Verstösse: ${name} [C6, C7]`, async ({ page }) => {
    await page.setViewportSize({ width: breite, height: 850 });
    await oeffne(page, pfad);
    if (pfad.startsWith('/#') || pfad === '/') {
      await page.evaluate(() => document.querySelector('.modell')!.scrollIntoView());
      await starteModell(page);
    }
    if (breite < 700) {
      await page.locator('summary').click();
      const filter = page.getByRole('button', { name: /^Filter/ });
      if (await filter.count()) await filter.click();
    }
    const klein = await page.evaluate(() => [...document.querySelectorAll('a, button, select, input, textarea, summary')].flatMap((e) => {
      if (!e.checkVisibility() || e.matches('.sprung')) return [];
      const r = (e.matches('input[type="checkbox"]') ? e.closest('label')! : e).getBoundingClientRect();
      return r.width < 44 || r.height < 44 ? [`${e.outerHTML.slice(0, 90)}: ${r.width.toFixed(1)} x ${r.height.toFixed(1)}`] : [];
    }));
    expect(klein).toEqual([]);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 120)).join(' | ')}`)).toEqual([]);
  });
}
