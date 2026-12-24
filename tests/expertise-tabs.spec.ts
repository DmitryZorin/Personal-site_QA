import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { ExpertisePage } from './fixtures/page-objects/ExpertisePage';

const TABS = [
  { label: 'Strategy & Design', heading: 'Test strategy, built from scratch', tabId: 'tab-strategy', panelId: 'panel-strategy' },
  { label: 'E2E & Regression', heading: 'End-to-end coverage across releases', tabId: 'tab-e2e', panelId: 'panel-e2e' },
  { label: 'API & Data', heading: 'APIs validated, data verified', tabId: 'tab-api', panelId: 'panel-api' },
  { label: 'Automation', heading: 'Automation where it pays for itself', tabId: 'tab-automation', panelId: 'panel-automation' },
] as const;

test('TC-004: Expertise tabs switch with ARIA state @prod-stable', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);
  const expertisePage = new ExpertisePage(page);

  await test.step('navigate to homepage and scroll to Expertise', async () => {
    await home.goto();
    // 'load' ensures stylesheets and layout are settled before scrolling on
    // mobile WebKit, where domcontentloaded can fire before the page is stable.
    await page.waitForLoadState('load');
    await home.section('expertise').scrollIntoViewIfNeeded();
  });

  await test.step('assert four tabs render with role=tab', async () => {
    await expect(expertisePage.tablist).toBeVisible();
    await expect(expertisePage.tabs()).toHaveCount(4);
  });

  await test.step('assert initial tab Strategy & Design has aria-selected=true', async () => {
    await expect(expertisePage.tab('Strategy & Design')).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  for (const { label, heading } of TABS) {
    await test.step(`click ${label} tab`, async () => {
      const tab = expertisePage.tab(label);
      // Scroll into view and let the page settle before clicking. On mobile
      // WebKit, a programmatic scroll can keep the element settling past
      // Playwright's post-scroll stability re-check, causing .click() to
      // hang until the 30s action timeout. Scrolling first makes the click's
      // re-check pass immediately instead of retrying to timeout.
      await tab.scrollIntoViewIfNeeded();
      await tab.click();
    });
    // Wait for the panel heading to update first; this confirms the tab
    // switch completed and gives React time to settle the DOM before
    // asserting ARIA state (mobile WebKit can lag on attribute updates).
    await test.step(`assert panel heading for ${label}`, async () => {
      await expect(expertisePage.panelHeading()).toHaveText(heading);
    });
    await test.step(`assert ${label} aria-selected=true and others false`, async () => {
      await expect(expertisePage.tab(label)).toHaveAttribute(
        'aria-selected',
        'true',
      );
      for (const { label: other } of TABS) {
        if (other !== label) {
          await expect(expertisePage.tab(other)).toHaveAttribute(
            'aria-selected',
            'false',
          );
        }
      }
    });
  }

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});

test('TC-016: Expertise tabs WAI-ARIA keyboard navigation (Arrow keys, Home, End)', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);
  const expertisePage = new ExpertisePage(page);

  await test.step('navigate to homepage and scroll to Expertise', async () => {
    await home.goto();
    await page.waitForLoadState('load');
    await home.section('expertise').scrollIntoViewIfNeeded();
  });

  await test.step('assert four tabs render with role=tab', async () => {
    await expect(expertisePage.tablist).toBeVisible();
    await expect(expertisePage.tabs()).toHaveCount(4);
  });

  // Initial state: Strategy & Design is active (but not focused - body is focused)
  await test.step('assert initial ARIA state (Strategy & Design active, not focused)', async () => {
    const firstTab = expertisePage.tab('Strategy & Design');
    await expect(firstTab).toHaveAttribute('aria-selected', 'true');
    await expect(firstTab).toHaveAttribute('tabIndex', '0');
    await expect(firstTab).not.toBeFocused();
    // Panel should be visible with correct heading
    await expect(expertisePage.panelHeading()).toHaveText('Test strategy, built from scratch');
  });

  // Focus the first tab to begin keyboard navigation
  await test.step('focus first tab (Strategy & Design)', async () => {
    await expertisePage.tab('Strategy & Design').focus();
    await assertTabPanelSync(page, expertisePage, TABS[0]);
  });

  // ArrowRight: move through all tabs with wrapping
  await test.step('ArrowRight moves focus/selection to next tab (Strategy & Design → E2E & Regression)', async () => {
    await page.keyboard.press('ArrowRight');
    await assertTabPanelSync(page, expertisePage, TABS[1]);
  });

  await test.step('ArrowRight moves focus/selection to next tab (E2E & Regression → API & Data)', async () => {
    await page.keyboard.press('ArrowRight');
    await assertTabPanelSync(page, expertisePage, TABS[2]);
  });

  await test.step('ArrowRight moves focus/selection to next tab (API & Data → Automation)', async () => {
    await page.keyboard.press('ArrowRight');
    await assertTabPanelSync(page, expertisePage, TABS[3]);
  });

  await test.step('ArrowRight wraps from last tab (Automation) to first (Strategy & Design)', async () => {
    await page.keyboard.press('ArrowRight');
    await assertTabPanelSync(page, expertisePage, TABS[0]);
  });

  // ArrowLeft: move backward with wrapping
  await test.step('ArrowLeft moves focus/selection to previous tab (Strategy & Design → Automation)', async () => {
    await page.keyboard.press('ArrowLeft');
    await assertTabPanelSync(page, expertisePage, TABS[3]);
  });

  await test.step('ArrowLeft moves focus/selection to previous tab (Automation → API & Data)', async () => {
    await page.keyboard.press('ArrowLeft');
    await assertTabPanelSync(page, expertisePage, TABS[2]);
  });

  await test.step('ArrowLeft moves focus/selection to previous tab (API & Data → E2E & Regression)', async () => {
    await page.keyboard.press('ArrowLeft');
    await assertTabPanelSync(page, expertisePage, TABS[1]);
  });

  // Home key: jumps to first tab
  await test.step('Home key jumps to first tab (Strategy & Design)', async () => {
    // Currently on E2E & Regression (TABS[1]) from previous step - not the first tab
    await assertTabPanelSync(page, expertisePage, TABS[1]);

    await page.keyboard.press('Home');
    await assertTabPanelSync(page, expertisePage, TABS[0]);
  });

  // End key: jumps to last tab
  await test.step('End key jumps to last tab (Automation)', async () => {
    // Ensure we're not on last tab (currently on Strategy & Design)
    await page.keyboard.press('End');
    await assertTabPanelSync(page, expertisePage, TABS[3]);
  });

  // Verify Enter/Space still activate focused tab (backward compatibility)
  await test.step('Enter key activates focused tab', async () => {
    // Navigate to API & Data via ArrowRight
    await page.keyboard.press('ArrowRight'); // Automation → Strategy & Design (wrap)
    await assertTabPanelSync(page, expertisePage, TABS[0]);
    await page.keyboard.press('ArrowRight'); // Strategy & Design → E2E & Regression
    await assertTabPanelSync(page, expertisePage, TABS[1]);
    await page.keyboard.press('ArrowRight'); // E2E & Regression → API & Data
    await assertTabPanelSync(page, expertisePage, TABS[2]);

    await page.keyboard.press('Enter');
    await assertTabPanelSync(page, expertisePage, TABS[2]);
  });

  await test.step('Space key activates focused tab', async () => {
    // Navigate to E2E & Regression via ArrowLeft
    await page.keyboard.press('ArrowLeft'); // API & Data → E2E & Regression
    await assertTabPanelSync(page, expertisePage, TABS[1]);

    await page.keyboard.press('Space');
    await assertTabPanelSync(page, expertisePage, TABS[1]);
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});

/**
 * Asserts full synchronization across:
 * - document.activeElement (focus)
 * - aria-selected (true on active, false on others)
 * - tabIndex (0 on active, -1 on inactive)
 * - aria-controls / aria-labelledby linkage (locate panel by #id, not by name)
 * - visible tabpanel content (heading matches expected)
 */
async function assertTabPanelSync(
  page: import('@playwright/test').Page,
  expertisePage: ExpertisePage,
  expectedTab: (typeof TABS)[number]
) {
  const { label, heading, tabId, panelId } = expectedTab;

  // 1. Focus is on the expected tab (Playwright retries toBeFocused internally)
  const activeTab = expertisePage.tab(label);
  await expect(activeTab).toBeFocused();

  // 2. aria-selected: true on active, false on others
  await expect(activeTab).toHaveAttribute('aria-selected', 'true');
  for (const { label: other } of TABS) {
    if (other !== label) {
      await expect(expertisePage.tab(other)).toHaveAttribute('aria-selected', 'false');
    }
  }

  // 3. tabIndex: 0 on active, -1 on inactive (roving tabindex)
  await expect(activeTab).toHaveAttribute('tabIndex', '0');
  for (const { label: other } of TABS) {
    if (other !== label) {
      await expect(expertisePage.tab(other)).toHaveAttribute('tabIndex', '-1');
    }
  }

  // 4. aria-controls / aria-labelledby linkage
  await expect(activeTab).toHaveAttribute('aria-controls', panelId);
  const panel = page.locator(`#${panelId}`);
  await expect(panel).toHaveAttribute('role', 'tabpanel');
  await expect(panel).toHaveAttribute('id', panelId);
  await expect(panel).toHaveAttribute('aria-labelledby', tabId);

  // 5. Visible tabpanel content matches (heading text)
  await expect(expertisePage.panelHeading()).toHaveText(heading);
}
