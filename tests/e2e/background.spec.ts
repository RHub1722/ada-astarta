import { expect, test } from '@playwright/test';

test('the background is animated and survives page navigation', async ({ page, isMobile }) => {
  test.skip(isMobile, 'navigation through the desktop menu');
  await page.goto('/');
  const bg = page.locator('[data-bg]');
  await expect(bg).toHaveAttribute('data-tier', /full|low/);
  await bg.evaluate((el) => {
    (el as HTMLElement).dataset.probe = 'kept';
  });
  await page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name: 'Книги' }).click();
  await expect(page).toHaveURL(/\/books\/$/);
  await expect(page.locator('[data-bg]')).toHaveAttribute('data-probe', 'kept');
});

test('the animation toggle switches effects off and remembers it', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Анимации' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-bg]')).toHaveAttribute('data-tier', 'off');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Анимации' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
});

test('effects come back after being switched off and on again', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same code path; keeps the run short');
  await page.goto('/');
  const bg = page.locator('[data-bg]');
  await expect(bg).toHaveAttribute('data-tier', /full|low/);
  const before = await bg.getAttribute('data-tier');
  const toggle = page.getByRole('button', { name: 'Анимации' });
  await toggle.click();
  await expect(bg).toHaveAttribute('data-tier', 'off');
  await toggle.click();
  await expect(bg).toHaveAttribute('data-tier', before!);
});

test('data-motion survives a client-side navigation', async ({ page, isMobile }) => {
  test.skip(isMobile, 'navigation through the desktop menu');
  await page.goto('/');
  await page.getByRole('button', { name: 'Анимации' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name: 'Книги' }).click();
  await expect(page).toHaveURL(/\/books\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows a still background', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-bg]')).toHaveAttribute('data-tier', 'off');
    await expect(page.locator('[data-bg-gl]')).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  });
});
