# Test Cases: Portfolio Website E2E Automation

**Project:** Dmitry Zorin ג€” QA Engineer Portfolio  
**Repository:** https://github.com/DmitryZorin/Personal-site_QA  
**Test Framework:** Playwright (TypeScript)  
**Version:** 1.8  
**Date:** 2026-12-23  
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
| TC-014 | Footer quick links scroll to sections | P2 | `footer-nav.spec.ts` | Done |
| TC-015 | Full keyboard navigation (Tab / focus management) | P1 | `keyboard-nav.spec.ts` | Done |
| TC-016 | Expertise tabs WAI-ARIA keyboard navigation (Arrow keys, Home, End) | P1 | `expertise-tabs.spec.ts` | Done |
| TC-017 | Contact block renders (CV button + contact details) | P2 | `contact.spec.ts` | Done |
| TC-020 | Invalid route returns graceful 404, shell recovers | P1 | `negative.spec.ts` | Done |
| TC-027 | Scroll extremes + deep-link jump | P2 | `scroll.spec.ts` | Done |
| TC-030 | SEO/metadata completeness (title, description, lang, charset, viewport) | P2 | `seo.spec.ts` | Done |
| TC-031 | CV download abort then recovery | P1 | `negative-resilience.spec.ts` | Done |
| TC-032 | Broken static asset does not break page shell | P1 | `negative-resilience.spec.ts` | Done |
| TC-033 | Invalid query parameters and nonexistent anchor hash | P1 | `negative-resilience.spec.ts` | Done |
| TC-034 | Dynamic viewport resize resilience (desktop ג†’ mobile ג†’ desktop) | P1 | `adaptive-layout.spec.ts` | Done |
| TC-035 | Text zoom 200% reflow (WCAG 1.4.4) | P1 | `adaptive-layout.spec.ts` | Done |
| TC-036 | Reduced motion compliance (`prefers-reduced-motion: reduce`) | P1 | `adaptive-layout.spec.ts` | Done |
| TC-037 | Career / Experience timeline content & structure | P1 | `content-interaction.spec.ts` | Done |
| TC-038 | Rapid double-clicks & UI state race conditions | P1 | `content-interaction.spec.ts` | Done |
| TC-039 | External links tabnabbing protection | P0 | `content-interaction.spec.ts` | Done |
| TC-040 | Live HTTP transport and response headers | P1 | `security-hardening.spec.ts` | Done |
| TC-041 | No mixed content ג€” https URI schemes only | P0 | `security-hardening.spec.ts` | Done |
| TC-042 | XSS canary ג€” reflected input never executable | P1 | `security-hardening.spec.ts` | Done |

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
1. Desktop (1280ן¿½720): inline nav, inline tabs, 2-col projects
2. Mobile (Pixel 5, iPhone 12): hamburger nav, 2ן¿½2 tabs grid, 1-col projects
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
4. Assert "Insight Widget ג€” E2E Sample" is NOT present in the Projects section

**Expected:**
- Both cards visible with correct titles and stack tags
- Each CTA opens in a new tab with `rel="noreferrer"`
- "Insight Widget ג€” E2E Sample" card is absent (removed per PS-15)
- Uses accessible queries: `getByRole`, `getByText`

---

## TC-010: Hero Stats Cards Equal Rendered Height on Mobile

**Priority:** P1  
**Jira:** PS-6 (verifies PS-5 M5 fix from Personal-site PR #1)  
**Component:** Hero section ג€” Stats cards  
**Spec File:** `stats-heights.spec.ts`

**Steps:**
1. Navigate to `/` on a mobile viewport (Playwright mobile projects: Pixel 5 393ֳ—851, iPhone 12 390ֳ—844).
2. Locate the four Stats cards in the hero section by `data-testid="hero-stat-card"`.
3. Assert all 4 cards render and are visible.
4. Read each card's `boundingBox()` height after fonts/layout settle (`document.fonts.ready`).
5. Assert max height גˆ’ min height ג‰₪ 2px (subpixel tolerance only).

**Expected:**
- 4 Stats cards visible: "5+ Years in Software QA", "2 Software QA roles", "ISTQBֲ® Certification", "20+ Years professional experience".
- All cards have equal rendered heights on mobile (M5 fix regression check).
- Uses `expectNoConsoleErrors()`, `expectNoNetworkErrors()` fixtures.
- Height assertion is skipped on desktop viewports (mobile-only check).

---
---

## TC-011: Skip-link Functional Smoke Check

**Priority:** P2  
**Component:** Homepage ג€” skip-link  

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
**Component:** Homepage ג€” `<head>` metadata  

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
- Uses Node built-in `fs` only ג€” no PDF parser dependencies added to `package.json`
- Runs across all 3 viewports (desktop, mobile-chrome, mobile-safari)

---

## TC-014: Footer quick links scroll to sections

**Priority:** P2  **Component:** Footer ג€” QUICK LINKS  **Spec File:** `footer-nav.spec.ts`  **Jira:** PS-27

**Steps:**
1. Navigate to `/` on desktop (1280ֳ—720)
2. Click each Footer QUICK LINK: About, Expertise, Career, Projects
3. Assert target section scrolls into viewport

**Expected:**
- URL hash updates to `#<section-id>` after each click
- Matching `#about`, `#expertise`, `#career`, `#projects` section visible in viewport
- Uses `FooterPage.quickLink(label)` POM and `expectSectionInViewport()` helper
- Zero console errors, zero failed same-origin requests

**Why it adds value:** TC-002 covers header nav anchors; TC-003 covers mobile drawer. Footer QUICK LINKS are a secondary navigation path not previously tested.

---

## TC-015: Full keyboard navigation (Tab / focus management)

**Priority:** P1  **Component:** Homepage ג€” keyboard accessibility  **Spec File:** `keyboard-nav.spec.ts`  **Jira:** PS-24, PS-32

**Steps:**
1. Navigate to `/`
2. Assert initial page load does not auto-focus `#expertise` or scroll away from top (scrollY = 0, activeElement = body, first tab has `aria-selected="true"` and `tabIndex="0"` but is not focused)
3. Press `Tab` from `<body>` ג€” assert skip-link receives focus
4. Press `Tab` again ג€” assert focus moves to a visible, enabled interactive element (`<a>` or `<button>`)
5. Scroll to Expertise tablist, focus active tab ג€” assert roving `tabIndex`: active tab has `tabIndex="0"`, inactive tabs have `tabIndex="-1"`; Tab enters tablist once on active tab and moves out on next `Tab` press
6. Focus CV button directly ג€” assert it receives focus

**Expected:**
- Skip-link (`Skip to content`) is keyboard-reachable and focusable
- Tab moves focus through interactive elements in logical DOM order
- Expertise tablist uses roving `tabIndex`: `Tab` enters once on active tab, exits on next `Tab`
- Initial page load: no auto-focus on `#expertise`, no scroll away from top
- CV button is keyboard-focusable
- Zero console errors, zero uncaught page exceptions, zero failed same-origin requests

**Why it adds value:** TC-011 covers skip-link focus only. No full keyboard journey, focus-order, or interactive-element focusability test exists. PS-32 adds roving `tabIndex` verification for the Expertise tablist.

---

## TC-016: Expertise tabs WAI-ARIA keyboard navigation (Arrow keys, Home, End)

**Priority:** P1  **Component:** Expertise tabs  **Spec File:** `expertise-tabs.spec.ts`  **Jira:** PS-25, PS-32

**Steps:**
1. Navigate to `/` and scroll to `#expertise`
2. Assert 4 tabs render with `role="tab"`
3. Assert initial ARIA state: active tab (Strategy & Design) has `aria-selected="true"`, `tabIndex="0"`, is not focused (body is focused)
4. Focus first tab ג€” assert full sync (focus, `aria-selected`, `tabIndex`, `aria-controls`/`aria-labelledby`, panel content)
5. Press `ArrowRight` ג€” assert focus/selection moves to next tab (Strategy & Design ג†’ E2E & Regression), full sync verified
6. Press `ArrowRight` ג€” assert focus/selection moves to next tab (E2E & Regression ג†’ API & Data), full sync verified
7. Press `ArrowRight` ג€” assert focus/selection moves to next tab (API & Data ג†’ Automation), full sync verified
8. Press `ArrowRight` ג€” assert wraps from last tab (Automation) to first (Strategy & Design), full sync verified
9. Press `ArrowLeft` ג€” assert focus/selection moves to previous tab (Strategy & Design ג†’ Automation), full sync verified
10. Press `ArrowLeft` ג€” assert focus/selection moves to previous tab (Automation ג†’ API & Data), full sync verified
11. Press `ArrowLeft` ג€” assert focus/selection moves to previous tab (API & Data ג†’ E2E & Regression), full sync verified
12. Press `Home` ג€” assert jumps to first tab (Strategy & Design), full sync verified
13. Press `End` ג€” assert jumps to last tab (Automation), full sync verified
14. Press `Enter` on focused tab ג€” assert activates tab, full sync verified
15. Press `Space` on focused tab ג€” assert activates tab, full sync verified

**Expected:**
- Each tab is keyboard-focusable via arrow keys
- `ArrowRight`/`ArrowLeft` move focus and selection with wrapping
- `Home`/`End` jump to first/last tab respectively
- Synchronization across `document.activeElement`, `aria-selected`, `tabIndex` (0 vs -1), `aria-controls`/`aria-labelledby`, and visible `tabpanel` content
- Enter/Space activate focused tab (backward compatibility)
- Non-active tabs have `aria-selected="false"` and `tabIndex="-1"`
- Zero console errors, zero uncaught page exceptions, zero failed same-origin requests

**Why it adds value:** TC-004 covers click-based tab switching with ARIA state. Original TC-016 covered only Enter/Space activation. PS-31/PR #11 implemented full WAI-ARIA roving `tabIndex` and arrow-key navigation; this test verifies the complete tablist keyboard interaction pattern per WAI-ARIA Authoring Practices.

---

## TC-017: Contact block renders (CV button + contact details)

**Priority:** P2  **Component:** Homepage ג€” `#contact` section  **Spec File:** `contact.spec.ts`  **Jira:** PS-30

**Steps:**
1. Navigate to `/` and scroll to `#contact`
2. Assert contact section is visible
3. Assert `Download CV (PDF)` link present with CV `href` and `download` attribute
4. Assert contact details present: Ramat Gan, Israel; +972 phone; zorindmitriy13@gmail.com
5. Assert "Open to QA Engineer roles" statement present

**Expected:**
- `#contact` section visible
- CV download link in contact block renders with correct `href` (`/CV_Dmitry_Zorin_QA_Engineer.pdf`) and `download` attribute
- Address, phone, email, and role statement all present in contact block

**Why it adds value:** TC-005/TC-013 cover CV download mechanics and file integrity, but not contact-block content rendering. No test asserts Contact section content.

---

## TC-020: Invalid route returns graceful 404, shell recovers

**Priority:** P1  **Component:** Routing ג€” invalid routes  **Spec File:** `negative.spec.ts`  **Jira:** PS-26

**Steps:**
1. Navigate to `/this-route-does-not-exist-xyz`
2. Assert server returns HTTP 404
3. Assert page loads without uncaught exception
4. Recover by navigating to `/` ג€” assert homepage loads (`#about` visible)
5. Assert recovered page has no uncaught exceptions

**Expected:**
- Invalid route returns HTTP 404 (confirmed live SUT behavior)
- No uncaught page exceptions on the 404 page
- Navigation shell recovers ג€” direct navigation to homepage works
- No residual uncaught exceptions after recovery

**Notes:** `expectNoConsoleErrors` / `expectNoNetworkErrors` fixtures are intentionally NOT used because the expected 404 response and browser 404 resource logs would cause false failures. Manual `pageerror` checking is used instead.

**Why it adds value:** No invalid-route / 404 handling test exists.

---

## TC-027: Scroll extremes + deep-link jump

**Priority:** P2  **Component:** Scrolling ג€” deep links and extremes  **Spec File:** `scroll.spec.ts`  **Jira:** PS-28

**Steps:**
1. Navigate to `/#contact` ג€” assert `#contact` section in viewport
2. Scroll to bottom ג€” assert footer visible
3. Scroll to top ג€” assert header visible and scrollY < 100

**Expected:**
- Direct deep-link navigation to `#contact` lands the section in viewport
- Scroll to bottom reveals footer
- Scroll to top returns scroll position near 0

**Why it adds value:** TC-002 scrolls via nav click from top. No direct deep-link URL test or bottom-scroll test exists.

---

## TC-030: SEO/metadata completeness (title, description, lang, charset, viewport)

**Priority:** P2  **Component:** Homepage ג€” `<head>` metadata  **Spec File:** `seo.spec.ts`  **Jira:** PS-29

**Steps:**
1. Navigate to `/`
2. Assert `<title>` is present and non-empty
3. Assert `meta[name="description"]` is present and non-empty
4. Assert `html lang` starts with "en"
5. Assert `meta[charset]` is present
6. Assert `meta[name="viewport"]` is present

**Expected:**
- `<title>` non-empty (observed: "Dmitry Zorin ג€” Software QA Engineer | ISTQBֲ® Certified")
- `meta description` non-empty
- `html lang="en"` (or variant like "en-US")
- `charset=utf-8` present
- `meta viewport` present

**Why it adds value:** TC-012 covers `og:url`/`og:image` only. This extends metadata hygiene to core document metadata for SEO and sharing.

---

## TC-031: CV download network failure then recovery

**Priority:** P1  **Component:** CV download ג€” network failure resilience  **Spec File:** `negative-resilience.spec.ts`

**Steps:**
1. Navigate to homepage
2. Abort `**/CV_*.pdf` requests via `page.route()` ג†’ `route.abort()`; assert route handler triggered (`intercepted >= 1`)
3. Fetch the CV URL via `page.request.fetch()`; assert it fails at the network layer (throws)
4. Assert no uncaught page exceptions (`pageerror` listener empty)
5. Assert shell still usable ג€” click a nav anchor, target section scrolls into viewport
6. Remove route abort (`page.unroute()`), retry fetch; assert HTTP 200, `content-type: application/pdf`, and body starts with `%PDF-`

**Expected:**
- CV asset request fails at the network layer when aborted
- Route handler is triggered (genuine interception, not a no-op)
- No uncaught exceptions surface from the failed request
- Navigation shell remains usable after the failure
- Retry after removing the abort succeeds with valid PDF bytes (`%PDF-` header)
- No `expectNoConsoleErrors` / `expectNoNetworkErrors` fixtures (intentional induced failure)

**Limitation:** Native `<a download>` UI clicks and `download.failure()` are not reliably interceptable or
assertable across all Playwright engines (route interception does not fire for download clicks in some
engines, and `download.failure()` can return `null` even offline). TC-031 therefore verifies
network-layer abort/recovery on `**/CV_*.pdf` plus `%PDF-` re-download after `page.unroute()`. UI-click
download-failure behavior remains a manual/smoke check.

---

## TC-032: Broken static asset does not break page shell

**Priority:** P1  **Component:** Static assets ג€” image/CSS/JS failure resilience  **Spec File:** `negative-resilience.spec.ts`

**Steps:**
1. Abort image asset requests (`**/*.{png,jpg,jpeg,svg,webp,ico}`) via `page.route()` ג†’ `route.abort()`
2. Navigate to homepage and wait for `load`
3. Assert no uncaught page exceptions
4. Assert core sections (`#about`, `#expertise`, `#contact`) still render

**Expected:**
- Failed/missing static assets do not throw uncaught exceptions
- Page shell remains functional and core content is visible despite asset failures
- No `expectNoConsoleErrors` / `expectNoNetworkErrors` fixtures (intentional induced failure)

---

## TC-033: Invalid query parameters and nonexistent anchor hash

**Priority:** P1  **Component:** URL handling ג€” query params and anchor hashes  **Spec File:** `negative-resilience.spec.ts`

**Steps:**
1. Navigate to `/?invalid=query&foo=bar`; assert HTTP 200, no uncaught exceptions, `#about` renders
2. Navigate to `/#nonexistent-section`; assert HTTP 200, no uncaught exceptions, `#about` renders
3. Assert no uncaught exceptions across both URL edge cases

**Expected:**
- Invalid query parameters load gracefully (server ignores unknown query string)
- Nonexistent anchor hash loads gracefully (no scroll target, but no crash)
- Homepage shell renders correctly in both cases
- No `expectNoConsoleErrors` / `expectNoNetworkErrors` fixtures

---

## TC-034: Dynamic Viewport Resize Resilience

**Priority:** P1  **Component:** Responsive layout ג€” viewport transitions  **Spec File:** `adaptive-layout.spec.ts`  **Jira:** PS-Wave2

**Steps:**
1. Navigate to `/` on desktop (1280ֳ—720)
2. Assert no horizontal overflow (`document.documentElement.scrollWidth <= document.documentElement.clientWidth`); hamburger hidden, desktop nav anchors visible
3. Click a nav anchor ג†’ assert target section scrolls into viewport (nav interactive)
4. Resize mid-session to mobile (390ֳ—844) via `page.setViewportSize`; assert no horizontal overflow, hamburger visible, desktop nav hidden
5. Open hamburger drawer, click a nav link ג†’ drawer closes, target section in viewport
6. Resize back to desktop (1280ֳ—720) via `page.setViewportSize`; assert no stuck overlay (drawer nav removed, hamburger hidden, desktop nav visible)
7. Click a nav anchor and an Expertise tab ג†’ both respond after the resize

**Expected:**
- Layout transitions cleanly desktop ג†’ mobile ג†’ desktop with no horizontal overflow at any step
- Mobile drawer opens/closes cleanly; no stuck overlay or blocked controls after returning to desktop
- Nav anchors and Expertise tabs remain interactive before and after resize
- Zero console errors, zero uncaught page exceptions, zero failed same-origin requests

---

## TC-035: Text Zoom 200% Reflow (WCAG 1.4.4)

**Priority:** P1  **Component:** Responsive layout ג€” text resize  **Spec File:** `adaptive-layout.spec.ts`  **Jira:** PS-Wave2

**Steps:**
1. Navigate to `/` on desktop (1280ֳ—720); assert no horizontal overflow at baseline
2. Simulate 200% text scaling: effective reflow width 640 CSS px (1280 ֳ· 2) via `page.setViewportSize({ width: 640, height: 720 })`; wait for `document.fonts.ready`
3. For each section (#top hero, #about, #expertise, #career, #contact): assert no section-internal horizontal overflow (`scrollWidth <= clientWidth`) and no page-level horizontal overflow
4. Assert primary text/controls visible and unclipped: hero heading, About heading (`01 // ABOUT`), Expertise tablist, Career heading (`03 // CAREER`), Contact `Download CV (PDF)` link

**Expected:**
- No horizontal overflow at document or section level at 200% effective text zoom
- No overlapping/clipped primary text or controls; all key sections and primary controls render visible
- Note: the deployed SUT renders the hero section as `#top`; no `#hero` id exists in the live DOM, so `#top` is asserted for the hero section

---

## TC-036: Reduced Motion Compliance (`prefers-reduced-motion: reduce`)

**Priority:** P1  **Component:** Animation / motion  **Spec File:** `adaptive-layout.spec.ts`  **Jira:** PS-Wave2

**Steps:**
1. Assert `prefers-reduced-motion: reduce` is active ג€” enforced globally in `tests/fixtures/test-base.ts` via `page.emulateMedia({ reducedMotion: 'reduce' })` in `test.beforeEach`
2. Navigate to `/`
3. Assert reveal/scroll-triggered elements (`.reveal`) render immediately: `opacity: 1`, `transform: none`, `transition: none`, no motion delay blocking visibility (bounded poll ג‰₪ 2000 ms)

**Expected:**
- `window.matchMedia('(prefers-reduced-motion: reduce)').matches` is true
- Reveal elements reach their final non-animated state immediately on load; no opacity/transform transitions delayed by animation duration
- At least one `.reveal` element present (guard against a vacuous pass)
- Zero uncaught page exceptions

---

## TC-037: Career / Experience Timeline Content & Structure

**Priority:** P1  **Jira:** PS-Wave2  **Component:** `#career` section  **Spec File:** `content-interaction.spec.ts`

**Steps:**
1. Navigate to `/` and wait for `load`.
2. Scroll to `#career`.
3. Assert the section header (`03 // CAREER`, "From courtroom to clean builds.") renders.
4. Assert four timeline entries render as `.reveal` timeline cards.
5. For each entry assert date range, role, company/location; verify reverse-chronological order:
   1. 2022 ג€” 2026 | Software QA Engineer | Qualitest ג€” Petah Tikva, Israel (Microsoft Power BI)
   2. 2021 ג€” 2022 | Software QA Engineer | Elpisor Ltd ג€” Rehovot, Israel (Web & Mobile product QA)
   3. 2016 ג€” 2021 | Roles Outside of Software / IT | Israel (transition into Software QA)
   4. 2006 ג€” 2016 | Lawyer | Novosibirsk, Russia (Legal practice & compliance)
6. Assert date spans appear in descending order on the page.

**Expected:**
- `#career` section visible with header and exactly 4 timeline entries.
- Entries ordered newest ג†’ oldest with no missing or duplicate entries.
- Each entry carries date range + role + company/location.
- Zero console errors, zero uncaught page exceptions, zero failed same-origin requests.

**Why it adds value:** TC-002/TC-014 cover scrolling to #career but not its content. No test previously verified the career timeline's job entries, roles, companies, dates, or display order beyond mere section visibility.

---

## TC-038: Rapid Double-Clicks & UI State Race Conditions

**Priority:** P1  **Jira:** PS-Wave2  **Component:** Expertise tabs, mobile drawer toggle, CV action  **Spec File:** `content-interaction.spec.ts`

**Steps:**
1. Navigate to `/`; collect uncaught `pageerror` events for the duration of the test.
2. Rapid repeated clicks on all Expertise tabs (4 tabs ֳ— 4 cycles); assert final state: exactly one tab has `aria-selected="true"`, all others `aria-selected="false"`, panel heading matches the active tab.
3. Mobile viewports only: rapid open/close cycles (5ֳ—) of the hamburger drawer toggle via a drawer link; assert drawer closes cleanly, no stuck overlay (`role="dialog"` count 0), toggle not stuck `aria-expanded="true"`. (Skipped on desktop where the toggle is hidden.)
4. Rapid repeated clicks (5ֳ—) on the CV download action; assert a sane download count bound (1ג€“5, no download spiral) and that the page remains interactive (Expertise tab switch still works).
5. Assert `pageerror` list is empty; run `expectNoConsoleErrors()` / `expectNoNetworkErrors()`.

**Expected:**
- No duplicate or stuck ARIA states (`aria-selected`, `aria-expanded`) after rapid interaction.
- No stuck overlays; drawer closed at the end of the sequence.
- No uncaught `pageerror` events; shell remains interactive after rapid clicks/downloads.

**Why it adds value:** TC-004/TC-016 cover single tab interactions; TC-003 covers a single drawer open/close. No test previously exercised rapid repeated interaction or asserted the absence of race-condition residues (stuck ARIA state, stuck overlays, uncaught exceptions).

---

## TC-039: External Links Tabnabbing Protection

**Priority:** P0  **Jira:** PS-Wave2  **Component:** Nav, Footer, portfolio cards  **Spec File:** `content-interaction.spec.ts`

**Steps:**
1. Navigate to `/`.
2. Catalog every `a[target="_blank"]` link on the page; assert the exact audited set of 6 (2 Nav + 2 Footer + 2 portfolio-card CTAs).
3. For each link: assert external origin (different from SUT), `target="_blank"`, and `rel` includes `noopener` and/or `noreferrer` (tabnabbing protection). Attribute validation only ג€” no live external requests.
4. Explicit per-zone assertions: Nav GitHub/LinkedIn, Footer GitHub/LinkedIn, both portfolio-card "View on GitHub" CTAs with their exact `href`s.

**Expected:**
- Exactly 6 external `target="_blank"` links exist (any new un-audited link fails the count).
- Every one carries `target="_blank"` with `rel` including `noopener` and/or `noreferrer`.
- All `href`s point to the expected external targets (GitHub/LinkedIn profile and the two portfolio repo card CTAs).
- No live external requests are made.

**Why it adds value:** TC-006 (Nav + Footer socials) and TC-009 (portfolio card CTAs) assert exact `rel="noreferrer"` on known links but do not enumerate every external `target="_blank"` link on the page. TC-039 closes that gap: a full catalog count plus the tabnabbing `rel` property on every such link, covering any links added beyond the previously asserted set.

---

## TC-040: Live HTTP transport and response headers

**Priority:** P1  **Jira:** PS-36  **Component:** Security / HTTP transport  **Spec File:** `tests/security-hardening.spec.ts`

**Steps:**
1. `GET /` via `page.request.fetch()`; assert HTTP 200, protocol `https:`, `content-type` contains `text/html`.
2. Assert `strict-transport-security` header present; parse `max-age` ג‰¥ 31,536,000 (ג‰¥ 1 year; observed 63,072,000 ג‰ˆ 2 years) and `includeSubDomains`.
3. `GET /CV_Dmitry_Zorin_QA_Engineer.pdf`; assert 200, `content-type: application/pdf`, `content-disposition: inline`, HSTS present.
4. Defense-in-depth: when `content-security-policy`, `x-frame-options`, `x-content-type-options` are present, assert safe values (CSP no `unsafe-inline`; X-Frame-Options `DENY`/`SAMEORIGIN`; X-Content-Type-Options `nosniff`).
5. Run `expectNoConsoleErrors()` / `expectNoNetworkErrors()`.

**Expected:**
- Homepage and CV PDF served over HTTPS with 200 and correct content-types.
- HSTS present with `max-age ג‰¥ 1 year` and `includeSubDomains` (observed live SUT behavior).
- Defense-in-depth headers safe when present (conditionally asserted; observed absent on live SUT 2026-12-23 ג†’ site-side hardening backlog, not CI-blocking).
- Zero console errors, zero failed same-origin network responses.

---

## TC-041: No mixed content ג€” https URI schemes only

**Priority:** P0  **Jira:** PS-36  **Component:** Security / URI schemes  **Spec File:** `tests/security-hardening.spec.ts`

**Steps:**
1. Navigate to `/`; assert page URL protocol is `https:`.
2. Capture every request via `page.on('request')`; assert zero `http://` requests (no mixed content).
3. DOM scan for `http://` in resource attributes (`a[href]`, `script[src]`, `img[src]`, `link[href]`, `iframe[src]`); assert count 0.
4. Assert zero `javascript:` / `vbscript:` / `data:` hrefs on `<a>` elements (XSS URI schemes).
5. Defense-in-depth: when CSP present, assert `upgrade-insecure-requests`.
6. Run `expectNoConsoleErrors()` / `expectNoNetworkErrors()`.

**Expected:**
- Page and all sub-resources loaded over HTTPS only; no `http://` mixed content.
- No `javascript:`/`vbscript:`/`data:` link hrefs.
- CSP `upgrade-insecure-requests` when CSP present (conditionally asserted).

---

## TC-042: XSS canary ג€” reflected input never executable

**Priority:** P1  **Jira:** PS-36  **Component:** Security / XSS  **Spec File:** `tests/security-hardening.spec.ts`

**Steps:**
1. Navigate to `/?ps36-canary=<encoded-canary>` with benign canary `<svg onload=PS36_CANARY>`.
2. Assert page loads cleanly (`expectNoConsoleErrors()`; zero `pageerror`).
3. Assert canary not reflected in document HTML (`page.content()`), not in any `<script>` text content.
4. Assert zero event-handler attributes (`[onload]`, `[onerror]`, `[onclick]`, `[onmouseover]`, `[onmouseout]`).
5. Defense-in-depth: when CSP present, assert `script-src` blocks `unsafe-inline`.

**Expected:**
- Benign canary never reflected in executable context (no raw markup, no `<script>` text, no event-handler attributes).
- Page loads with no console errors from the canary.
- CSP `unsafe-inline` blocked when CSP present (conditionally asserted).
- No XSS payload is ever executed; canary is a fixed benign constant asserted against the rendered page only.

---

**Version History:**

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-16 | Dmitry Zorin | Initial test cases (TC-001 to TC-009) |
| 1.1 | 2026-12-17 | Dmitry Zorin | Added TC-010 (stats-heights.spec.ts) verifying equal Stats card heights on mobile (Jira PS-6 / PS-5 M5 fix verification) |
| 1.2 | 2026-12-21 | Dmitry Zorin | PS-18: Added TC-011 (skip-link smoke check) and TC-012 (OG metadata smoke check); expanded TC-008 to multi-state axe scans; updated TC-05 expected headers/download completion |
| 1.3 | 2026-12-21 | Dmitry Zorin | PS-19 Phase B: Replaced fragile div.clip-tag locator in TC-010 with stable data-testid hero-stat-card via HomePage.statsCards POM update; no spec logic changes |
| 1.4 | 2026-12-22 | Dmitry Zorin | Added TC-014 (PS-27), TC-015 (PS-24), TC-016 (PS-25), TC-017 (PS-30), TC-020 (PS-26), TC-027 (PS-28), TC-030 (PS-29) |
| 1.5 | 2026-12-22 | Dmitry Zorin | PS-Wave2 Batch 1: Added TC-031, TC-032, TC-033 in negative-resilience.spec.ts |
| 1.6 | 2026-12-22 | Dmitry Zorin | PS-Wave2 Batch 2: Added TC-034 (dynamic viewport resize resilience), TC-035 (text zoom 200% reflow / WCAG 1.4.4), TC-036 (reduced motion compliance) in adaptive-layout.spec.ts |
| 1.7 | 2026-12-23 | Dmitry Zorin | PS-Wave2 Batch 3 (Content Integrity & Interaction Robustness): Added TC-037 (career timeline content & structure), TC-038 (rapid double-clicks / UI state race conditions), TC-039 (external links tabnabbing protection) in content-interaction.spec.ts |
| 1.8 | 2026-12-23 | Dmitry Zorin | PS-36 (Wave 3 Batch 1): Added TC-040 (live HTTP transport & response headers), TC-041 (no mixed content / https URI schemes), TC-042 (XSS canary reflected input never executable) in tests/security-hardening.spec.ts; synced TEST_CASES.md, TEST_PLAN.md, PENDING_TASKS.md |

---

## Maintenance

**When to Update:**
- New section ? add TC
- Locator change ? update POM
- External URL change ? update spec URL constants + TEST_CASES.md (standalone repo, no website src/)
- Breakpoint change ? update TC-007
