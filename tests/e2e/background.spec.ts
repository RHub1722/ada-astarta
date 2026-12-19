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

test.describe('with software WebGL allowed (test-only opt-in)', () => {
  test.beforeEach(async ({ page }) => {
    // Headless Chromium renders WebGL with SwiftShader, which the site rejects; opt in so the
    // WebGL curtain (tier 'full') is really created and the off → on toggle covers it.
    await page.addInitScript(() => {
      (window as unknown as { __ADA_ALLOW_SOFTWARE_GL__?: boolean }).__ADA_ALLOW_SOFTWARE_GL__ = true;
    });
  });

  test('effects come back after being switched off and on again', async ({ page, isMobile }) => {
    test.skip(isMobile, 'same code path; keeps the run short');
    await page.goto('/');
    const bg = page.locator('[data-bg]');
    // the WebGL curtain is created once the page is idle
    await expect(bg).toHaveAttribute('data-gl', 'ready', { timeout: 10_000 });
    // A slow software renderer may legitimately trip the <40 fps probe and fall back to 'low'.
    const tier = async () => {
      const [t, downgraded] = await Promise.all([bg.getAttribute('data-tier'), bg.getAttribute('data-downgraded')]);
      return downgraded === 'true' && t === 'low' ? 'low (downgraded)' : t;
    };
    await expect.poll(tier).toMatch(/^(full|low \(downgraded\))$/);

    const toggle = page.getByRole('button', { name: 'Анимации' });
    await toggle.click();
    await expect(bg).toHaveAttribute('data-tier', 'off');
    await expect(page.locator('[data-bg-gl]')).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    // the same WebGL context is reused, so the curtain comes back without a reload
    await expect(bg).toHaveAttribute('data-gl', 'ready');
    await expect.poll(tier).toMatch(/^(full|low \(downgraded\))$/);
    if ((await tier()) === 'low (downgraded)') {
      test.info().annotations.push({ type: 'note', description: 'FPS probe downgraded to low; WebGL tier assertion skipped' });
      return;
    }
    await expect(bg).toHaveAttribute('data-tier', 'full');
    await expect(page.locator('[data-bg-gl]')).toBeVisible();
  });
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
