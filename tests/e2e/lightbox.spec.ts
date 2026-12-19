import { expect, test } from '@playwright/test';

test('gallery images open full screen, step with arrows and close with Escape', async ({ page, isMobile }) => {
  test.skip(isMobile, 'arrow keys are a desktop scenario');
  await page.goto('/gallery/');
  await page.locator('a[data-lightbox="gallery"]').first().click();
  const dialog = page.getByRole('dialog', { name: 'Просмотр изображения' });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/gallery\/$/);
  await expect(dialog.locator('[data-lightbox-counter]')).toHaveText('1 / 17');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('[data-lightbox-counter]')).toHaveText('2 / 17');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('the close button works on phones', async ({ page }) => {
  await page.goto('/books/povelitel-smerti/');
  await page.locator('a[data-lightbox]').first().click();
  await page.getByRole('button', { name: 'Закрыть', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Просмотр изображения' })).toBeHidden();
});
