import { expect, test } from '@playwright/test';
import { blick, oeffne, ruhe, starteModell, wohnungen } from './hilfen';

test('3D lädt erst nach dem Scrollen, vorher steht das Standbild [B8]', async ({ page }) => {
  const skripte: string[] = [];
  page.on('response', async (r) => {
    if (r.request().resourceType() === 'script' && /WebGLRenderer|BufferGeometry/.test(await r.text().catch(() => ''))) skripte.push(r.url());
  });
  await oeffne(page);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);
  expect(skripte).toEqual([]);
  await expect(page.locator('.modell')).toHaveAttribute('data-stand', 'standbild');
  await expect.poll(() => page.locator('.modell-standbild').evaluate((b: HTMLImageElement) => b.complete && b.naturalWidth > 0)).toBe(true);
  await page.mouse.move(700, 500);
  await page.mouse.wheel(0, 150);
  await expect(page.locator('.modell')).toHaveAttribute('data-stand', 'bereit', { timeout: 20000 });
  expect(skripte.length).toBeGreaterThan(0);
});

for (const haus of ['Süd', 'Nord']) for (const lage of ['West', 'Ost']) {
  test(`Liste und Modell zeigen dieselbe Wohnung, Haus ${haus} ${lage} [C9]`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await oeffne(page);
    await starteModell(page);
    const gewaehlt = async () => Object.entries((await blick(page)).wohnungen).filter(([, w]) => w.zustand === 'gewaehlt' && w.sichtbar).map(([id]) => id);
    const teil = wohnungen.filter((w) => w.haus === haus && w.lage === lage);
    expect(teil).toHaveLength(4);
    for (const { id } of teil) {
      // Von der Liste ins Modell.
      await page.locator(`[data-wohnung="${id}"]`).click();
      await expect(page.locator('#detail-titel')).toHaveText(`Wohnung ${id}`);
      await expect.poll(gewaehlt).toEqual([id]);
      await ruhe(page);
      await page.getByRole('link', { name: 'Zurück zur Liste' }).click();
      await expect.poll(gewaehlt).toEqual([]);
      // Vom Modell in die Liste, durch Klick auf die Fassade.
      await page.locator('.modell-buehne').scrollIntoViewIfNeeded();
      const [x, y] = (await blick(page)).wohnungen[id]!.punkt;
      await page.mouse.click(x, y);
      await expect(page.locator('#detail-titel')).toHaveText(`Wohnung ${id}`);
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator('[data-modellwahl]')).toHaveAttribute('data-modellwahl', id);
      await expect(page.locator('.grundriss svg')).toHaveAttribute('aria-label', new RegExp(id));
      await expect.poll(gewaehlt).toEqual([id]);
      await page.getByRole('link', { name: 'Zurück zur Liste' }).click();
    }
  });
}

test('Filter Haus, Geschoss und Zimmer wirken im Modell', async ({ page }) => {
  await oeffne(page);
  await starteModell(page);
  const faelle = [{ haus: 'Nord' }, { geschoss: 'Erdgeschoss' }, { zimmer: '3.5' }, { haus: 'Süd', geschoss: '1. Obergeschoss', zimmer: '4.5' }, { haus: 'Süd', geschoss: 'Erdgeschoss', zimmer: '3.5' }];
  const felder = [['Haus', 'haus'], ['Geschoss', 'geschoss'], ['Zimmer', 'zimmer']] as const;
  expect(Object.values((await blick(page)).wohnungen).every((w) => w.zustand === 'ruhig' && !w.sichtbar)).toBe(true);
  for (const fall of faelle) {
    const f = { haus: '', geschoss: '', zimmer: '', ...fall };
    for (const [name, feld] of felder) await page.getByRole('combobox', { name, exact: true }).selectOption(f[feld]);
    const soll = wohnungen.filter((w) => (!f.haus || w.haus === f.haus) && (!f.geschoss || w.geschoss === f.geschoss) && (!f.zimmer || String(w.zimmer) === f.zimmer)).map((w) => w.id);
    await expect.poll(async () => Object.entries((await blick(page)).wohnungen).filter(([, w]) => w.zustand === 'treffer').map(([id]) => id).sort()).toEqual([...soll].sort());
    const b = await blick(page);
    expect(Object.values(b.wohnungen).filter((w) => w.zustand === 'blass')).toHaveLength(wohnungen.length - soll.length);
    expect(b.zeichen).toBe(2 * soll.length); // je ein Statuszeichen vor beiden Längsfassaden
    await expect(page.locator('.zeile')).toHaveCount(soll.length);
  }
  const a = await page.evaluate(() => window.__aufwand!());
  expect(a.zeichenaufrufe).toBeLessThanOrEqual(100);
});

test('Knöpfe drehen, zoomen und setzen zurück [C5]', async ({ page }) => {
  await oeffne(page);
  await starteModell(page);
  const start = (await blick(page)).kamera;
  const nach = async (name: string) => {
    await page.getByRole('button', { name, exact: true }).click();
    await ruhe(page);
    return (await blick(page)).kamera;
  };
  const abstand = (a: number[], b: number[]) => Math.hypot(...a.map((n, i) => n - b[i]!));
  const links = await nach('Nach links drehen');
  expect(abstand(links, start)).toBeGreaterThan(10);
  expect(abstand(await nach('Nach rechts drehen'), start)).toBeLessThan(0.01);
  const nah = await nach('Näher');
  expect(nah[1]).toBeLessThan(start[1]! - 3);
  expect(abstand(await nach('Weiter weg'), start)).toBeLessThan(0.01);
  await nach('Nach rechts drehen');
  expect(abstand(await nach('Ansicht zurücksetzen'), start)).toBeLessThan(0.01);
});

for (const weniger of [true, false]) {
  test(`Kamera ${weniger ? 'springt ohne Fahrt bei reduzierter Bewegung' : 'fährt sonst'} [C8]`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: weniger ? 'reduce' : 'no-preference' });
    await oeffne(page);
    await starteModell(page);
    // Kameraorte ab dem Klick aufzeichnen, Bild für Bild.
    const orte = await page.evaluate(async () => {
      const liste = new Set<string>();
      const lies = () => liste.add(window.__pruefblick!().kamera.map((n) => n.toFixed(2)).join());
      lies();
      document.querySelector<HTMLButtonElement>('[aria-label="Nach links drehen"]')!.click();
      const ende = performance.now() + 2500;
      while (performance.now() < ende) { await new Promise(requestAnimationFrame); lies(); }
      return liste.size;
    });
    if (weniger) expect(orte).toBe(2);
    else expect(orte).toBeGreaterThan(2);
  });
}
