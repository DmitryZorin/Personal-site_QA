import * as fs from 'fs';
import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { NavPage } from './fixtures/page-objects/NavPage';
import { FooterPage } from './fixtures/page-objects/FooterPage';

test('TC-005: CV download returns valid PDF @prod-stable', async ({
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

test('TC-013: Downloaded CV PDF integrity and currency', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);
  const nav = new NavPage(page);
  const footer = new FooterPage(page);

  await test.step('navigate to homepage', async () => {
    await home.goto();
  });

  await test.step('assert CV links present in Nav and Footer', async () => {
    await expect(nav.cvButton).toBeVisible();
    await expect(nav.cvButton).toHaveAttribute(
      'href',
      '/CV_Dmitry_Zorin_QA_Engineer.pdf',
    );
    await expect(nav.cvButton).toHaveAttribute('download');
    await expect(footer.cvLink()).toBeVisible();
    await expect(footer.cvLink()).toHaveAttribute(
      'href',
      '/CV_Dmitry_Zorin_QA_Engineer.pdf',
    );
    await expect(footer.cvLink()).toHaveAttribute('download');
  });

  await test.step(
    'download CV and validate file integrity with Node built-ins',
    async () => {
      const downloadPromise = page.waitForEvent('download');
      await nav.cvButton.click();
      const download = await downloadPromise;

      expect(await download.failure()).toBeNull();
      const downloadPath = await download.path();
      expect(downloadPath).not.toBeNull();

      const buf = fs.readFileSync(downloadPath!);
      const content = buf.toString('latin1');

      // Non-empty byte size guard
      expect(buf.length).toBeGreaterThan(0);
      // PDF header guard
      expect(buf.slice(0, 5).toString('latin1')).toBe('%PDF-');
      // Currency markers from published CV metadata (uncompressed streams)
      expect(content).toContain('Dmitry Zorin');
      expect(content).toContain('dmitry-zorin-qa.vercel.app');
      // Page count guard (current published CV has 2 pages)
      const countMatch = content.match(/\/Count\s+(\d+)/);
      expect(countMatch).not.toBeNull();
      expect(parseInt(countMatch![1], 10)).toBeGreaterThan(0);
    },
  );

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
