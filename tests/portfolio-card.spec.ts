import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';

test('TC-009: Portfolio project cards render with links', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);

  await test.step('navigate to homepage and scroll to Projects', async () => {
    await home.goto();
    await home.section('projects').scrollIntoViewIfNeeded();
  });

  await test.step('assert both project cards render', async () => {
    const projects = home.section('projects');

    // Card 1: Playwright E2E + CI/CD Automation Suite
    await expect(
      projects.getByRole('heading', {
        name: 'Playwright E2E + CI/CD Automation Suite',
      })
    ).toBeVisible();
    await expect(
      projects.getByText('E2E Automation · GitHub Actions', { exact: true })
    ).toBeVisible();

    // Card 2: API + Database Integrity Testing
    await expect(
      projects.getByRole('heading', {
        name: 'API + Database Integrity Testing',
      })
    ).toBeVisible();
    await expect(
      projects.getByText('API · Database Integrity', { exact: true })
    ).toBeVisible();
  });

  await test.step('assert Insight Widget card is absent (removed per PS-15)', async () => {
    const insightWidget = page.getByRole('heading', {
      name: 'Insight Widget — E2E Sample',
    });
    await expect(insightWidget).not.toBeVisible();
  });

  await test.step('assert Playwright E2E card CTA link attributes', async () => {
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

  await test.step('assert API + Database Integrity card CTA link attributes', async () => {
    const cta = home.section('projects').locator(
      'a[href="https://github.com/DmitryZorin/Personal-site_api-db-integrity"]',
    );
    await expect(cta).toHaveAccessibleName('View on GitHub');
    await expect(cta).toHaveAttribute(
      'href',
      'https://github.com/DmitryZorin/Personal-site_api-db-integrity',
    );
    await expect(cta).toHaveAttribute('target', '_blank');
    await expect(cta).toHaveAttribute('rel', 'noreferrer');
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
