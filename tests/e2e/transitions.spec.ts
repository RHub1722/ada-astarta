import { expect, test } from '@playwright/test';

async function recordCurtain(page: import('@playwright/test').Page) {
  await page.evaluate(() => {
    const log: string[] = [];
    (window as unknown as { __curtain: string[] }).__curtain = log;
    new MutationObserver(() => log.push(document.documentElement.dataset.curtain ?? '')).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-curtain'],
    });
  });
}
const curtainLog = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as unknown as { __curtain: string[] }).__curtain);

test('the curtain closes and opens when changing sections', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop menu');
  await page.goto('/about/');
  await recordCurtain(page);
  await page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name: 'Контакты' }).click();
  await expect(page).toHaveURL(/\/contacts\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-curtain', 'open');
  expect(await curtainLog(page)).toContain('closed');
});

/** Every frame, records the largest share of the viewport width the two curtain halves cover together. */
async function recordCoverage(page: import('@playwright/test').Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __cover: number };
    w.__cover = 0;
    const tick = () => {
      const l = document.querySelector('.curtain-left')?.getBoundingClientRect();
      const r = document.querySelector('.curtain-right')?.getBoundingClientRect();
      if (l && r) {
        const covered = Math.max(0, Math.min(l.right, innerWidth)) + Math.max(0, innerWidth - Math.max(r.left, 0));
        w.__cover = Math.max(w.__cover, covered / innerWidth);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
const coverage = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __cover: number }).__cover);

/** Records whether the page swap of the next navigation ran a view-transition animation. */
async function recordViewTransition(page: import('@playwright/test').Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __vt?: string };
    w.__vt = 'pending';
    document.addEventListener('astro:before-swap', (event) => {
      const vt = (event as Event & { viewTransition?: ViewTransition }).viewTransition;
      if (!vt) w.__vt = 'no view transition';
      else vt.ready.then(() => (w.__vt = 'animated'), () => (w.__vt = 'skipped'));
    }, { once: true });
  });
}
const viewTransition = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __vt?: string }).__vt);

test('the curtain really meets in the middle, the page changes behind it and it opens again', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop menu');
  await page.goto('/about/');
  await recordCoverage(page);
  await recordViewTransition(page);
  await page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name: 'Контакты' }).click();
  await expect(page).toHaveURL(/\/contacts\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-curtain', 'open');
  expect(await coverage(page)).toBeGreaterThanOrEqual(0.99);
  // the closed curtain already hides the swap: a crossfade would only freeze the curtain's opening
  await expect.poll(() => viewTransition(page)).toMatch(/^(skipped|no view transition)$/);
  expect(await curtainCovers(page)).toBe(false);
});

test('on a phone the curtain closes over the menu and opens on the new page', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone menu');
  await page.goto('/about/');
  await recordCoverage(page);
  await page.getByRole('button', { name: 'Меню', exact: true }).click();
  await page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name: 'Контакты' }).click();
  await expect(page).toHaveURL(/\/contacts\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-curtain', 'open');
  expect(await coverage(page)).toBeGreaterThanOrEqual(0.99);
  expect(await curtainCovers(page)).toBe(false);
  await expect(page.getByRole('button', { name: 'Меню', exact: true })).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('navigation', { name: 'Основное меню' })).toBeHidden();
});

test('opening a book morphs the cover without the curtain', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same behaviour, checked once');
  await page.goto('/books/');
  await recordCurtain(page);
  await page.getByRole('link', { name: /Разорвать Оковы/ }).first().click();
  await expect(page).toHaveURL(/\/books\/razorvat-okovy\/$/);
  expect(await curtainLog(page)).not.toContain('closing');
  expect((await page.locator('.curtain-left').boundingBox())!.x + (await page.locator('.curtain-left').boundingBox())!.width).toBeLessThanOrEqual(0);
});

test('with animations switched off, opening a book skips the view-transition animation', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same behaviour, checked once');
  await page.goto('/books/');
  await page.getByRole('button', { name: 'Анимации' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  // A native ViewTransition's `ready` promise fulfils when its pseudo-element animation is about to
  // start and rejects when the transition was skipped, so it records deterministically whether the
  // cover morph / root crossfade ran. The listener runs after the site's own before-swap handler.
  await page.evaluate(() => {
    const w = window as unknown as { __vt?: string };
    w.__vt = 'pending';
    document.addEventListener('astro:before-swap', (event) => {
      const vt = (event as Event & { viewTransition?: ViewTransition }).viewTransition;
      if (!vt) w.__vt = 'no view transition';
      else vt.ready.then(() => (w.__vt = 'animated'), () => (w.__vt = 'skipped'));
    }, { once: true });
  });
  await page.getByRole('link', { name: /Разорвать Оковы/ }).first().click();
  await expect(page).toHaveURL(/\/books\/razorvat-okovy\/$/);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __vt?: string }).__vt)).toBe('skipped');
});

test('the intro plays once per session on the home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'played', { timeout: 8000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ада Астарта');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'skipped');
});

const menu = (page: import('@playwright/test').Page, name: string) =>
  page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name });

async function curtainCovers(page: import('@playwright/test').Page) {
  const box = await page.locator('.curtain-left').boundingBox();
  return box ? box.x + box.width > 0 : false;
}

test('back navigation leaves the curtain open', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop menu');
  await page.goto('/about/');
  await menu(page, 'Контакты').click();
  await expect(page).toHaveURL(/\/contacts\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-curtain', 'open');
  expect(await curtainCovers(page)).toBe(false);
});

test('rapid double navigation ends on the last page with the curtain open', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop menu');
  await page.goto('/about/');
  await page.evaluate(() => {
    const links = document.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Основное меню"] a');
    const find = (t: string) => [...links].find((a) => a.textContent?.trim() === t)!;
    find('Контакты').click();
    find('Новости').click();
  });
  await expect(page).toHaveURL(/\/news\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-curtain', 'open');
  await expect.poll(() => curtainCovers(page)).toBe(false);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('no intro and no curtain', async ({ page, isMobile }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'skipped');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toBeVisible();
    expect(await h1.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    test.skip(isMobile, 'desktop menu');
    await recordCurtain(page);
    await menu(page, 'Контакты').click();
    await expect(page).toHaveURL(/\/contacts\/$/);
    expect(await curtainLog(page)).not.toContain('closing');
  });
});
