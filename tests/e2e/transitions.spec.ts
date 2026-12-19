import { expect, test } from '@playwright/test';

async function recordCurtain(page: import('@playwright/test').Page) {
  await page.evaluate(() => {
    const log: string[] = [];
    (window as unknown as { __curtain: string[] }).__curtain = log;
    new MutationObserver(() => log.push(document.documentElement.dataset.curtain ?? '')).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-curtain'],
    });
  });
}
const curtainLog = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as unknown as { __curtain: string[] }).__curtain);

test('the curtain closes and opens when changing sections', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop menu');
  await page.goto('/about/');
  await recordCurtain(page);
  await page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name: 'Контакты' }).click();
  await expect(page).toHaveURL(/\/contacts\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-curtain', 'open');
  expect(await curtainLog(page)).toContain('closed');
});

test('opening a book morphs the cover without the curtain', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same behaviour, checked once');
  await page.goto('/books/');
  await recordCurtain(page);
  await page.getByRole('link', { name: /Разорвать Оковы/ }).first().click();
  await expect(page).toHaveURL(/\/books\/razorvat-okovy\/$/);
  expect(await curtainLog(page)).not.toContain('closing');
});

test('the intro plays once per session on the home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'played', { timeout: 8000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ада Астарта');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'skipped');
});
