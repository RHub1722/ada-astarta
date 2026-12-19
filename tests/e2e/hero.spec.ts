import { expect, type Page, test } from '@playwright/test';

type IntroSample = { t: number; intro: string; tagline: number; actions: number };

/** Records the tagline's and the buttons' opacity on every animation frame from the start of the document until the intro has played. */
async function sampleIntro(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const samples: IntroSample[] = [];
    (window as unknown as { __intro: IntroSample[] }).__intro = samples;
    const tick = () => {
      const tagline = document.querySelector('.hero-tagline');
      const actions = document.querySelector('.hero-actions');
      if (tagline && actions) {
        samples.push({
          t: Math.round(performance.now()),
          intro: document.documentElement.dataset.intro ?? '',
          tagline: Number(getComputedStyle(tagline).opacity),
          actions: Number(getComputedStyle(actions).opacity),
        });
      }
      if (document.documentElement.dataset.intro !== 'played') requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/** Nothing in the intro starts below 0.15 (the tagline is the home LCP element), and nothing shown at full strength ever drops back to faint. */
function expectNoBlink(samples: IntroSample[]): void {
  expect(samples.length, 'frames sampled').toBeGreaterThan(10);
  for (const key of ['tagline', 'actions'] as const) {
    let peak = 0;
    for (const s of samples) {
      expect(peak >= 0.9 && s[key] < 0.2, `${key} dropped from ${peak} to ${s[key]} at ${s.t} ms (data-intro=${s.intro})`).toBe(false);
      expect(s[key], `${key} opacity at ${s.t} ms (data-intro=${s.intro})`).toBeGreaterThanOrEqual(0.15);
      peak = Math.max(peak, s[key]);
    }
  }
}

test('the first-visit intro starts faint from the first frame, even when the page finishes loading late', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same behaviour, checked once');
  // hold the name picture for 2 s, so window `load` (and with it astro:page-load) comes late
  await page.route(/\/_astro\/title\.[^/]+\.webp$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await route.continue();
  });
  await sampleIntro(page);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'played', { timeout: 10_000 });
  expectNoBlink(await page.evaluate(() => (window as unknown as { __intro: IntroSample[] }).__intro));
});

test('switching animations off mid-intro shows the whole first screen at once', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same behaviour, checked once');
  // keep the page loading, so the intro is surely still running when animations go off
  await page.route(/\/_astro\/title\.[^/]+\.webp$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const opacities = await page.evaluate(() => {
    if (document.documentElement.dataset.intro !== 'playing') return 'the intro is not playing';
    // what the animations toggle does (lib/motion.ts setMotion)
    localStorage.setItem('ada-motion', 'off');
    document.documentElement.dataset.motion = 'off';
    return ['.hero-kicker', '.hero-tagline', '.hero-actions'].map((s) => getComputedStyle(document.querySelector(s)!).opacity);
  });
  // the tagline and the buttons wait 0.5 s and 0.7 s before fading up; with animations off they must not
  expect(opacities).toEqual(['1', '1', '1']);
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'played', { timeout: 8000 });
  await expect(page.locator('.hero-title img')).toHaveCSS('opacity', '1');
});

test('the intro plays without a blink on the first client-side visit to home', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop menu');
  await sampleIntro(page);
  await page.goto('/about/');
  await page.locator('.site-header .brand').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'played', { timeout: 8000 });
  const samples = await page.evaluate(() => (window as unknown as { __intro: IntroSample[] }).__intro);
  expect(samples.some((s) => s.intro === 'playing'), 'the intro played').toBe(true);
  expectNoBlink(samples);
});

test('the name is the mockup picture inside a real heading', async ({ page }) => {
  await page.goto('/');
  const h1 = page.getByRole('heading', { level: 1, name: 'Ада Астарта' });
  await expect(h1).toBeVisible();
  const img = h1.locator('img');
  await expect(img).toHaveAttribute('alt', '');
  await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.hero-actions .btn svg')).toHaveCount(2);
});

test('gold lights up under the mouse over the name', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no mouse on phones');
  await page.goto('/');
  const box = (await page.locator('.hero-title').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width / 2 + 12, box.y + box.height / 2, { steps: 3 });
  await expect.poll(() => page.locator('.title-glow').evaluate((el) => (el as HTMLElement).style.getPropertyValue('--mx'))).toMatch(/px$/);
});

test.describe('on a 375px phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('the hero buttons fit without sideways scrolling', async ({ page }) => {
    await page.goto('/');
    for (const btn of await page.locator('.hero-actions .btn').all()) {
      const box = (await btn.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(375);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  });

  test('the kicker stays on one line', async ({ page }) => {
    await page.goto('/');
    expect((await page.locator('.hero-kicker').boundingBox())!.height).toBeLessThan(32);
  });
});

test.describe('on a wide desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('the hero buttons share one row', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop layout');
    await page.goto('/');
    // the intro now starts at first paint, so `load` can find the row still rising; the two boxes are read
    // one after the other, so measure once it has settled
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'played', { timeout: 8000 });
    const [a, b] = await page.locator('.hero-actions .btn').all();
    expect((await a.boundingBox())!.y).toBe((await b.boundingBox())!.y);
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the name is static: no glint, no glow', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.title-glint')).toBeHidden();
    await expect(page.locator('.title-glow')).toBeHidden();
    await expect(page.locator('.hero-title img')).toHaveCSS('opacity', '1');
  });
});
