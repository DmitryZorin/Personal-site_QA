import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';

test('TC-008: Accessibility baseline (critical/serious)', async ({
  page,
  axe,
}) => {
  const home = new HomePage(page);

  await test.step('navigate to homepage and scroll to bottom', async () => {
    await home.goto();
    // 'load' ensures stylesheets and layout are settled before scrolling on
    // mobile WebKit, where domcontentloaded can fire before the page is stable.
    await page.waitForLoadState('load');
    await home.section('contact').scrollIntoViewIfNeeded();
  });

  await test.step('run axe scan and assert no critical/serious violations', async () => {
    const results = await axe().analyze();
    const criticalSerious = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(criticalSerious).toEqual([]);

    for (const violation of results.violations) {
      if (violation.impact === 'moderate' || violation.impact === 'minor') {
        console.log(
          `A11y warning (${violation.impact}): ${violation.id} — ${violation.description}`,
        );
      }
    }
  });
});
