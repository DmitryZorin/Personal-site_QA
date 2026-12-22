import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { ExpertisePage } from './fixtures/page-objects/ExpertisePage';

const TABS = [
  { label: 'Strategy & Design', heading: 'Test strategy, built from scratch' },
  { label: 'E2E & Regression', heading: 'End-to-end coverage across releases' },
  { label: 'API & Data', heading: 'APIs validated, data verified' },
  { label: 'Automation', heading: 'Automation where it pays for itself' },
];

test('TC-004: Expertise tabs switch with ARIA state', async ({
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

test('TC-016: Expertise tabs keyboard activation (Enter / Space)', async ({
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

  const TABS = [
    { label: 'Strategy & Design', heading: 'Test strategy, built from scratch' },
    { label: 'E2E & Regression', heading: 'End-to-end coverage across releases' },
    { label: 'API & Data', heading: 'APIs validated, data verified' },
    { label: 'Automation', heading: 'Automation where it pays for itself' },
  ];

  for (const { label, heading } of TABS) {
    await test.step(`keyboard-activate ${label} tab via Enter`, async () => {
      await expertisePage.tab(label).focus();
      await expect(expertisePage.tab(label)).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(expertisePage.tab(label)).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await expect(expertisePage.panelHeading()).toHaveText(heading);
    });
  }

  await test.step('Space also activates a focused tab', async () => {
    const last = TABS[TABS.length - 1];
    await expertisePage.tab(last.label).focus();
    await page.keyboard.press('Space');
    await expect(expertisePage.tab(last.label)).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(expertisePage.panelHeading()).toHaveText(last.heading);
  });

  await test.step('non-active tabs have aria-selected=false', async () => {
    const active = TABS[TABS.length - 1].label;
    for (const { label } of TABS) {
      if (label !== active) {
        await expect(expertisePage.tab(label)).toHaveAttribute(
          'aria-selected',
          'false',
        );
      }
    }
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
