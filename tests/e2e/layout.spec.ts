import { expect, test } from '@playwright/test';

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
