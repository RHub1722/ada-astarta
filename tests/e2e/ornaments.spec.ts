import { expect, test } from '@playwright/test';

const cssOf = (locator: import('@playwright/test').Locator, prop: string, pseudo?: string) =>
  locator.evaluate((el, [p, ps]) => getComputedStyle(el, ps ?? null).getPropertyValue(p), [prop, pseudo] as const);

test('buttons are gold cartouches with gems that never wrap', async ({ page }) => {
  await page.goto('/about/');
  const btn = page.getByRole('link', { name: 'Связаться' });
  await expect(btn).toHaveCSS('white-space', 'nowrap');
  expect(await cssOf(btn, 'border-image-source')).toContain('url(');
  expect(await cssOf(btn, 'background-image', '::before')).toContain('url(');
  expect(await cssOf(btn, 'background-image', '::after')).toContain('url(');
});

test('a <button> gets the same cartouche as a link', async ({ page }) => {
  await page.goto('/net-takoy-stranicy/');
  const btn = page.getByRole('button', { name: 'Поиск по сайту' });
  expect(await cssOf(btn, 'border-image-source')).toContain('url(');
  await expect(btn).toHaveCSS('white-space', 'nowrap');
});
