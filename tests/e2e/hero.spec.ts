import { expect, test } from '@playwright/test';

test('the name is the mockup picture inside a real heading', async ({ page }) => {
  await page.goto('/');
  const h1 = page.getByRole('heading', { level: 1, name: 'Ада Астарта' });
  await expect(h1).toBeVisible();
  const img = h1.locator('img');
  await expect(img).toHaveAttribute('alt', '');
  await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.hero-actions .btn svg')).toHaveCount(2);
});

test('gold lights up under the mouse over the name', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no mouse on phones');
  await page.goto('/');
  const box = (await page.locator('.hero-title').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width / 2 + 12, box.y + box.height / 2, { steps: 3 });
  await expect.poll(() => page.locator('.title-glow').evaluate((el) => (el as HTMLElement).style.getPropertyValue('--mx'))).toMatch(/px$/);
});

test.describe('on a 375px phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('the hero buttons fit without sideways scrolling', async ({ page }) => {
    await page.goto('/');
    for (const btn of await page.locator('.hero-actions .btn').all()) {
      const box = (await btn.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(375);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  });

  test('the kicker stays on one line', async ({ page }) => {
    await page.goto('/');
    expect((await page.locator('.hero-kicker').boundingBox())!.height).toBeLessThan(32);
  });
});

test.describe('on a wide desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('the hero buttons share one row', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop layout');
    await page.goto('/');
    const [a, b] = await page.locator('.hero-actions .btn').all();
    expect((await a.boundingBox())!.y).toBe((await b.boundingBox())!.y);
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the name is static: no glint, no glow', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.title-glint')).toBeHidden();
    await expect(page.locator('.title-glow')).toBeHidden();
    await expect(page.locator('.hero-title img')).toHaveCSS('opacity', '1');
  });
});
