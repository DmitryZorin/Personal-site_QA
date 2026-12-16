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
      await expertisePage.tab(label).click();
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
    await test.step(`assert panel heading for ${label}`, async () => {
      await expect(expertisePage.panelHeading()).toHaveText(heading);
    });
  }

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
