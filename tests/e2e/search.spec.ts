import { expect, test } from '@playwright/test';

test('Ctrl+K opens search and Enter opens the dossier', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard shortcut is a desktop feature');
  await page.goto('/');
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Поиск по сайту' });
  await expect(dialog).toBeVisible();
  await page.getByRole('combobox', { name: 'Что ищем?' }).fill('Леонхард');
  await expect(dialog.getByRole('option', { name: /Леонхард/ }).first()).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/books\/povelitel-smerti\/leonhard\/$/);
});

test('the header search button works on phones and groups results', async ({ page }) => {
  await page.goto('/books/');
  await page.getByRole('button', { name: 'Поиск', exact: true }).click();
  await page.getByRole('combobox', { name: 'Что ищем?' }).fill('yoma');
  await expect(page.getByRole('group', { name: 'Люди' })).toBeVisible();
  await page.getByRole('option', { name: /Yoma/ }).click();
  await expect(page).toHaveURL(/\/people\/yoma\/$/);
});

test('the search index is served as JSON', async ({ request }) => {
  const res = await request.get('/search-index.json');
  expect(res.ok()).toBe(true);
  const records = await res.json();
  expect(records.some((r: { title: string }) => r.title === 'Шанталь')).toBe(true);
});

test('a planned story leads to the «Задуманные» list on the stories page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same link on phones');
  await page.goto('/');
  await page.getByRole('button', { name: 'Поиск', exact: true }).click();
  await page.getByRole('combobox', { name: 'Что ищем?' }).fill('Кислотный дождь');
  const option = page.getByRole('option', { name: /Кислотный дождь/ }).first();
  await expect(option).toHaveAttribute('href', /\/stories\/#planned$/);
  await option.click();
  await expect(page).toHaveURL(/\/stories\/#planned$/);
  const heading = page.getByRole('heading', { name: 'Задуманные' });
  await expect(heading).toBeInViewport();
  // the anchor clears the fixed header
  await expect.poll(async () => (await heading.boundingBox())!.y).toBeGreaterThanOrEqual(64);
});

test('a failed index load shows a message and the next open retries', async ({ page }) => {
  await page.route('**/search-index.json', (r) => r.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'Поиск', exact: true }).click();
  await page.getByRole('combobox', { name: 'Что ищем?' }).fill('Леонхард');
  await expect(page.getByRole('status')).toContainText('Не удалось загрузить');
  await page.getByRole('button', { name: 'Закрыть поиск' }).click();
  await page.unroute('**/search-index.json');
  await page.getByRole('button', { name: 'Поиск', exact: true }).click();
  await page.getByRole('combobox', { name: 'Что ищем?' }).fill('Леонхард');
  await expect(page.getByRole('option', { name: /Леонхард/ }).first()).toBeVisible();
});
