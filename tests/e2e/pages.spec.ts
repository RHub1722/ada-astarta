import { expect, test } from '@playwright/test';
import { expectFullyShown } from './utils';

const PAGES: [string, string][] = [
  ['/', 'Ада Астарта'],
  ['/about/', 'Об авторе'],
  ['/stories/', 'Рассказы'],
  ['/news/', 'Новости'],
  ['/gallery/', 'Галерея'],
  ['/contacts/', 'Контакты'],
  ['/people/yoma/', 'Yoma (Yaamoori)'],
  ['/people/aristel/', 'Aristel'],
];

for (const [path, heading] of PAGES) {
  test(`${path} renders its heading`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
  });
}

test('an unknown address shows the 404 page', async ({ page }) => {
  const res = await page.goto('/net-takoy-stranicy/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Страница не найдена');
});

test('the gallery filters by artist', async ({ page }) => {
  await page.goto('/gallery/');
  await page.getByRole('group', { name: 'Художник' }).getByRole('button', { name: 'Lexiconic' }).click();
  // the reveal is scroll-triggered, so scroll to the item as a visitor would
  await page.getByRole('img', { name: 'Леонхард ч/б' }).scrollIntoViewIfNeeded();
  await expectFullyShown(page.getByRole('img', { name: 'Леонхард ч/б' }));
  await expect(page.getByRole('img', { name: 'Меридиас' })).toBeHidden();
});

test('contacts offer e-mail and Telegram links', async ({ page }) => {
  await page.goto('/contacts/');
  await expect(page.getByRole('link', { name: 'adaastarta21@gmail.com' }).first()).toHaveAttribute('href', 'mailto:adaastarta21@gmail.com');
  await expect(page.getByRole('link', { name: 'Хроники Ады Астарты' })).toHaveAttribute('href', 'https://t.me/adaastartabooks');
});

test('the home page shows news, books and the cosplay teaser', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Новости' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Призрачная Симфония/ })).toBeVisible();
  const teaserHeading = page.getByRole('heading', { level: 2, name: 'Косплей', exact: true });
  await teaserHeading.scrollIntoViewIfNeeded();
  await expect(teaserHeading).toBeVisible();
  await expect(page.getByRole('link', { name: 'Смотреть фотосет' })).toBeVisible();
});

test('the book filter works after a client-side navigation to the characters page', async ({ page, isMobile }) => {
  await page.goto('/about/');
  await page.evaluate(() => { (window as unknown as { __spa?: boolean }).__spa = true; });
  if (isMobile) await page.getByRole('button', { name: 'Меню', exact: true }).click();
  await page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name: 'Персонажи' }).click();
  await page.waitForURL(/\/characters\//);
  expect(await page.evaluate(() => (window as unknown as { __spa?: boolean }).__spa)).toBe(true);
  await page.getByRole('group', { name: 'Книга' }).getByRole('button', { name: 'Призрачная Симфония' }).click();
  await expectFullyShown(page.getByRole('link', { name: /Шанталь/ }).first());
  await expect(page.locator('main a:visible', { hasText: 'Леонхард' })).toHaveCount(0);
});
