import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';

// NOTE: expectNoConsoleErrors / expectNoNetworkErrors fixtures are intentionally
// NOT used. The test navigates to an invalid route that returns HTTP 404 by
// design; the browser logs expected 404 resource errors to console, and the
// same-origin 4xx response would trip expectNoNetworkErrors. Only manual
// page-error (uncaught exception) checks are used. Recovery is done via a
// direct navigation to '/' because the 404 page does not reliably expose a
// usable nav shell across all viewports.
test('TC-020: Invalid route returns graceful 404, shell recovers', async ({
  page,
}) => {
  const home = new HomePage(page);
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await test.step('navigate to invalid route', async () => {
    const response = await page.goto('/this-route-does-not-exist-xyz', {
      waitUntil: 'domcontentloaded',
    });
    // Live SUT confirmed to return real HTTP 404 for invalid routes.
    expect(response).not.toBeNull();
    expect(response!.status()).toBe(404);
  });

  await test.step('page loads without uncaught exception', async () => {
    expect(pageErrors).toEqual([]);
  });

  await test.step('recover by navigating to homepage', async () => {
    await home.goto();
    await expect(home.section('about')).toBeVisible();
  });

  await test.step('recovered page has no uncaught exceptions', async () => {
    expect(pageErrors).toEqual([]);
  });
});
