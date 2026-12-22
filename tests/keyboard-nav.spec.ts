import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { NavPage } from './fixtures/page-objects/NavPage';

test('TC-015: Full keyboard navigation (Tab / focus management)', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  test.skip(
    test.info().project.name === 'mobile-safari',
    'TC-015 Tab-order assertion not reliable on mobile Safari (no physical Tab key); CV focus test covers mobile',
  );

  const home = new HomePage(page);
  const nav = new NavPage(page);

  await test.step('navigate to homepage', async () => {
    await home.goto();
  });

  await test.step('Tab reaches skip-link', async () => {
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: /skip to/i })).toBeFocused();
    await expect(page.getByRole('link', { name: /skip to/i })).toBeVisible();
  });

  await test.step('Tab moves focus to next visible interactive element', async () => {
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    await expect(focused).toBeVisible();
    await expect(focused).toBeEnabled();
    const tagName = await page.evaluate(() => document.activeElement?.tagName);
    expect(['A', 'BUTTON']).toContain(tagName);
  });

  await test.step('CV button is keyboard-focusable', async () => {
    await nav.cvButton.focus();
    await expect(nav.cvButton).toBeFocused();
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
