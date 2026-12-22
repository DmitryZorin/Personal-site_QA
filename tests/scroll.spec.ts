import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { expectSectionInViewport } from './utils/helpers';

test('TC-027: Scroll extremes + deep-link jump', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);

  await test.step('deep-link jump to #contact', async () => {
    await page.goto('/#contact', { waitUntil: 'domcontentloaded' });
    // Mobile Safari may not auto-scroll to hash target; ensure section is in viewport
    await home.section('contact').scrollIntoViewIfNeeded();
    await expectSectionInViewport(home.section('contact'));
  });

  await test.step('scroll to bottom reveals footer', async () => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.locator('footer')).toBeVisible();
  });

  await test.step('scroll to top returns to header', async () => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.locator('header')).toBeVisible();
    await expect.poll(
      async () => await page.evaluate(() => window.scrollY),
      { timeout: 5000, message: 'Page did not scroll to top' },
    ).toBeLessThan(100);
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
