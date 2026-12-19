import { expect, type Page, test } from '@playwright/test';

const SECTIONS = ['Об авторе', 'Книги', 'Персонажи', 'Рассказы', 'Галерея', 'Косплей', 'Новости', 'Контакты'];

test('header lists every section; phones open it with the menu button', async ({ page, isMobile }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основное меню' });
  if (isMobile) {
    await expect(nav).toBeHidden();
    await page.getByRole('button', { name: 'Меню', exact: true }).click();
    await expect(nav).toBeVisible();
    expect((await nav.boundingBox())!.height).toBeGreaterThan(300);
    await expect(nav.getByRole('link', { name: 'Контакты' })).toBeInViewport();
  }
  await expect(nav).toBeVisible();
  for (const label of SECTIONS) await expect(nav.getByRole('link', { name: label })).toBeVisible();
});

test('the skip link is the first thing in tab order', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard navigation is a desktop scenario');
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'К содержанию' })).toBeFocused();
});

test.describe('keyboard at 1024×768 (full-screen menu)', () => {
  test.use({ viewport: { width: 1024, height: 768 } });

  const focusInside = (page: Page, selector: string) =>
    page.evaluate((s) => !!document.activeElement?.closest(s), selector);

  test('the menu takes focus, keeps it inside and returns it on Escape', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard navigation is a desktop scenario');
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Меню', exact: true });
    const nav = page.getByRole('navigation', { name: 'Основное меню' });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link').first()).toBeFocused();
    await page.keyboard.press('Tab');
    expect(await focusInside(page, '#site-nav')).toBe(true);
    // a full lap in both directions never leaves the header for the content behind the overlay
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < 14; i++) {
        await page.keyboard.press(key);
        expect(await focusInside(page, '[data-header]'), `${key} #${i + 1}`).toBe(true);
      }
    }
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();
    await expect(button).toBeFocused();
  });

  test('a header hidden by scrolling comes back when keyboard focus enters it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard navigation is a desktop scenario');
    await page.goto('/characters/');
    const header = page.locator('[data-header]');
    await page.mouse.move(500, 400);
    await page.mouse.wheel(0, 800);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(400);
    await expect(header).toHaveAttribute('data-state', 'hidden');
    await expect.poll(async () => (await header.boundingBox())!.y).toBeLessThan(0);
    // focus the first content link without scrolling back up, then step back into the header
    await page.locator('main a').first().evaluate((el) => (el as HTMLElement).focus({ preventScroll: true }));
    await page.keyboard.press('Shift+Tab');
    expect(await focusInside(page, '[data-header]')).toBe(true);
    await expect.poll(async () => (await header.boundingBox())!.y).toBeGreaterThanOrEqual(0);
  });
});
