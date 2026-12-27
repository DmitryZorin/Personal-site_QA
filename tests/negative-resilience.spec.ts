import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { NavPage } from './fixtures/page-objects/NavPage';

// NOTE: expectNoConsoleErrors / expectNoNetworkErrors fixtures are intentionally
// NOT used in these tests. Each test deliberately induces a network/URL failure;
// the expected failed requests and browser resource logs would cause false
// negatives. Only manual page-error (uncaught exception) checks are used,
// mirroring the pattern established by TC-020 in negative.spec.ts.

// pageerror payloads can be Error objects or strings depending on the browser,
// so normalise every entry to a string before pushing.
function recordPageError(page: import('@playwright/test').Page, errors: string[]): void {
  page.on('pageerror', (err) => errors.push(err instanceof Error ? err.message : String(err)));
}

test('TC-031: CV download network failure then recovery', async ({ page }) => {
  const home = new HomePage(page);
  const nav = new NavPage(page);
  const pageErrors: string[] = [];
  recordPageError(page, pageErrors);

  let intercepted = 0;

  // Retry the initial homepage load: on a cold browser context the deployed
  // SUT can intermittently serve Chrome's built-in error page
  // (chrome-error://chromewebdata/), interrupting Playwright's navigation
  // before the test can even begin. This pre-condition retry does not weaken
  // any test assertion — every assertion downstream is unchanged.
  async function gotoHomepageWithRetry(maxAttempts = 3): Promise<void> {
    let lastError: Error | null = null;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await home.goto();
        return;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        if (attempt < maxAttempts) {
          await page.waitForTimeout(500);
        }
      }
    }
    throw lastError!;
  }

  await test.step('navigate to homepage', async () => {
    await gotoHomepageWithRetry();
  });

  await test.step('abort CV PDF requests at the network layer', async () => {
    await page.route('**/CV_*.pdf', async (route) => {
      intercepted += 1;
      await route.abort();
    });
  });

  await test.step('navigate to CV URL while route is aborted — fails gracefully, no crash', async () => {
    let gotoError: Error | null = null;
    try {
      await page.goto('/CV_Dmitry_Zorin_QA_Engineer.pdf', { waitUntil: 'domcontentloaded' });
    } catch (err) {
      gotoError = err instanceof Error ? err : new Error(String(err));
    }

    // Route handler must have been triggered — proves genuine network-layer
    // interception of the CV asset rather than a no-op.
    expect(intercepted).toBeGreaterThanOrEqual(1);
    // The CV navigation must fail at the network layer.
    expect(gotoError).not.toBeNull();
    // No uncaught exceptions may surface from the failed navigation.
    expect(pageErrors, 'uncaught exceptions during aborted CV navigation').toEqual([]);
  });

  await test.step('shell still usable — recover to homepage, then nav to About section', async () => {
    // Stop any pending error navigation left by the aborted CV request, then
    // recover to a known state (mirrors TC-020 recovery).
    await page.evaluate(() => window.stop()).catch(() => {});
    await home.goto();
    const viewport = page.viewportSize();
    const isMobile = viewport ? viewport.width < 768 : false;
    if (isMobile) {
      await nav.openMobileMenu();
      await nav.drawerLink('About').click();
    } else {
      await nav.navLink('About').click();
    }
    await expect(home.section('about')).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  await test.step('restore network and retry fetch succeeds with valid PDF bytes', async () => {
    await page.unroute('**/CV_*.pdf');
    const response = await page.request.fetch('/CV_Dmitry_Zorin_QA_Engineer.pdf');
    expect(response.status()).toBe(200);
    const buf = await response.body();
    expect(buf.slice(0, 5).toString('latin1')).toBe('%PDF-');
    expect(response.headers()['content-type']).toContain('application/pdf');
    expect(pageErrors).toEqual([]);
  });
});

test('TC-032: Broken static asset does not break page shell', async ({
  page,
}) => {
  const home = new HomePage(page);
  const pageErrors: string[] = [];
  recordPageError(page, pageErrors);

  await test.step('abort image asset requests', async () => {
    await page.route(
      '**/*.{png,jpg,jpeg,svg,webp,ico}',
      async (route) => await route.abort(),
    );
  });

  await test.step('navigate to homepage with assets failing', async () => {
    await home.goto();
    await page.waitForLoadState('load');
  });

  await test.step('no uncaught exceptions despite failed assets', async () => {
    expect(pageErrors).toEqual([]);
  });

  await test.step('page shell still renders core sections', async () => {
    await expect(home.section('about')).toBeVisible();
    await expect(home.section('expertise')).toBeVisible();
    await expect(home.section('contact')).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});

test('TC-033: Invalid query parameters and nonexistent anchor hash', async ({
  page,
}) => {
  const home = new HomePage(page);
  const pageErrors: string[] = [];
  recordPageError(page, pageErrors);

  await test.step('navigate with invalid query parameters', async () => {
    const response = await page.goto(
      '/?invalid=query&foo=bar',
      { waitUntil: 'domcontentloaded' },
    );
    expect(response).not.toBeNull();
    expect(response!.status()).toBe(200);
    expect(pageErrors).toEqual([]);
    await expect(home.section('about')).toBeVisible();
  });

  await test.step('navigate with nonexistent anchor hash', async () => {
    const response = await page.goto('/#nonexistent-section', {
      waitUntil: 'domcontentloaded',
    });
    expect(response).not.toBeNull();
    expect(response!.status()).toBe(200);
    expect(pageErrors).toEqual([]);
    // Hash target does not exist; homepage shell still loads without crashing.
    await expect(home.section('about')).toBeVisible();
  });

  await test.step('no uncaught exceptions across both URL edge cases', async () => {
    expect(pageErrors).toEqual([]);
  });
});
