import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { NavPage } from './fixtures/page-objects/NavPage';
import { ExpertisePage } from './fixtures/page-objects/ExpertisePage';

type AxeViolation = { impact?: string | null | undefined; id: string; description: string };

function assertNoCriticalSerious(results: { violations: AxeViolation[] }, label: string): void {
  const criticalSerious = results.violations.filter(
    (v: AxeViolation) => v.impact === 'critical' || v.impact === 'serious',
  );
  expect(criticalSerious, `${label}: critical/serious violations`).toEqual([]);
  for (const violation of results.violations) {
    if (violation.impact === 'moderate' || violation.impact === 'minor') {
      console.log(
        `A11y warning (${violation.impact}) [${label}]: ${violation.id} — ${violation.description}`,
      );
    }
  }
}

test('TC-008: Accessibility baseline — homepage', async ({ page, axe }) => {
  const home = new HomePage(page);

  await test.step('navigate to homepage and settle layout', async () => {
    await home.goto();
    await page.waitForLoadState('load');
  });

  await test.step('axe scan: homepage baseline', async () => {
    const results = await axe().analyze();
    assertNoCriticalSerious(results, 'homepage baseline');
  });
});

test('TC-008: Accessibility baseline — desktop navigation', async ({
  page,
  axe,
}) => {
  test.skip(
    test.info().project.name !== 'chromium-desktop',
    'nav scan only on desktop',
  );
  const home = new HomePage(page);

  await test.step('navigate to homepage', async () => {
    await home.goto();
    await page.waitForLoadState('load');
  });

  await test.step('axe scan: desktop navigation region', async () => {
    const results = await axe().include('header nav').analyze();
    assertNoCriticalSerious(results, 'desktop nav');
  });
});

test('TC-008: Accessibility baseline — Expertise tabs switched', async ({
  page,
  axe,
}) => {
  const home = new HomePage(page);
  const expertisePage = new ExpertisePage(page);

  await test.step('navigate to homepage and scroll to Expertise', async () => {
    await home.goto();
    await page.waitForLoadState('load');
    await home.section('expertise').scrollIntoViewIfNeeded();
  });

  await test.step('switch Expertise tab', async () => {
    await expertisePage.tab('API & Data').click();
    await expect(expertisePage.panelHeading()).toHaveText(
      'APIs validated, data verified',
    );
  });

  await test.step('axe scan: expertise section', async () => {
    const results = await axe().include('#expertise').analyze();
    assertNoCriticalSerious(results, 'expertise tabs (switched)');
  });
});

test('TC-008: Accessibility baseline — mobile drawer opened', async ({
  page,
  axe,
}) => {
  test.skip(
    test.info().project.name === 'chromium-desktop',
    'drawer scan only on mobile',
  );
  const home = new HomePage(page);
  const nav = new NavPage(page);

  await test.step('navigate to homepage on mobile', async () => {
    await home.goto();
  });

  await test.step('open mobile drawer', async () => {
    await nav.toggleMenuButton.click();
    await expect(nav.drawerLink('About')).toBeVisible();
  });

  await test.step('axe scan: mobile drawer region', async () => {
    const results = await axe().include('header nav').analyze();
    assertNoCriticalSerious(results, 'mobile drawer');
  });
});

test('TC-008: Accessibility baseline — Projects section', async ({
  page,
  axe,
}) => {
  const home = new HomePage(page);

  await test.step('navigate to homepage and scroll to Projects', async () => {
    await home.goto();
    await home.section('projects').scrollIntoViewIfNeeded();
  });

  await test.step('axe scan: projects section', async () => {
    const results = await axe().include('#projects').analyze();
    assertNoCriticalSerious(results, 'projects section');
  });
});

test('TC-008: Accessibility baseline — Footer', async ({ page, axe }) => {
  const home = new HomePage(page);

  await test.step('navigate to homepage and scroll to Footer', async () => {
    await home.goto();
    await home.section('contact').scrollIntoViewIfNeeded();
  });

  await test.step('axe scan: footer', async () => {
    const results = await axe().include('footer').analyze();
    assertNoCriticalSerious(results, 'footer');
  });
});
