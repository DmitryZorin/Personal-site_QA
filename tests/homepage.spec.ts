import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';

test('TC-001: Homepage loads without errors @prod-stable', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);

  await test.step('navigate to homepage', async () => {
    await home.goto();
  });

  await test.step('assert five main sections render', async () => {
    await expect(home.section('about')).toBeVisible();
    await expect(home.section('expertise')).toBeVisible();
    await expect(home.section('career')).toBeVisible();
    await expect(home.section('projects')).toBeVisible();
    await expect(home.section('contact')).toBeVisible();
  });

  await test.step('assert skip-link is attached, focusable, and visible', async () => {
    const skipLink = page.getByRole('link', { name: /skip to/i });
    await expect(skipLink).toBeAttached();
    await skipLink.focus();
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeVisible();
  });

  await test.step('assert Open Graph metadata present', async () => {
    const ogUrl = page.locator('meta[property="og:url"]');
    const ogImage = page.locator('meta[property="og:image"]');
    await expect(ogUrl).toHaveAttribute(
      'content',
      /https:\/\/dmitry-zorin-qa\.vercel\.app/,
    );
    await expect(ogImage).toHaveAttribute('content', /.+/);
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
