import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { NavPage } from './fixtures/page-objects/NavPage';
import { expectSectionInViewport } from './utils/helpers';

const SECTIONS = [
  { label: 'About', id: 'about' },
  { label: 'Expertise', id: 'expertise' },
  { label: 'Career', id: 'career' },
  { label: 'Projects', id: 'projects' },
  { label: 'Contact', id: 'contact' },
];

test('TC-002: Desktop nav anchors scroll to sections', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  test.skip(test.info().project.name !== 'chromium-desktop', 'TC-002 is desktop-only; nav links are hidden in the mobile drawer');

  const home = new HomePage(page);
  const nav = new NavPage(page);

  await test.step('navigate to homepage', async () => {
    await home.goto();
  });

  for (const { label, id } of SECTIONS) {
    await test.step(`click ${label} nav link`, async () => {
      await nav.navLink(label).click();
    });
    await test.step(`assert #${id} section in viewport`, async () => {
      await expectSectionInViewport(home.section(id));
    });
  }

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});

test('TC-003: Mobile hamburger drawer opens/closes', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  test.skip(test.info().project.name === 'chromium-desktop', 'TC-003 is mobile-only; hamburger is hidden on desktop');

  const home = new HomePage(page);
  const nav = new NavPage(page);

  await test.step('navigate to homepage on mobile', async () => {
    await home.goto();
  });

  await test.step('assert hamburger visible and desktop nav hidden', async () => {
    await expect(nav.toggleMenuButton).toBeVisible();
    await expect(nav.navLink('About')).toBeHidden();
  });

  await test.step('open hamburger drawer', async () => {
    await nav.openMobileMenu();
  });

  await test.step('assert drawer renders and link visible', async () => {
    await expect(page.locator('header nav')).toHaveCount(2);
    await expect(nav.drawerLink('About')).toBeVisible();
  });

  await test.step('click drawer link closes drawer and scrolls to section', async () => {
    await nav.drawerLink('About').click();
    await expect(page.locator('header nav')).toHaveCount(1);
    await expectSectionInViewport(home.section('about'));
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
