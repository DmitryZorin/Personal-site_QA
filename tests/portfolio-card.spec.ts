import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';

test('TC-009: Portfolio card renders with links', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);

  await test.step('navigate to homepage and scroll to Projects', async () => {
    await home.goto();
    await home.section('projects').scrollIntoViewIfNeeded();
  });

  await test.step('assert Playwright E2E card title', async () => {
    await expect(
      page.getByRole('heading', {
        name: 'Playwright E2E + CI/CD Automation Suite',
      })
    ).toBeVisible();
  });

  await test.step('assert card stack tags', async () => {
    const projects = home.section('projects');
    await expect(projects.getByText('TypeScript', { exact: true })).toBeVisible();
    await expect(projects.getByText('GitHub Actions', { exact: true })).toBeVisible();
    await expect(projects.getByText('axe-core', { exact: true })).toBeVisible();
    await expect(projects.getByText('CI/CD', { exact: true })).toBeVisible();
    await expect(projects.getByText('QA Documentation', { exact: true })).toBeVisible();
  });

  await test.step('assert CTA link attributes', async () => {
    const cta = home.section('projects').locator(
      'a[href="https://github.com/DmitryZorin/Personal-site_QA"]',
    );
    await expect(cta).toHaveAccessibleName('View on GitHub');
    await expect(cta).toHaveAttribute(
      'href',
      'https://github.com/DmitryZorin/Personal-site_QA',
    );
    await expect(cta).toHaveAttribute('target', '_blank');
    await expect(cta).toHaveAttribute('rel', 'noreferrer');
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
