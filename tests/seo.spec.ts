import { test, expect } from './fixtures/test-base';

test('TC-030: SEO/metadata completeness (title, description, lang, charset, viewport)', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  await test.step('navigate to homepage', async () => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
  });

  await test.step('assert <title> is present and non-empty', async () => {
    const title = await page.locator('title').textContent();
    expect(title?.trim().length).toBeGreaterThan(0);
  });

  await test.step('assert meta description present and non-empty', async () => {
    await expect(page.locator('meta[name="description"]')).toBeAttached();
    const content = await page.locator('meta[name="description"]').getAttribute('content');
    expect(content?.trim().length).toBeGreaterThan(0);
  });

  await test.step('assert html lang and charset', async () => {
    await expect(page.locator('html')).toHaveAttribute('lang', /^en/);
    await expect(page.locator('meta[charset]')).toBeAttached();
  });

  await test.step('assert viewport meta present', async () => {
    await expect(page.locator('meta[name="viewport"]')).toBeAttached();
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
