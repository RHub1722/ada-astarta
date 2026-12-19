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

test('the star cursor grows over a link without leaving the pointer', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no mouse on phones');
  await page.goto('/');
  const link = page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name: 'Книги' });
  const box = (await link.boundingBox())!;
  const x = Math.round(box.x + box.width / 2);
  const y = Math.round(box.y + box.height / 2);
  await page.mouse.move(x - 40, y + 60);
  await page.mouse.move(x, y, { steps: 4 });
  const star = page.locator('.cursor-star');
  await expect
    .poll(async () => {
      const b = (await star.boundingBox())!;
      return { grown: b.width > 30, dx: Math.round(Math.abs(b.x + b.width / 2 - x)), dy: Math.round(Math.abs(b.y + b.height / 2 - y)) };
    })
    .toEqual({ grown: true, dx: 0, dy: 0 });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('everything is visible immediately and the cursor stays native', async ({ page }) => {
    await page.goto('/books/');
    await expect(page.locator('.book-card').last()).toHaveCSS('opacity', '1');
    await expect(page.locator('html')).not.toHaveClass(/star-cursor/);
  });
});

test('toggling animations off and on mid-page never leaves content hidden', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same code path; keeps the run short');
  await page.goto('/books/');
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(300);
  // the header is not sticky; Playwright's own scroll-into-view cannot move the page back up under Lenis
  const toggle = page.getByRole('button', { name: 'Анимации' });
  await toggle.evaluate((el) => (el as HTMLElement).click());
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('h1').first()).toHaveCSS('opacity', '1');
  await expect(page.locator('.book-card').last()).toHaveCSS('opacity', '1');
  // split-text lines must be unwrapped, not left clipped in masks
  await expect(page.locator('h1 [style*="translate"]')).toHaveCount(0);
  await toggle.evaluate((el) => (el as HTMLElement).click());
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(1500);
  await expect(page.locator('.book-card').first()).toHaveCSS('opacity', '1');
  await expect(page.locator('h1').first()).toHaveCSS('opacity', '1');
});

test('effects are armed after a client-side navigation', async ({ page, isMobile }) => {
  test.skip(isMobile, 'navigation through the desktop menu');
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name: 'Книги' }).click();
  await expect(page).toHaveURL(/\/books\/$/);
  await expect(page.locator('html')).toHaveClass(/reveal-armed/);
  await page.mouse.move(300, 300);
  await expect(page.locator('html')).toHaveClass(/star-cursor/);
});
