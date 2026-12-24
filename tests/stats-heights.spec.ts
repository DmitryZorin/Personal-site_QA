import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';

// Max allowed pixel difference between the tallest and shortest Stats card.
// Allows for subpixel rendering differences across browsers while still
// catching real height regressions (e.g. a card growing by a text line).
const HEIGHT_TOLERANCE_PX = 2;

test('TC-010: Hero Stats cards have equal rendered heights on mobile @prod-stable', async ({
  page,
}) => {
  const home = new HomePage(page);
  const viewport = page.viewportSize();
  const isMobile = viewport ? viewport.width < 768 : false;

  await test.step('navigate to homepage', async () => {
    await home.goto();
    // 'load' ensures stylesheets (and thus card layout sizes) are settled
    // before reading bounding boxes.
    await page.waitForLoadState('load');
  });

  await test.step('assert four hero Stats cards render', async () => {
    const cards = home.statsCards();
    await expect(cards).toHaveCount(4);
    for (let i = 0; i < await cards.count(); i++) {
      await expect(cards.nth(i)).toBeVisible();
    }
  });

  await test.step('assert equal rendered heights on mobile viewport', async () => {
    if (!isMobile) {
      test.skip(
        `Stats card height equality is asserted on mobile viewports only (current: ${viewport?.width}x${viewport?.height})`,
      );
    }

    // document.fonts.ready ensures web fonts used by the stat numbers/labels
    // are loaded, so text wrapping and line heights are final before measuring.
    await page.evaluate(() => document.fonts.ready);

    const cards = home.statsCards();
    const boxes = await Promise.all(
      (await cards.all()).map(async (card) => await card.boundingBox()),
    );

    const missingBoxes = boxes.filter((box) => !box);
    expect(missingBoxes).toEqual([]);

    const heights = boxes.map((box) => box!.height);
    const widths = boxes.map((box) => box!.width);
    const maxHeight = Math.max(...heights);
    const minHeight = Math.min(...heights);
    const delta = maxHeight - minHeight;

    if (delta > HEIGHT_TOLERANCE_PX) {
      throw new Error(
        `Expected all hero Stats cards to have equal rendered heights on mobile (tolerance ${HEIGHT_TOLERANCE_PX}px). ` +
          `Card heights: ${heights.join('px, ')}px; widths: ${widths.join('px, ')}px; delta ${delta}px`,
      );
    }
  });
});
