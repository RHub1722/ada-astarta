import { expect, test } from '@playwright/test';
import { expectFullyShown } from './utils';

test('books → book → dossier → back to the book', async ({ page }) => {
  await page.goto('/books/');
  await page.getByRole('link', { name: /Повелитель Смерти/ }).first().click();
  await expect(page).toHaveURL(/\/books\/povelitel-smerti\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Повелитель Смерти');

  await page.locator('.character-grid').getByRole('link', { name: /Леонхард/ }).click();
  await expect(page).toHaveURL(/\/books\/povelitel-smerti\/leonhard\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Леонхард');
  await expect(page.getByText('21 год · Повелитель Смерти')).toBeVisible();

  await page.getByRole('navigation', { name: 'Навигационная цепочка' }).getByRole('link', { name: 'Повелитель Смерти' }).click();
  await expect(page).toHaveURL(/\/books\/povelitel-smerti\/$/);
});

test('a dossier links to the next character of the same book', async ({ page }) => {
  await page.goto('/books/povelitel-smerti/leonhard/');
  await page.getByRole('link', { name: 'Доминик →' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Доминик');
});

test('characters with the same name in two books get two dossiers', async ({ page }) => {
  for (const book of ['povelitel-smerti', 'razorvat-okovy']) {
    const res = await page.goto(`/books/${book}/avgust/`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Август');
  }
});

test('the characters page filters by book', async ({ page }) => {
  await page.goto('/characters/');
  const chips = page.getByRole('group', { name: 'Книга' });
  await chips.getByRole('button', { name: 'Призрачная Симфония' }).click();
  await expectFullyShown(page.getByRole('link', { name: /Шанталь/ }));
  await expect(page.getByRole('link', { name: /Леонхард/ })).toBeHidden();
  await chips.getByRole('button', { name: 'Все' }).click();
  await expectFullyShown(page.getByRole('link', { name: /Леонхард/ }));
});
