import { expect, test } from '@playwright/test';

test('content fades in and ends fully visible', async ({ page }) => {
  await page.goto('/books/');
  await expect(page.locator('.book-card').first()).toHaveCSS('opacity', '1');
});

test('book covers tilt toward the pointer', async ({ page, isMobile }) => {
  test.skip(isMobile, 'hover effect');
  await page.goto('/books/');
  const cover = page.locator('[data-tilt]').first();
  const box = (await cover.boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + 5);
  await expect.poll(() => cover.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--rx'))).not.toBe('');
});

test('the star cursor replaces the mouse pointer on desktop', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no mouse on phones');
  await page.goto('/');
  await page.mouse.move(200, 200);
  await expect(page.locator('html')).toHaveClass(/star-cursor/);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('everything is visible immediately and the cursor stays native', async ({ page }) => {
    await page.goto('/books/');
    await expect(page.locator('.book-card').last()).toHaveCSS('opacity', '1');
    await expect(page.locator('html')).not.toHaveClass(/star-cursor/);
  });
});
