import { expect, test } from '@playwright/test';

test('cosplay opens on the newest shoot and switches shoots from the strip', async ({ page }) => {
  await page.goto('/cosplay/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Косплей');
  await expect(page.locator('#vitrine-title')).toHaveText('Леонхард');

  await page.locator('.strip').getByRole('link', { name: 'Айзек', exact: true }).click();
  await expect(page).toHaveURL(/\/cosplay\/ayzek\/$/);
  await expect(page.locator('#vitrine-title')).toHaveText('Айзек');

  const credits = page.locator('.vitrine .credits');
  await expect(credits).toContainText('участник, пожелавший остаться анонимным');
  await expect(credits.getByRole('link', { name: /анонимн/ })).toHaveCount(0);
  await expect(credits.getByRole('link', { name: 'Prostoknopka' })).toBeVisible();
});

test('the strip filters shoots by cosplayer', async ({ page }) => {
  await page.goto('/cosplay/');
  await page.getByRole('group', { name: 'Косплеер' }).getByRole('button', { name: 'Aristel' }).click();
  const strip = page.locator('.strip');
  await expect(strip.getByRole('link', { name: 'Леонхард и Айзек', exact: true })).toBeVisible();
  await expect(strip.getByRole('link', { name: 'Айзек', exact: true })).toBeHidden();
});

test('the dossier link leads to the character', async ({ page }) => {
  await page.goto('/cosplay/leonhard/');
  await page.getByRole('link', { name: 'Досье персонажа →' }).click();
  await expect(page).toHaveURL(/\/books\/povelitel-smerti\/leonhard\/$/);
});
