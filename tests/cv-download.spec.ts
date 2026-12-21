import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { NavPage } from './fixtures/page-objects/NavPage';

test('TC-005: CV download returns valid PDF', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);
  const nav = new NavPage(page);

  await test.step('navigate to homepage', async () => {
    await home.goto();
  });

  await test.step('assert CV link attributes', async () => {
    await expect(nav.cvButton).toHaveAttribute(
      'href',
      '/CV_Dmitry_Zorin_QA_Engineer.pdf',
    );
    await expect(nav.cvButton).toHaveAttribute('download');
  });

  await test.step('click CV and assert PDF download', async () => {
    // Verify response headers via a direct request to the CV URL
    const headersResponse = await page.request.fetch(
      '/CV_Dmitry_Zorin_QA_Engineer.pdf',
    );
    expect(headersResponse.status()).toBe(200);
    expect(headersResponse.headers()['content-type']).toContain(
      'application/pdf',
    );
    expect(headersResponse.headers()['content-disposition']).toContain(
      'inline',
    );

    // Trigger and verify download
    const downloadPromise = page.waitForEvent('download');
    await nav.cvButton.click();
    const download = await downloadPromise;
    await expect(download.suggestedFilename()).toBe(
      'CV_Dmitry_Zorin_QA_Engineer.pdf',
    );
    await expect(download.url()).toContain('CV_Dmitry_Zorin_QA_Engineer.pdf');

    // Assert download completion and file integrity
    expect(await download.failure()).toBeNull();
    expect(await download.path()).not.toBeNull();
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
