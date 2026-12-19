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

test('panels are crowned with the filigree and their lines break around it', async ({ page }) => {
  await page.goto('/contacts/');
  const panel = page.locator('.panel').first();
  const crown = await cssOf(panel, 'background-image', '::before');
  expect(crown.match(/url\(/g)?.length).toBe(3); // crown + the two diamonds ending the broken lines
  expect(await cssOf(panel, 'border-image-source', '::after')).toContain('url(');
  expect(await cssOf(panel, 'mask-image', '::after')).toContain('linear-gradient');
  expect(await cssOf(panel, 'backdrop-filter')).toBe('none');
  await expect(panel.locator('h2').first()).toHaveCSS('justify-content', 'center');
});

test('book covers, news pictures and the cosplay teaser sit in gold frames', async ({ page }) => {
  await page.goto('/');
  for (const selector of ['.book-cover', '.news-card .framed', '.teaser .framed']) {
    expect(await cssOf(page.locator(selector).first(), 'border-image-source'), selector).toContain('url(');
  }
  await expect(page.locator('.teaser-clip')).toHaveCSS('overflow', 'hidden');
  const frame = (await page.locator('.teaser .framed').boundingBox())!;
  const clip = (await page.locator('.teaser-clip').boundingBox())!;
  expect(clip.x - frame.x).toBeGreaterThanOrEqual(8);
  expect(clip.y - frame.y).toBeGreaterThanOrEqual(8);
  expect(frame.x + frame.width - (clip.x + clip.width)).toBeGreaterThanOrEqual(8);
  expect(frame.y + frame.height - (clip.y + clip.height)).toBeGreaterThanOrEqual(8);
});

test('platform links are small cartouches that open in a new tab', async ({ page }) => {
  await page.goto('/contacts/');
  const link = page.getByRole('link', { name: 'Author.Today', exact: true }).first();
  await expect(link).toHaveClass(/\bbtn\b/);
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener');
});
