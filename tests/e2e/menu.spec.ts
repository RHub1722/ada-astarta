import { expect, type Locator, test } from '@playwright/test';

test.skip(({ isMobile }) => !isMobile, 'the full-screen menu is the phone layout');

/** What is animating inside the menu right now: CSS transition properties and animation names. */
const running = (nav: Locator) =>
  nav.evaluate((el) =>
    el.getAnimations({ subtree: true }).map((a) => ('transitionProperty' in a ? (a as CSSTransition).transitionProperty : (a as CSSAnimation).animationName)),
  );

/** Waits for the menu's transitions (not the endless twinkle) to end. */
const settled = (nav: Locator) =>
  nav.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).filter((a) => 'transitionProperty' in a).map((a) => a.finished.catch(() => undefined))));

test('the phone menu unfolds from its button with twinkling stars and folds back', async ({ page }) => {
  await page.goto('/about/');
  const nav = page.getByRole('navigation', { name: 'Основное меню' });
  const button = page.getByRole('button', { name: 'Меню', exact: true });
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');

  // right after the tap the menu is still unfolding and its stars are lighting up
  const opening = await running(nav);
  expect(opening).toContain('clip-path');
  expect(opening).toContain('menu-star-in');
  expect(await nav.locator('.menu-stars i').count()).toBeGreaterThanOrEqual(16);

  await settled(nav);
  await expect(nav).toBeVisible();
  const items = await nav.locator('li').evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
  expect(items.every((o) => o === '1')).toBe(true);
  // the three bars have turned into a cross
  const bar = await button.locator('.menu-icon').evaluate((el) => getComputedStyle(el, '::before').transform);
  const [, b] = bar.slice(7, -1).split(',').map(Number);
  expect(Math.abs(b)).toBeGreaterThan(0.5);

  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  expect(await running(nav)).toContain('clip-path');
  await expect(nav).toBeHidden();
});

test('a link to the page already open closes the menu', async ({ page }) => {
  await page.goto('/about/');
  const nav = page.getByRole('navigation', { name: 'Основное меню' });
  const button = page.getByRole('button', { name: 'Меню', exact: true });
  await button.click();
  await nav.getByRole('link', { name: 'Об авторе' }).click();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(nav).toBeHidden();
});

test('with animations switched off the phone menu opens at once', async ({ page }) => {
  await page.goto('/about/');
  await page.getByRole('button', { name: 'Анимации' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  const nav = page.getByRole('navigation', { name: 'Основное меню' });
  await page.getByRole('button', { name: 'Меню', exact: true }).click();
  // read in the same task as the tap's effects: nothing may still be on its way in
  const state = await nav.evaluate((el) => ({
    visibility: getComputedStyle(el).visibility,
    items: [...el.querySelectorAll('li')].map((li) => getComputedStyle(li).opacity),
  }));
  expect(state.visibility).toBe('visible');
  expect(state.items.every((o) => o === '1')).toBe(true);
});
