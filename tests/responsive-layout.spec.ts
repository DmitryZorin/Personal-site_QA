import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { NavPage } from './fixtures/page-objects/NavPage';

test('TC-007: Responsive layout at 3 viewports @prod-stable', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);
  const nav = new NavPage(page);
  const viewport = page.viewportSize();
  const isMobile = viewport ? viewport.width < 768 : false;

  await test.step('navigate to homepage', async () => {
    await home.goto();
  });

  await test.step('assert no horizontal overflow', async () => {
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(overflow).toBe(false);
  });

  await test.step('assert viewport-appropriate navigation', async () => {
    if (isMobile) {
      await expect(nav.toggleMenuButton).toBeVisible();
      await expect(nav.navLink('About')).toBeHidden();
    } else {
      await expect(nav.toggleMenuButton).toBeHidden();
      await expect(nav.navLink('About')).toBeVisible();
    }
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
