import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { NavPage } from './fixtures/page-objects/NavPage';
import { ExpertisePage } from './fixtures/page-objects/ExpertisePage';
import { expectSectionInViewport } from './utils/helpers';

const DESKTOP_VIEWPORT = { width: 1280, height: 720 };
const MOBILE_VIEWPORT = { width: 390, height: 844 };
// 200% text zoom on a 1280px desktop viewport = 640px effective reflow width (WCAG 1.4.4 Resize text)
const ZOOM_200_VIEWPORT = { width: 640, height: 720 };

// Sections asserted by TC-035. Note: the deployed SUT renders the hero section as #top;
// no #hero id exists in the live DOM, so #top is used for the hero section.
const REFLOW_SECTIONS = ['top', 'about', 'expertise', 'career', 'contact'];

async function assertNoPageHorizontalOverflow(page: import('@playwright/test').Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflow).toBe(false);
}

async function assertSectionFitsHorizontally(page: import('@playwright/test').Page, id: string): Promise<void> {
  const fits = await page.evaluate(
    (sectionId) => {
      const el = document.getElementById(sectionId);
      return el ? el.scrollWidth <= el.clientWidth : false;
    },
    id,
  );
  expect(fits).toBe(true);
}

test('TC-034: Dynamic viewport resize resilience (desktop → mobile → desktop)', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);
  const nav = new NavPage(page);
  const expertise = new ExpertisePage(page);

  await test.step('load on desktop (1280×720)', async () => {
    await page.setViewportSize(DESKTOP_VIEWPORT);
    await home.goto();
  });

  await test.step('desktop: no overflow, inline nav visible, hamburger hidden', async () => {
    await assertNoPageHorizontalOverflow(page);
    await expect(nav.toggleMenuButton).toBeHidden();
    await expect(nav.navLink('About')).toBeVisible();
  });

  await test.step('desktop: nav anchors remain interactive', async () => {
    await nav.navLink('Expertise').click();
    await expectSectionInViewport(home.section('expertise'));
  });

  await test.step('resize mid-session to mobile (390×844)', async () => {
    await page.setViewportSize(MOBILE_VIEWPORT);
    await assertNoPageHorizontalOverflow(page);
    await expect(nav.toggleMenuButton).toBeVisible();
    await expect(nav.navLink('About')).toBeHidden();
  });

  await test.step('mobile: drawer opens/closes cleanly, no stuck overlay', async () => {
    await nav.openMobileMenu();
    expect(page.locator('header nav')).toHaveCount(2); // desktop nav + drawer nav
    await expect(nav.drawerLink('About')).toBeVisible();
    await nav.drawerLink('About').click();
    // Drawer closes after navigation — no drawer nav left in the header
    expect(page.locator('header nav')).toHaveCount(1);
    await expect(nav.drawerLink('About')).toBeHidden();
  });

  await test.step('resize back to desktop (1280×720): no stuck overlay, desktop state consistent', async () => {
    await page.setViewportSize(DESKTOP_VIEWPORT);
    await assertNoPageHorizontalOverflow(page);
    await expect(nav.toggleMenuButton).toBeHidden();
    await expect(nav.navLink('About')).toBeVisible();
    expect(page.locator('header nav')).toHaveCount(1); // no lingering drawer nav / overlay
  });

  await test.step('desktop after resize: nav anchors and tabs remain interactive', async () => {
    await nav.navLink('Career').click();
    await expectSectionInViewport(home.section('career'));
    await expertise.tab('API & Data').click();
    await expect(expertise.activeTab()).toHaveAttribute('aria-selected', 'true');
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});

test('TC-035: Text zoom 200% reflow (WCAG 1.4.4) — no overflow or clipped content', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);
  const expertise = new ExpertisePage(page);

  await test.step('load desktop (1280×720), assert baseline no overflow', async () => {
    await page.setViewportSize(DESKTOP_VIEWPORT);
    await home.goto();
    await assertNoPageHorizontalOverflow(page);
  });

  await test.step('simulate 200% text zoom: effective reflow width 640px (1280 ÷ 2)', async () => {
    await page.setViewportSize(ZOOM_200_VIEWPORT);
    await page.evaluate(() => document.fonts.ready);
  });

  await test.step('key sections have no horizontal overflow at 200% reflow', async () => {
    for (const id of REFLOW_SECTIONS) {
      await assertSectionFitsHorizontally(page, id);
    }
    await assertNoPageHorizontalOverflow(page);
  });

  await test.step('primary text and controls remain visible and unclipped', async () => {
    await expect(home.section('top')).toBeVisible(); // hero (#top; no #hero id on the deployed SUT)
    await expect(home.section('top').getByRole('heading', { name: /Dmitry Zorin/i })).toBeVisible();
    await expect(home.section('about')).toBeVisible();
    await expect(home.section('about').getByRole('heading', { name: /Lawyer's mindset/i })).toBeVisible();
    await expect(home.section('expertise')).toBeVisible();
    await expect(expertise.tablist).toBeVisible();
    await expect(home.section('career')).toBeVisible();
    await expect(home.section('career').getByRole('heading', { name: /From courtroom/i })).toBeVisible();
    await expect(home.section('contact')).toBeVisible();
    await expect(page.getByRole('link', { name: /Download CV/i })).toBeVisible();
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});

test('TC-036: Reduced motion compliance — reveals render immediately (prefers-reduced-motion: reduce)', async ({
  page,
}) => {
  const home = new HomePage(page);
  const reveal = page.locator('.reveal');

  await test.step('prefers-reduced-motion: reduce is effective (fixture test-base.ts enforces it in beforeEach)', async () => {
    // Re-apply explicitly so the compliance check is self-contained: the shared
    // fixture enforces reduced motion in beforeEach, and this re-asserts it
    // right before the assertion (immune to any page-initialisation race).
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const matches = await page.evaluate(() =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    expect(matches).toBe(true);
  });

  await test.step('navigate to homepage — reveal elements must render immediately, no motion delay', async () => {
    await home.goto();
  });

  await test.step('reveal elements render immediately: opacity 1, transform none, transition none', async () => {
    const count = await reveal.count();
    expect(count).toBeGreaterThan(0);

    await expect.poll(
      async () => {
        return page.evaluate(() => {
          const nodes = Array.from(document.querySelectorAll('.reveal'));
          if (nodes.length === 0) {
            return false;
          }
          return nodes.every((node) => {
            const cs = getComputedStyle(node);
            return cs.opacity === '1' && cs.transform === 'none' && /none/.test(cs.transition);
          });
        });
      },
      {
        message: 'Reveal/scroll-triggered elements did not reach their final non-animated state immediately under reduced motion',
        timeout: 5000,
      },
    ).toBe(true);

    await expect(reveal.first()).toBeVisible();
  });
});