import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { FooterPage } from './fixtures/page-objects/FooterPage';

const FOOTER_LINKS = [
  { label: 'About', id: 'about' },
  { label: 'Expertise', id: 'expertise' },
  { label: 'Career', id: 'career' },
  { label: 'Projects', id: 'projects' },
];

test('TC-014: Footer quick links scroll to sections', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  test.skip(
    test.info().project.name !== 'chromium-desktop',
    'TC-014 is desktop-only; footer quick-link scroll verified on desktop viewport',
  );

  const home = new HomePage(page);
  const footer = new FooterPage(page);

  await test.step('navigate to homepage (desktop)', async () => {
    await home.goto();
  });

  for (const { label, id } of FOOTER_LINKS) {
    await test.step(`click footer ${label} link scrolls to #${id}`, async () => {
      await footer.quickLink(label).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(home.section(id)).toBeVisible();
    });
  }

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
