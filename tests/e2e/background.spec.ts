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

test('the background keeps the large-viewport height, so a phone toolbar sliding in or out does not rescale it', async ({ page }) => {
  // Playwright has no browser toolbar to slide, so check the rule that matters: a fixed layer with
  // `inset: 0` follows the visible viewport, which on phones grows and shrinks with the toolbar while
  // scrolling and makes the cover-fitted curtain zoom; 100lvh stays put.
  await page.goto('/');
  const rule = await page.evaluate(() => {
    const rules = [...document.styleSheets].flatMap((s) => {
      try {
        return [...s.cssRules];
      } catch {
        return [];
      }
    });
    const bg = rules.find((r): r is CSSStyleRule => r instanceof CSSStyleRule && r.selectorText === '.bg');
    return bg ? { height: bg.style.height, bottom: bg.style.bottom } : null;
  });
  expect(rule).toEqual({ height: '100lvh', bottom: 'auto' });
});

test('a resize that leaves the background its size does not reallocate its canvases', async ({ page }) => {
  await page.addInitScript(() => {
    const desc = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width')!;
    Object.defineProperty(HTMLCanvasElement.prototype, 'width', {
      ...desc,
      set(this: HTMLCanvasElement, v: number) {
        const w = window as unknown as { __bgSizes?: number };
        if (this.matches('[data-bg-fx], [data-bg-gl]')) w.__bgSizes = (w.__bgSizes ?? 0) + 1;
        desc.set!.call(this, v);
      },
    });
  });
  await page.goto('/');
  const bg = page.locator('[data-bg]');
  await expect(bg).toHaveAttribute('data-tier', /full|low/);
  // the WebGL attempt runs once the page is idle and sizes the canvases itself: wait for it
  await expect(bg).not.toHaveAttribute('data-gl', 'pending', { timeout: 10_000 });
  const sizes = () => page.evaluate(() => (window as unknown as { __bgSizes?: number }).__bgSizes ?? 0);
  const before = await sizes();
  expect(before).toBeGreaterThan(0);
  // what a phone does when its toolbar slides away: a resize event, same layer size
  await page.evaluate(() => {
    window.dispatchEvent(new Event('resize'));
    return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  expect(await sizes()).toBe(before);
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
