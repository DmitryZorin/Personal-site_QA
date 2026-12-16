import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

// Playwright has no built-in toBeInViewport matcher. After a nav anchor click
// the page scrolls to the target section; assert the section's bounding box
// intersects the viewport.
export async function expectSectionInViewport(locator: Locator): Promise<void> {
  const page: Page = locator.page();
  const viewport = await page.viewportSize();
  if (!viewport) {
    throw new Error('Unable to read viewport size');
  }

  const box = await locator.boundingBox();
  if (!box) {
    throw new Error('Element has no bounding box — it is not rendered in the DOM');
  }

  // After a nav anchor click the page scrolls (smooth or instant depending on
  // prefers-reduced-motion). Poll until the section's top edge lands inside the
  // viewport instead of asserting on a single stale bounding box read.
  await expect.poll(
    async () => {
      const current = await locator.boundingBox();
      return current ? current.y : -1;
    },
    {
      message: 'Target section did not scroll into the viewport',
      timeout: 5000,
    },
  ).toBeLessThan(viewport.height);

  expect(box.y + box.height).toBeGreaterThan(0);
}
