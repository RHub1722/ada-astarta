import { expect, type Page, test } from '@playwright/test';

/** Records every change of the lace divider's `data-lace` state with its time, from the very start. */
async function recordLace(page: Page) {
  await page.addInitScript(() => {
    const log: [string, number][] = [];
    (window as unknown as { __lace: [string, number][] }).__lace = log;
    new MutationObserver((records) => {
      for (const r of records) log.push([(r.target as HTMLElement).dataset.lace ?? '', performance.now()]);
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-lace'] });
  });
}
const laceLog = (page: Page) => page.evaluate(() => (window as unknown as { __lace: [string, number][] }).__lace);

test('the lace under a page title drapes itself in about 6 s across the full width, then its star keeps swaying', async ({ page }) => {
  await recordLace(page);
  await page.goto('/books/');
  const lace = page.locator('.page-header .lace-divider');
  await expect(lace).toHaveAttribute('data-lace', 'done', { timeout: 10_000 });

  const log = await laceLog(page);
  const drawing = log.find(([s]) => s === 'drawing')![1];
  const done = log.find(([s]) => s === 'done')![1];
  expect(done - drawing).toBeGreaterThan(5800);
  expect(done - drawing).toBeLessThan(7000);

  // the line runs the whole width: both halves fully drawn, from edge to edge
  const geometry = await lace.evaluate((el) => {
    const svg = el.querySelector('svg')!.getBoundingClientRect();
    const halves = [...el.querySelectorAll('.lace-line')].map((p) => ({ box: p.getBoundingClientRect(), offset: parseFloat(getComputedStyle(p).strokeDashoffset) }));
    return {
      svg: [svg.left, svg.right],
      left: Math.min(...halves.map((h) => h.box.left)),
      right: Math.max(...halves.map((h) => h.box.right)),
      offsets: halves.map((h) => h.offset),
      swags: el.querySelectorAll('.lace-swag').length,
      tassels: el.querySelectorAll('.lace-tassel').length,
    };
  });
  expect(geometry.left).toBeLessThanOrEqual(geometry.svg[0] + 1);
  expect(geometry.right).toBeGreaterThanOrEqual(geometry.svg[1] - 1);
  expect(geometry.offsets).toEqual([0, 0]);
  expect(geometry.swags).toBe(12);
  expect(geometry.tassels).toBe(10);

  const idle = await lace.locator('.lace-pendant').evaluate((el) => el.getAnimations().map((a) => (a as CSSAnimation).animationName));
  expect(idle).toContain('lace-sway');
});

test('with animations switched off the lace is complete at once and hangs still', async ({ page }) => {
  await page.goto('/about/');
  await page.getByRole('button', { name: 'Анимации' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await page.goto('/books/');
  const lace = page.locator('.page-header .lace-divider');
  await expect(lace).not.toHaveAttribute('data-lace');
  const state = await lace.evaluate((el) => ({
    opacity: getComputedStyle(el.querySelector('svg')!).opacity,
    offsets: [...el.querySelectorAll('.lace-line')].map((p) => parseFloat(getComputedStyle(p).strokeDashoffset) || 0),
    star: getComputedStyle(el.querySelector('.lace-star')!).opacity,
    moving: el.getAnimations({ subtree: true }).length,
  }));
  expect(state).toEqual({ opacity: '1', offsets: [0, 0], star: '1', moving: 0 });
});
