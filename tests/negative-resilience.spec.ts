import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { NavPage } from './fixtures/page-objects/NavPage';

// NOTE: expectNoConsoleErrors / expectNoNetworkErrors fixtures are intentionally
// NOT used in these tests. Each test deliberately induces a network/URL failure;
// the expected failed requests and browser resource logs would cause false
// negatives. Only manual page-error (uncaught exception) checks are used,
// mirroring the pattern established by TC-020 in negative.spec.ts.

test('TC-031: CV download abort then recovery', async ({ page }) => {
  const home = new HomePage(page);
  const nav = new NavPage(page);
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await test.step('navigate to homepage', async () => {
    await home.goto();
  });

  await test.step('abort CV PDF route', async () => {
    await page.route(
      '**/CV_Dmitry_Zorin_QA_Engineer.pdf',
      async (route) => await route.abort(),
    );
  });

  await test.step('click CV while PDF route is aborted — no crash, shell usable', async () => {
    const downloadPromise = page.waitForEvent('download');
    await nav.cvButton.click();
    // Await the download event so the request is dispatched; whether the
    // download ultimately reports failure depends on the browser/stack, but
    // the page must not throw an uncaught exception.
    const download = await downloadPromise;
    // Attach failure listener for diagnostics without gating on it (abort may
    // not propagate to the download object in every browser).
    download.failure().then((failure) => {
      if (failure) {
        console.log(`CV download failed as expected: ${failure.message}`);
      }
    });

    expect(pageErrors).toEqual([]);
  });

  await test.step('shell still usable — nav to About section', async () => {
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

  await test.step('restore network and retry download succeeds', async () => {
    await page.unroute('**/CV_Dmitry_Zorin_QA_Engineer.pdf');
    const retryPromise = page.waitForEvent('download');
    await nav.cvButton.click();
    const retryDownload = await retryPromise;
    expect(await retryDownload.failure()).toBeNull();
    expect(await retryDownload.path()).not.toBeNull();
    expect(await retryDownload.suggestedFilename()).toBe(
      'CV_Dmitry_Zorin_QA_Engineer.pdf',
    );
    expect(pageErrors).toEqual([]);
  });
});

test('TC-032: Broken static asset does not break page shell', async ({
  page,
}) => {
  const home = new HomePage(page);
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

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
  page.on('pageerror', (err) => pageErrors.push(err.message));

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
