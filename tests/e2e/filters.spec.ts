import { expect, type Locator, type Page, test } from '@playwright/test';
import { expectFullyShown } from './utils';

// Fresh load with motion on: the filtered items move up through a Flip animation and must end fully
// revealed (scrolled to, if below the fold), not stuck at the scroll-reveal start state (opacity 0).

/** The Flip plugin is a lazy chunk fetched after the first paint; wait for it so the click animates. */
async function waitForFlip(page: Page): Promise<void> {
  await expect
    .poll(() => page.evaluate(() => performance.getEntriesByType('resource').some((e) => /\/Flip\.[\w-]+\.js$/.test(e.name))))
    .toBe(true);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
}

async function expectAllRevealed(page: Page, items: Locator): Promise<void> {
  expect(await items.count()).toBeGreaterThan(0);
  await page.mouse.move(200, 300);
  for (const item of await items.all()) {
    // scroll the way a reader does (smooth scrolling handles the wheel), then the reveal must play
    for (let i = 0; i < 20 && !(await item.evaluate((el) => el.getBoundingClientRect().top < innerHeight * 0.8)); i++) {
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(100);
    }
    await expectFullyShown(item);
  }
}

test('filtered character cards end fully shown', async ({ page }) => {
  await page.goto('/characters/');
  await waitForFlip(page);
  await page.getByRole('group', { name: 'Книга' }).getByRole('button', { name: 'Призрачная Симфония' }).click();
  await expectFullyShown(page.locator('.character-card', { hasText: 'Шанталь' }).first());
  await expectAllRevealed(page, page.locator('.character-card:visible'));
});

test('filtered gallery items end fully shown', async ({ page }) => {
  await page.goto('/gallery/');
  await waitForFlip(page);
  await page.getByRole('group', { name: 'Тип' }).getByRole('button', { name: 'Мерч' }).click();
  await expect(page.locator('.art-item:visible').first()).toBeVisible();
  // the image's effective opacity covers the item and its reveal box
  await expectAllRevealed(page, page.locator('.art-item:visible img'));
});
