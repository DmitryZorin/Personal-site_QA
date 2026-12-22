import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { NavPage } from './fixtures/page-objects/NavPage';
import { ExpertisePage } from './fixtures/page-objects/ExpertisePage';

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
  const expertisePage = new ExpertisePage(page);

  await test.step('navigate to homepage', async () => {
    await home.goto();
  });

  await test.step('initial page load does not auto-focus #expertise or scroll away from top', async () => {
    // Page should start at top (scrollY = 0)
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBe(0);

    // Active element should be <body>, not the expertise tablist or any tab
    const activeElement = await page.evaluate(() => ({
      tagName: document.activeElement?.tagName,
      id: document.activeElement?.id,
    }));
    expect(activeElement.tagName).toBe('BODY');
    expect(activeElement.id).not.toContain('tab-');
    expect(activeElement.id).not.toBe('expertise');

    // First tab should have aria-selected=true and tabIndex=0 but NOT be focused
    const firstTab = expertisePage.tab('Strategy & Design');
    await expect(firstTab).toHaveAttribute('aria-selected', 'true');
    await expect(firstTab).toHaveAttribute('tabIndex', '0');
    await expect(firstTab).not.toBeFocused();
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

  await test.step('Tab enters Expertise tablist once on active tab (roving tabindex)', async () => {
    // Scroll to expertise section to bring the tablist into view
    await home.section('expertise').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    // Focus the active tab — it has tabIndex=0 (roving tabindex), others have tabIndex=-1
    const firstTab = expertisePage.tab('Strategy & Design');
    await firstTab.focus();
    await expect(firstTab).toBeFocused();
    await expect(firstTab).toHaveAttribute('tabIndex', '0');

    // Verify inactive tabs have tabIndex=-1
    for (const { label } of [
      { label: 'E2E & Regression' },
      { label: 'API & Data' },
      { label: 'Automation' },
    ]) {
      await expect(expertisePage.tab(label)).toHaveAttribute('tabIndex', '-1');
    }

    // Press Tab — roving tabindex means focus should exit the tablist after
    // visiting the active tab once, not step through all 4 tab buttons.
    await page.keyboard.press('Tab');
    const focusedAfterTablist = page.locator(':focus');
    const roleAfter = await focusedAfterTablist.getAttribute('role').catch(() => null);
    const idAfter = await focusedAfterTablist.getAttribute('id').catch(() => null);

    // Focus should no longer be on any tab button inside the tablist
    expect(roleAfter).not.toBe('tab');
    // Guard against null id before string assertion
    if (idAfter !== null) {
      expect(idAfter).not.toContain('tab-');
    }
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
