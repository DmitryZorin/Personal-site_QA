import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';
import { NavPage } from './fixtures/page-objects/NavPage';
import { ExpertisePage } from './fixtures/page-objects/ExpertisePage';
import { FooterPage } from './fixtures/page-objects/FooterPage';

// Audited set of external `target="_blank"` links on the deployed SUT.
// TC-006/TC-009 assert exact `rel="noreferrer"` on Nav + Footer socials and the
// two portfolio-card CTAs. TC-039 re-audits the complete set for the tabnabbing
// property (rel must *include* noopener and/or noreferrer) and locks the link
// count so any new un-audited external link fails the test instead of shipping
// silently.
const EXTERNAL_LINKS = [
  { zone: 'Nav', name: 'GitHub profile', href: 'https://github.com/DmitryZorin' },
  { zone: 'Nav', name: 'LinkedIn profile', href: 'https://www.linkedin.com/in/dmitry-zorin' },
  { zone: 'Footer', name: 'GitHub', href: 'https://github.com/DmitryZorin' },
  { zone: 'Footer', name: 'LinkedIn', href: 'https://www.linkedin.com/in/dmitry-zorin' },
  {
    zone: 'Portfolio card 1',
    name: 'View on GitHub',
    href: 'https://github.com/DmitryZorin/Personal-site_QA',
  },
  {
    zone: 'Portfolio card 2',
    name: 'View on GitHub',
    href: 'https://github.com/DmitryZorin/Personal-site_api-db-integrity',
  },
] as const;

const TAB_LABELS = [
  'Strategy & Design',
  'E2E & Regression',
  'API & Data',
  'Automation',
] as const;

test('TC-037: Career / Experience timeline content & structure', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);

  await test.step('navigate to homepage and scroll to #career', async () => {
    await home.goto();
    await page.waitForLoadState('load');
    await home.section('career').scrollIntoViewIfNeeded();
  });

  await test.step('assert career section heading renders', async () => {
    const career = home.section('career');
    await expect(career).toBeVisible();
    await expect(career.getByText('03 // CAREER')).toBeVisible();
    await expect(career.getByText(/From courtroom to clean builds./)).toBeVisible();
  });

  await test.step('assert four timeline entries render in reverse-chronological order', async () => {
    const career = home.section('career');
    const entries = career.locator('div.relative.pl-16');
    await expect(entries).toHaveCount(4);

    // Entry 1 (newest): 2022 — 2026 | Software QA Engineer | Qualitest — Petah Tikva, Israel
    // DOM uses an em dash (U+2014) in date ranges; match any dash variant to stay robust.
    await test.step('assert entry 1: Qualitest (2022 — 2026)', async () => {
      const entry = entries.nth(0);
      await expect(
        entry.locator('span').filter({ hasText: /\b2022\s*[\u2014\u2013-]\s*2026/ }),
      ).toBeVisible();
      await expect(entry).toContainText('Software QA Engineer');
      await expect(entry).toContainText('Qualitest');
      await expect(entry).toContainText('Petah Tikva, Israel');
      await expect(entry).toContainText('Microsoft Power BI');
    });

    // Entry 2: 2021 — 2022 | Software QA Engineer | Elpisor Ltd — Rehovot, Israel
    await test.step('assert entry 2: Elpisor Ltd (2021 — 2022)', async () => {
      const entry = entries.nth(1);
      await expect(
        entry.locator('span').filter({ hasText: /\b2021\s*[\u2014\u2013-]\s*2022/ }),
      ).toBeVisible();
      await expect(entry).toContainText('Software QA Engineer');
      await expect(entry).toContainText('Elpisor Ltd');
      await expect(entry).toContainText('Rehovot, Israel');
    });

    // Entry 3: 2016 — 2021 | Roles Outside of Software / IT | Israel
    await test.step('assert entry 3: Roles Outside of Software / IT (2016 — 2021)', async () => {
      const entry = entries.nth(2);
      await expect(
        entry.locator('span').filter({ hasText: /\b2016\s*[\u2014\u2013-]\s*2021/ }),
      ).toBeVisible();
      await expect(entry).toContainText('Roles Outside of Software / IT');
      await expect(entry).toContainText('Israel');
    });

    // Entry 4 (oldest): 2006 — 2016 | Lawyer | Novosibirsk, Russia
    await test.step('assert entry 4: Lawyer (2006 — 2016)', async () => {
      const entry = entries.nth(3);
      await expect(
        entry.locator('span').filter({ hasText: /\b2006\s*[\u2014\u2013-]\s*2016/ }),
      ).toBeVisible();
      await expect(entry).toContainText('Lawyer');
      await expect(entry).toContainText('Novosibirsk, Russia');
    });
  });

  await test.step('assert entries are ordered newest → oldest', async () => {
    const career = home.section('career');
    const dateRange = /\b\d{4}\s*[\u2014\u2013-]\s*\d{4}/;
    const dates = career.locator('span').filter({ hasText: dateRange });
    await expect(dates).toHaveCount(4);
    await expect(dates.nth(0)).toHaveText(/\b2022\s*[\u2014\u2013-]\s*2026/);
    await expect(dates.nth(1)).toHaveText(/\b2021\s*[\u2014\u2013-]\s*2022/);
    await expect(dates.nth(2)).toHaveText(/\b2016\s*[\u2014\u2013-]\s*2021/);
    await expect(dates.nth(3)).toHaveText(/\b2006\s*[\u2014\u2013-]\s*2016/);
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});

test('TC-038: Rapid double-clicks & UI state race conditions', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);
  const nav = new NavPage(page);
  const expertisePage = new ExpertisePage(page);

  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await test.step('navigate to homepage', async () => {
    await home.goto();
    await page.waitForLoadState('load');
  });

  await test.step('rapid repeated clicks on Expertise tabs leave exactly one aria-selected=true', async () => {
    await home.section('expertise').scrollIntoViewIfNeeded();
    await expect(expertisePage.tabs()).toHaveCount(4);

    // Fire rapid click sequences back and forth across all tabs.
    for (let i = 0; i < 4; i++) {
      for (const label of TAB_LABELS) {
        await expertisePage.tab(label).click();
      }
    }

    // Final state must be stable: last-clicked tab active, no duplicate selection.
    const lastTab = TAB_LABELS[TAB_LABELS.length - 1]; // 'Automation'
    await expect(expertisePage.tab(lastTab)).toHaveAttribute('aria-selected', 'true');
    for (const label of TAB_LABELS) {
      if (label !== lastTab) {
        await expect(expertisePage.tab(label)).toHaveAttribute('aria-selected', 'false');
      }
    }
    await expect(expertisePage.panelHeading()).toHaveText(
      'Automation where it pays for itself',
    );
    await expect(pageErrors).toEqual([]);
  });

  await test.step('rapid open/close of mobile drawer toggle leaves no stuck state or overlay', async () => {
    // The hamburger toggle only exists on mobile viewports; the tab/CV race
    // checks above still run on desktop in this test.
    if (test.info().project.name === 'chromium-desktop') {
      return;
    }

    await expect(nav.toggleMenuButton).toBeVisible();

    for (let i = 0; i < 5; i++) {
      await nav.openMobileMenu();
      await expect(nav.drawerLink('About')).toBeVisible();
      // Close via a drawer link (established close path in TC-003).
      await nav.drawerLink('About').click();
      await expect(nav.drawerLink('About')).toBeHidden();
    }

    // Final state after the rapid sequence: drawer closed and toggle not stuck
    // in an expanded state (aria-expanded is asserted when the SUT sets it).
    await expect(nav.drawerLink('About')).toBeHidden();
    await expect(nav.toggleMenuButton).not.toHaveAttribute('aria-expanded', 'true');
    // No stuck overlay blocking the page.
    await expect(page.locator('[role="dialog"]')).toHaveCount(0);
    await expect(pageErrors).toEqual([]);
  });

  await test.step('rapid repeated clicks on CV download action leave shell responsive', async () => {
    const downloads: unknown[] = [];
    page.on('download', () => {
      downloads.push(null);
    });

    await expect(nav.cvButton).toBeVisible();
    for (let i = 0; i < 5; i++) {
      await nav.cvButton.click();
    }

    // Downloads may be initiated by the browser; assert a sane bound (no download spiral)
    // and that the page stays interactive afterward.
    await expect(async () => {
      expect(downloads.length).toBeGreaterThanOrEqual(1);
      expect(downloads.length).toBeLessThanOrEqual(5);
    }).toPass({ timeout: 5000 });

    // Page must still respond to interaction after the rapid download clicks.
    await expertisePage.tab('Strategy & Design').click();
    await expect(expertisePage.tab('Strategy & Design')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(expertisePage.panelHeading()).toHaveText(
      'Test strategy, built from scratch',
    );

    await expect(pageErrors).toEqual([]);
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});

test('TC-039: External links tabnabbing protection', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);
  const nav = new NavPage(page);
  const footer = new FooterPage(page);

  const pageOrigin = new URL(page.url()).origin;
  const noTabnabbing = /(?:^|\s)(noopener|noreferrer)(?:\s|$)/;

  await test.step('navigate to homepage', async () => {
    await home.goto();
  });

  await test.step('assert every external target="_blank" link carries tabnabbing protection', async () => {
    const blankLinks = page.locator('a[target="_blank"]');
    // Exact audited set: 2 Nav + 2 Footer + 2 portfolio-card CTAs.
    // Any new external target="_blank" link added without review fails this count.
    await expect(blankLinks).toHaveCount(EXTERNAL_LINKS.length);

    const count = await blankLinks.count();
    for (let i = 0; i < count; i++) {
      const link = blankLinks.nth(i);
      const href = await link.getAttribute('href');
      expect(href).toBeTruthy();
      const url = new URL(href!);

      // External: different origin from the SUT.
      expect(url.origin).not.toBe(pageOrigin);
      expect(url.protocol).toMatch(/^https:/);

      // target="_blank" is already true by locator; re-assert explicitly.
      await expect(link).toHaveAttribute('target', '_blank');

      // Tabnabbing protection: rel must include noopener and/or noreferrer.
      const rel = await link.getAttribute('rel');
      expect(rel).toBeTruthy();
      expect(rel).toMatch(noTabnabbing);

      // No live external requests — attribute validation only (TC-006/TC-009 rule).
    }
  });

  await test.step('explicit per-zone assertions (Nav / Footer / portfolio cards)', async () => {
    // Nav — covered by TC-006 here re-asserted with the tabnabbing rel rule.
    await expect(nav.githubLink).toHaveAttribute('href', 'https://github.com/DmitryZorin');
    await expect(nav.githubLink).toHaveAttribute('target', '_blank');
    await expect(nav.githubLink).toHaveAttribute('rel', noTabnabbing);
    await expect(nav.linkedinLink).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/dmitry-zorin',
    );
    await expect(nav.linkedinLink).toHaveAttribute('target', '_blank');
    await expect(nav.linkedinLink).toHaveAttribute('rel', noTabnabbing);

    // Footer — covered by TC-006 here re-asserted with the tabnabbing rel rule.
    await expect(footer.githubLink()).toHaveAttribute('href', 'https://github.com/DmitryZorin');
    await expect(footer.githubLink()).toHaveAttribute('target', '_blank');
    await expect(footer.githubLink()).toHaveAttribute('rel', noTabnabbing);
    await expect(footer.linkedinLink()).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/dmitry-zorin',
    );
    await expect(footer.linkedinLink()).toHaveAttribute('target', '_blank');
    await expect(footer.linkedinLink()).toHaveAttribute('rel', noTabnabbing);

    // Portfolio cards — covered by TC-009 here re-asserted with the tabnabbing rel rule.
    // These close the gaps TC-006/TC-009 leave: exact rel="noreferrer" assertions do not
    // by themselves enumerate every external target="_blank" link on the page.
    for (const { name, href } of EXTERNAL_LINKS.filter((l) => l.zone.startsWith('Portfolio'))) {
      const cta = home.section('projects').locator(`a[href="${href}"]`);
      await expect(cta).toHaveAccessibleName(name);
      await expect(cta).toHaveAttribute('href', href);
      await expect(cta).toHaveAttribute('target', '_blank');
      await expect(cta).toHaveAttribute('rel', noTabnabbing);
    }
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});