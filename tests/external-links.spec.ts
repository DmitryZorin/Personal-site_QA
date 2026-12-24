import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { NavPage } from './fixtures/page-objects/NavPage';
import { FooterPage } from './fixtures/page-objects/FooterPage';

// External link URLs asserted against the deployed site (no local src/ in standalone repo)
const GITHUB_URL = 'https://github.com/DmitryZorin';
const LINKEDIN_URL = 'https://www.linkedin.com/in/dmitry-zorin';

test('TC-006: External links have correct attributes @prod-stable', async ({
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

  await test.step('assert Nav GitHub link', async () => {
    await expect(nav.githubLink).toHaveAttribute('href', GITHUB_URL);
    await expect(nav.githubLink).toHaveAttribute('target', '_blank');
    await expect(nav.githubLink).toHaveAttribute('rel', 'noreferrer');
    await expect(nav.githubLink).toHaveAttribute('aria-label', 'GitHub profile');
  });

  await test.step('assert Nav LinkedIn link', async () => {
    await expect(nav.linkedinLink).toHaveAttribute('href', LINKEDIN_URL);
    await expect(nav.linkedinLink).toHaveAttribute('target', '_blank');
    await expect(nav.linkedinLink).toHaveAttribute('rel', 'noreferrer');
    await expect(nav.linkedinLink).toHaveAttribute(
      'aria-label',
      'LinkedIn profile',
    );
  });

  await test.step('assert Footer GitHub link', async () => {
    await expect(footer.githubLink()).toHaveAttribute('href', GITHUB_URL);
    await expect(footer.githubLink()).toHaveAttribute('target', '_blank');
    await expect(footer.githubLink()).toHaveAttribute('rel', 'noreferrer');
  });

  await test.step('assert Footer LinkedIn link', async () => {
    await expect(footer.linkedinLink()).toHaveAttribute('href', LINKEDIN_URL);
    await expect(footer.linkedinLink()).toHaveAttribute('target', '_blank');
    await expect(footer.linkedinLink()).toHaveAttribute('rel', 'noreferrer');
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
