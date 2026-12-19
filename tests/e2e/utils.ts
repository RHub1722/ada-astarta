import { expect, type Locator } from '@playwright/test';

/**
 * Visible and fully faded in. `toBeVisible()` ignores opacity, and reveal tweens hide content with
 * opacity only, so this also requires the element's effective opacity (its own times every
 * ancestor's) to reach 1.
 */
export async function expectFullyShown(locator: Locator, timeout = 10_000): Promise<void> {
  await expect(locator).toBeVisible({ timeout });
  await expect
    .poll(
      () =>
        locator.evaluate((el) => {
          let opacity = 1;
          for (let node: Element | null = el; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
          return opacity;
        }),
      { timeout, message: 'effective opacity' },
    )
    .toBe(1);
}
