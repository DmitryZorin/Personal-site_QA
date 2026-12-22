# Test Cases: Portfolio Website E2E Automation

**Project:** Dmitry Zorin — QA Engineer Portfolio  
**Repository:** https://github.com/DmitryZorin/Personal-site_QA  
**Test Framework:** Playwright (TypeScript)  
**Version:** 1.3  
**Date:** 2026-12-21  
**Author:** Dmitry Zorin  

---

## Test Case Traceability Matrix

| Test Case ID | Title | Priority | Spec File | Status |
|--------------|-------|----------|-----------|--------|
| TC-001 | Homepage loads without errors | P0 | `homepage.spec.ts` | Done |
| TC-002 | Desktop nav anchors scroll to sections | P1 | `navigation.spec.ts` | Done |
| TC-003 | Mobile hamburger drawer opens/closes | P1 | `navigation.spec.ts` | Done |
| TC-004 | Expertise tabs switch with ARIA state | P1 | `expertise-tabs.spec.ts` | Done |
| TC-005 | CV download returns valid PDF | P0 | `cv-download.spec.ts` | Done |
| TC-006 | External links have correct attributes | P0 | `external-links.spec.ts` | Done |
| TC-007 | Responsive layout at 3 viewports | P1 | `responsive-layout.spec.ts` | Done |
| TC-008 | Accessibility baseline (critical/serious) | P2 | `accessibility.spec.ts` | Done |
| TC-009 | Portfolio project cards render with links | P2 | `portfolio-card.spec.ts` | Done |
| TC-010 | Hero Stats cards equal rendered height on mobile | P1 | `stats-heights.spec.ts` | Done |
| TC-011 | Skip-link functional smoke check | P2 | `homepage.spec.ts` | Done |
| TC-012 | Open Graph metadata (`og:url`, `og:image`) | P2 | `homepage.spec.ts` | Done |
| TC-013 | Downloaded CV PDF integrity and currency | P0 | `cv-download.spec.ts` | Done |

---

## TC-001: Homepage Loads Without Errors

**Priority:** P0  
**Component:** Homepage  

**Steps:**
1. Navigate to `/`
2. Wait for `networkidle`
3. Inspect console/network
4. Check 5 main sections render

**Expected:**
- 200 OK, zero console errors, zero failed requests
- Sections visible: #about, #expertise, #career, #projects, #contact
- Uses `expectNoConsoleErrors()`, `expectNoNetworkErrors()` fixtures

---

## TC-002: Desktop Nav Anchors

**Priority:** P1  
**Component:** Nav (desktop ?1024px)

**Steps:**
1. Click each nav link (About, Expertise, Career, Projects, Contact)
2. Assert target section in viewport

**Expected:**
- Smooth scroll to section ID
- Section visible via `toBeInViewport()`
- Uses `NavPage.clickNavLink(label)` POM

---

## TC-003: Mobile Hamburger Drawer

**Priority:** P1  
**Component:** Nav (mobile ?768px)

**Steps:**
1. Assert hamburger visible, desktop nav hidden
2. Click hamburger ? drawer opens
3. Click nav link ? drawer closes, page scrolls

**Expected:**
- Drawer opens/closes cleanly
- Links navigate and close drawer
- Uses `NavPage.openMobileMenu()`, `isMobileMenuOpen()` POMs

---

## TC-004: Expertise Tabs ARIA State

**Priority:** P1  
**Component:** Expertise tabs

**Steps:**
1. Scroll to #expertise
2. Assert 4 tabs with `role="tab"`, `aria-selected`
3. Click each tab ? assert ARIA state updates, panel content correct

**Expected:**
- Clicked tab: `aria-selected="true"`
- Other tabs: `aria-selected="false"`
- Panel content matches `src/data/expertise.ts`
- Uses `ExpertisePage.clickTab()`, `getActiveTab()`, `getActivePanel()` POMs

---

## TC-005: CV Download Returns Valid PDF

**Priority:** P0  
**Component:** CV button/link

**Steps:**
1. Locate CV button in Nav
2. Assert `href` ends with `.pdf`, `download` attr present
3. Click ? intercept response
4. Assert 200 OK, `content-type: application/pdf`, `content-disposition: inline`

**Expected:**
- CV link: `/CV_Dmitry_Zorin_QA_Engineer.pdf`
- Response headers: `content-type` contains `application/pdf`; `content-disposition` contains `inline` (live site behavior)  
- Download completes: `download.failure() === null` and `download.path()` is non-null  
- Uses `page.waitForEvent('download')` and `page.waitForResponse()`  

---

## TC-006: External Links Attributes

**Priority:** P0  
**Component:** GitHub/LinkedIn links

**Steps:**
1. Locate GitHub/LinkedIn icons (Nav + Footer)
2. Assert `href`, `target="_blank"`, `rel="noreferrer"`, `aria-label`
3. **No live external requests** (attribute validation only)

**Expected:**
- GitHub: `https://github.com/DmitryZorin`
- LinkedIn: `https://www.linkedin.com/in/dmitry-zorin`
- Both have `target="_blank"`, `rel="noreferrer"`
- Uses `NavPage.getGitHubLink()`, `FooterPage.getSocialLinks()` POMs

---

## TC-007: Responsive Layout

**Priority:** P1  
**Component:** Entire site

**Steps:**
1. Desktop (1280�720): inline nav, inline tabs, 2-col projects
2. Mobile (Pixel 5, iPhone 12): hamburger nav, 2�2 tabs grid, 1-col projects
3. Assert no horizontal overflow

**Expected:**
- Layouts correct per viewport
- No `overflow-x: scroll`
- Playwright projects handle viewport switching

---

## TC-008: Accessibility Baseline

**Priority:** P2  
**Component:** Homepage

**Steps:**
1. Navigate to `/` and run axe baseline on full page
2. Desktop viewport: scan `header nav` region
3. Switch an Expertise tab, then scan `#expertise` region
4. Mobile viewport: open hamburger drawer, scan drawer/nav region
5. Scroll to Projects section, scan `#projects` region
6. Scroll to Footer, scan `footer` region

**Expected:**
- Zero WCAG critical/serious violations on homepage baseline AND each interactive/section state
- Moderate/minor logged as warnings (non-blocking)
- Uses `axe` fixture from `test-base.ts`

---

## TC-009: Portfolio Project Cards Render with Links

**Priority:** P2  
**Component:** Projects section (both project cards)

**Steps:**
1. Scroll to #projects
2. Assert both project cards render:
   - Card 1 title: "Playwright E2E + CI/CD Automation Suite", CTA `href` = `https://github.com/DmitryZorin/Personal-site_QA`
   - Card 2 title: "API + Database Integrity Testing", CTA `href` = `https://github.com/DmitryZorin/Personal-site_api-db-integrity`
3. Assert each CTA link has `target="_blank"` and `rel="noreferrer"`
4. Assert "Insight Widget — E2E Sample" is NOT present in the Projects section

**Expected:**
- Both cards visible with correct titles and stack tags
- Each CTA opens in a new tab with `rel="noreferrer"`
- "Insight Widget — E2E Sample" card is absent (removed per PS-15)
- Uses accessible queries: `getByRole`, `getByText`

---

## TC-010: Hero Stats Cards Equal Rendered Height on Mobile

**Priority:** P1  
**Jira:** PS-6 (verifies PS-5 M5 fix from Personal-site PR #1)  
**Component:** Hero section — Stats cards  
**Spec File:** `stats-heights.spec.ts`

**Steps:**
1. Navigate to `/` on a mobile viewport (Playwright mobile projects: Pixel 5 393×851, iPhone 12 390×844).
2. Locate the four Stats cards in the hero section by `data-testid="hero-stat-card"`.
3. Assert all 4 cards render and are visible.
4. Read each card's `boundingBox()` height after fonts/layout settle (`document.fonts.ready`).
5. Assert max height − min height ≤ 2px (subpixel tolerance only).

**Expected:**
- 4 Stats cards visible: "5+ Years in Software QA", "2 Software QA roles", "ISTQB® Certification", "20+ Years professional experience".
- All cards have equal rendered heights on mobile (M5 fix regression check).
- Uses `expectNoConsoleErrors()`, `expectNoNetworkErrors()` fixtures.
- Height assertion is skipped on desktop viewports (mobile-only check).

---
---

## TC-011: Skip-link Functional Smoke Check

**Priority:** P2  
**Component:** Homepage — skip-link  

**Steps:**  
1. Navigate to `/`  
2. Locate skip-link by accessible role/name (e.g. "Skip to content")  
3. Assert skip-link is attached, focusable, and visible  

**Expected:**  
- Skip-link present in DOM with `role="link"`  
- Skip-link can receive keyboard focus (`toBeFocused()`)  
- Skip-link is visible after focus (`toBeVisible()`)  

---

## TC-012: Open Graph Metadata Smoke Check

**Priority:** P2  
**Component:** Homepage — `<head>` metadata  

**Steps:**  
1. Navigate to `/`  
2. Locate `meta[property="og:url"]` and `meta[property="og:image"]`  

**Expected:**  
- `og:url` content matches the deployed BASE_URL  
- `og:image` content is non-empty  

---

## TC-013: Downloaded CV PDF Integrity and Currency

**Priority:** P0  
**Component:** CV download (Nav + Footer)  
**Jira:** PS-23  

**Steps:**

1. Navigate to homepage
2. Assert CV link present in Nav (`role="link"`, name `CV`) with `href="/CV_Dmitry_Zorin_QA_Engineer.pdf"` and `download` attribute
3. Assert CV link present in Footer (`role="link"`, name matching `/Download CV/`) with same `href` and `download` attribute
4. Click Nav CV button; intercept download event via `page.waitForEvent('download')`
5. Assert `download.failure()` is null and `download.path()` is non-null
6. Read downloaded file with Node built-in `fs`; assert non-empty byte size
7. Assert file starts with `%PDF-` header
8. Assert content contains currency markers: `Dmitry Zorin`, `dmitry-zorin-qa.vercel.app`
9. Assert page count (`/Count N`) > 0 (guard against empty/stale PDF)

**Expected:**
- CV link visible in both Nav and Footer with correct `href` and `download` attribute
- Download completes without failure
- Downloaded file is non-empty, valid PDF, contains current CV metadata
- Uses Node built-in `fs` only — no PDF parser dependencies added to `package.json`
- Runs across all 3 viewports (desktop, mobile-chrome, mobile-safari)

**Version History:**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.3 | 2026-12-22 | Dmitry Zorin | Added TC-013 (PS-23) — downloaded CV PDF integrity and currency check using Node built-ins only |

---

## Maintenance

**When to Update:**
- New section ? add TC
- Locator change ? update POM
- External URL change ? update spec URL constants + TEST_CASES.md (standalone repo, no website `src/`)
- Breakpoint change ? update TC-007

**Version History:**

| Version | Date | Author | Changes |
|---------|------|--------|---------|--------|
| 1.0 | 2026-12-16 | Dmitry Zorin | Initial test cases (TC-001 to TC-009) |
| 1.1 | 2026-12-17 | Dmitry Zorin | Added TC-010 (stats-heights.spec.ts) verifying equal Stats card heights on mobile (Jira PS-6 / PS-5 M5 fix verification) |
| 1.2 | 2026-12-21 | Dmitry Zorin | PS-18: Added TC-011 (skip-link smoke check) and TC-012 (OG metadata smoke check); expanded TC-008 to multi-state axe scans; updated TC-005 expected headers/download completion |
| 1.3 | 2026-12-21 | Dmitry Zorin | PS-19 Phase B: Replaced fragile `div.clip-tag` locator in TC-010 with stable `data-testid="hero-stat-card"` via `HomePage.statsCards()` POM update; no spec logic changes |
