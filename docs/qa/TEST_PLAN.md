# Test Plan: Portfolio Website E2E Automation

**Project:** Dmitry Zorin — QA Engineer Portfolio  
**Repository:** https://github.com/DmitryZorin/Personal-site_QA  
**SUT:** https://dmitry-zorin-qa.vercel.app  
**Test Framework:** Playwright (TypeScript)  
**Version:** 1.5  
**Date:** 2026-12-23  
**Author:** Dmitry Zorin  

---

## 1. Purpose

Validate the portfolio website's functional, responsive, and accessibility requirements through automated end-to-end testing. This test suite demonstrates production-grade QA automation practices including Page Object Model architecture, multi-viewport testing, ARIA-aware component validation, and CI/CD integration.

**Goals:**
- Ensure critical user journeys work reliably across desktop and mobile viewports
- Catch regressions in navigation, interactive components, and asset delivery
- Validate accessibility baseline (WCAG critical/serious violations)
- Provide fast feedback loop in CI/CD pipeline
- Showcase QA engineering capability to hiring managers and technical leads

---

## 2. Scope

### 2.1 In Scope

| Category | Coverage |
|----------|----------|
| **Functional** | Homepage load with zero errors; navigation anchor scrolling (desktop); mobile hamburger drawer; Expertise tab switching with ARIA state management; CV PDF download validation (incl. abort/failure & recovery per TC-031); external link attributes (GitHub, LinkedIn); footer QUICK LINKS anchor scrolling; full keyboard navigation (Tab/focus, roving tabIndex); expertise tabs WAI-ARIA keyboard navigation (Arrow keys, Home, End); contact block content rendering; invalid route/query/hash handling (TC-020, TC-033); broken static asset resilience (TC-032); dynamic viewport resize resilience desktop ↔ mobile ↔ desktop (TC-034); text-zoom 200% reflow (TC-035); reduced-motion compliance (TC-036); career timeline content & structure at #career (TC-037); rapid double-click / UI state race conditions on tabs, drawer toggle and CV action (TC-038); external link tabnabbing protection (`rel` includes noopener/noreferrer) across Nav, Footer and portfolio cards (TC-039) |
| **Responsive** | Layout correctness at 3 viewports: Chromium desktop (1280×720), Mobile Chrome Pixel 5 (393×851), Mobile Safari iPhone 12 (390×844); no horizontal overflow at narrow widths; hero Stats cards render with equal heights at mobile widths; layout survives desktop → mobile → desktop resize with no stuck drawer overlay (TC-034); layout reflows without overflow at 200% effective text zoom (TC-035) |
| **Console Health** | Zero `console.error` messages; zero uncaught page exceptions; zero failed network requests (4xx/5xx for same-origin resources) |
| **Accessibility** | Axe-core scan for critical and serious WCAG violations; ARIA `role`/`aria-selected` validation on interactive tabs; reduced-motion compliance (`prefers-reduced-motion: reduce`, TC-036); text resize to 200% without loss of content (WCAG 1.4.4, TC-035) |
| **Assets** | CV PDF file returns 200 OK with `content-type: application/pdf` and `content-disposition: inline` (live site behavior); downloaded file content validated for integrity and currency (TC-013); CV download abort/failure & recovery (TC-031); broken static asset (404/failed load) does not break page shell (TC-032) |
| **SEO/Metadata** | Skip-link present and functional (TC-011); `og:url`, `og:image` metadata present (TC-012); core document metadata: `<title>`, `description`, `lang`, `charset`, `viewport` (TC-030) |
| **Security / HTTP hardening** | Live HTTP transport & response headers (TC-040); no mixed content / https URI schemes only (TC-041); XSS canary — reflected input never executable (TC-042) in `tests/security-hardening.spec.ts` |

### 2.2 Out of Scope

| Item | Rationale |
|------|-----------|
| Live external requests to GitHub/LinkedIn/social platforms | Attribute-only verification prevents rate limits, flakiness, and privacy exposure; external site availability is out of our control |
| CV PDF content parsing/validation | Binary parsing adds complexity without validating UX; we verify only HTTP response correctness |
| Load/performance testing | Out of scope for E2E suite; Vercel handles production perf |

---

## 3. Risk Analysis & Test Prioritization

| Priority | Risk | Test Coverage | Impact if Missed |
|----------|------|---------------|------------------|
| **P0** | Homepage does not load or throws console errors | TC-001 | Site appears broken; immediate bounce |
| **P0** | CV download link broken (404 or wrong content-type) | TC-005 | Core user goal blocked; unprofessional |
| **P0** | External links malformed (missing `rel="noreferrer"` or invalid `href`) | TC-006 | Privacy/security issue; broken LinkedIn/GitHub links |
| **P1** | Desktop nav anchors do not scroll to sections | TC-002 | Navigation broken on primary viewport |
| **P1** | Mobile drawer does not open/close cleanly | TC-003 | Mobile UX broken (significant traffic share) |
| **P1** | Expertise tabs do not switch or ARIA state incorrect | TC-004 | Interactive demo broken; a11y regression |
| **P1** | Responsive layout breaks at narrow viewports | TC-007 | Mobile users see horizontal overflow / broken layout |
| **P1** | Hero Stats cards render at unequal heights on mobile viewports | TC-010 | Mobile users see uneven hero stats (M5 fix regression) |
| **P2** | Accessibility violations (critical/serious) | TC-008 | WCAG compliance gap; impacts users with disabilities |
| **P2** | Portfolio project cards do not render (both remaining cards) | TC-009 | Meta-test: Projects section shows two cards after PS-15 removal |
| **P2** | Skip-link missing or non-functional | TC-011 | Keyboard users cannot bypass nav; WCAG 2.4.1 gap |
| **P2** | Open Graph metadata missing or empty | TC-012 | Link previews broken when sharing portfolio |
| **P1** | Keyboard navigation broken (skip-link unreachable, interactive elements not focusable, roving tabIndex not working) | TC-015 | Keyboard-only users cannot navigate the site; WCAG 2.1.1 gap |
| **P1** | Expertise tabs WAI-ARIA keyboard navigation broken (arrow keys, Home/End, roving tabIndex, synchronization) | TC-016 | Keyboard users cannot navigate expertise tabs; WCAG 2.1.1, 2.4.3 gap |
| **P1** | Invalid route crashes app or leaves shell unusable | TC-020 | Users hitting mistyped URLs are stranded; unprofessional error handling |
| **P1** | CV download hangs/fails on network interruption and leaves shell unusable | TC-031 | Core user goal blocked during flaky network; poor error resilience |
| **P1** | Broken/missing static asset (404/failed load) crashes page or breaks shell | TC-032 | Asset failure cascades into broken page; unprofessional degradation |
| **P1** | Invalid query parameters or nonexistent anchor hash crashes app | TC-033 | Users hitting malformed URLs are stranded; unprofessional error handling |
| **P1** | Layout breaks under viewport resize — horizontal overflow or stuck mobile drawer overlay when resizing back to desktop | TC-034 | Users resizing/rotating devices see broken layout or blocked controls |
| **P1** | Text resized to 200% clips content or forces two-dimensional scrolling | TC-035 | WCAG 1.4.4 failure; magnified text content becomes unusable |
| **P1** | Reduced motion preference ignored — reveal animations delay content visibility | TC-036 | Vestibular users harmed by unrequested motion; content visibility delayed |
| **P1** | Career timeline content stale, missing entries, or wrong order | TC-037 | Experience history misrepresents the candidate's background to recruiters |
| **P1** | Rapid repeated interaction leaves stuck ARIA state (`aria-selected`/`aria-expanded`) or stuck overlays | TC-038 | Interactive components race into unusable states under real user interaction |
| **P0** | External `target="_blank"` links missing `noopener`/`noreferrer` (tabnabbing) | TC-039 | Security/privacy risk; external links can partially replace the originating page |
| **P1** | Live HTTP headers missing or HSTS absent/weak on homepage / CV asset | TC-040 | Transport security degraded; downgrade / MITM exposure |
| **P0** | Mixed content (`http://`) or insecure URI schemes (`javascript:`/`vbscript:`/`data:`) present | TC-041 | Data interception / XSS via insecure URI schemes |
| **P1** | XSS canary reflected in executable context (markup, `<script>`, event handler) | TC-042 | Reflected XSS vulnerability |
| **P2** | Footer quick links broken or do not scroll | TC-014 | Secondary navigation path broken; users cannot reach sections from footer |
| **P2** | Core document metadata missing (`<title>`, `description`, `lang`, `charset`, `viewport`) | TC-030 | SEO and sharing degraded; document not properly identified |

**Failure Tolerance:**
- P0 failures block CI/CD pipeline merge
- P1 failures block merge (warning threshold configurable)
- P2 failures advisory only; logged for manual review

**Limitation:** TC-031 verifies network-layer abort/recovery on `**/CV_*.pdf` rather than native `<a download>`
UI clicks because browser download interception and `download.failure()` are not reliably assertable across
all Playwright engines (route interception does not fire for download clicks in some engines, and
`download.failure()` can return `null` even offline). This is a browser/Playwright download-interception
limitation, not a confirmed SUT defect; UI-click download-failure behavior remains a manual/smoke check.

**Observed live SUT headers (2026-12-23, read-only HEAD):** `strict-transport-security: max-age=63072000; includeSubDomains; preload` present on `/` and `/CV_....pdf` (~2 years). Absent: `content-security-policy`, `x-frame-options`, `x-content-type-options`, `referrer-policy`, `permissions-policy`, `x-xss-protection`. TC-040/041/042 assert these defense-in-depth headers conditionally ("safe when present") so CI stays green today; strengthen to presence-asserts only after the site adds them.

---

## 4. Test Environments & Viewports

### 4.1 Browsers & Devices (Playwright Projects)

| Project Name | Browser | Viewport | Device Emulation | Use Case |
|--------------|---------|----------|------------------|----------|
| `chromium-desktop` | Chromium | 1280×720 | None | Desktop users (primary) |
| `mobile-chrome` | Chromium | 393×851 | Pixel 5 | Android mobile |
| `mobile-safari` | WebKit | 390×844 | iPhone 12 | iOS mobile |

**Rationale:**
- Chromium desktop covers majority of portfolio site visitors (recruiters on laptops)
- Pixel 5 / iPhone 12 represent modern mobile viewports commonly used for quick profile reviews
- All 3 projects run in parallel via Playwright's native multi-project execution

### 4.2 Test Server

- **Target:** Deployed portfolio at `https://dmitry-zorin-qa.vercel.app` (overridable via `BASE_URL` env var)
- **No local server:** This standalone QA repo runs tests directly against the deployed URL; no `webServer`, `npm run dev`, or `npm run start` is used.
- **CI:** Tests run against the live deployment, ensuring production parity.

---

## 5. Test Data & Fixtures Strategy

### 5.1 Test Data Sources

| Data Type | Source | Notes |
|-----------|--------|-------|
| Navigation links | Deployed site DOM | GitHub, LinkedIn, CV URLs — asserted directly against rendered page |
| Expertise tabs | Deployed site DOM | Tab labels, panel content — validated against rendered DOM |
| CV file path | Deployed site | `https://dmitry-zorin-qa.vercel.app/CV_Dmitry_Zorin_QA_Engineer.pdf` |
| Section IDs | Deployed site DOM | `#about`, `#expertise`, `#career`, `#projects`, `#contact` |

**No external test data or mocks required** — all assertions target the live deployed DOM.

### 5.2 Custom Playwright Fixtures

| Fixture Name | Purpose | Implementation |
|--------------|---------|----------------|
| `expectNoConsoleErrors()` | Asserts zero `console.error` or `page.on('pageerror')` events | `tests/fixtures/test-base.ts` |
| `expectNoNetworkErrors()` | Asserts zero failed same-origin HTTP responses (4xx/5xx) | `tests/fixtures/test-base.ts` |
| `axe` | Runs axe-core accessibility scan; fails on critical/serious | `@axe-core/playwright` integration |

### 5.3 Page Object Model (POM)

| POM Class | File | Encapsulates |
|-----------|------|--------------|
| `HomePage` | `tests/fixtures/page-objects/HomePage.ts` | Section navigation, reveal animation waits |
| `NavPage` | `tests/fixtures/page-objects/NavPage.ts` | Desktop anchors, mobile drawer, CV/social buttons |
| `ExpertisePage` | `tests/fixtures/page-objects/ExpertisePage.ts` | Tab interaction, ARIA state, panel content |
| `FooterPage` | `tests/fixtures/page-objects/FooterPage.ts` | Footer CV link, quick links, social icons |

**POM Benefits:**
- Encapsulates locators (accessible queries: `getByRole`, `getByLabel`, `getByText`)
- Reusable actions across multiple specs
- Single source of truth for selectors — minimizes maintenance on UI changes

**Locator resilience:** Prefer role-based locators (`getByRole`) over structural count assertions (e.g. `page.locator('header nav').toHaveCount(2)`). Count-based assertions break when the DOM gains/loses a nav element without a functional change. Use visibility/hidden assertions on role-scoped links instead.

---

## 6. CI/CD Integration

### 6.1 Entry Criteria

- `npx tsc --noEmit` passes with zero TypeScript errors
- Node.js 20.x installed; Playwright browsers installed
- `BASE_URL` points to the deployed target (default `https://dmitry-zorin-qa.vercel.app`)

### 6.2 Exit Criteria

- All **P0** tests pass (homepage load, CV download, external links)
- All **P1** tests pass (navigation, tabs, responsive)
- **P2** tests advisory only (accessibility violations logged but non-blocking)
- Playwright HTML report generated; on failure: traces/screenshots uploaded
- No zombie Node processes left running

### 6.3 CI Workflow

| Job | Command | Dependencies |
|-----|---------|--------------|
| `typecheck` | `npx tsc --noEmit` | — |
| `e2e` | `npm run test:e2e` | `typecheck` |

Retry = 2 in CI; artifacts uploaded on failure (30-day retention).

---

## 7. Test Execution Strategy

**Retries:** Local = 0, CI = 2 (tolerate infra flakiness)  
**Philosophy:** Test passing on retry = failing until root cause diagnosed  
**No arbitrary sleeps** — use web-first assertions (`toBeVisible()`, `toHaveAttribute()`)

### New test authoring gate (creation/rewrite only)

When a test is created or substantially rewritten:
1. Run it 3 consecutive times (`npx playwright test <spec> -g "<test>" --repeat-each=3`); all 3 must pass (anti-flake stability pass).
2. Temporarily invert/corrupt its primary assertion (wrong expected text/value, wrong locator; for axe-core scans narrow the target selector or rule tag so a violation should surface) and confirm the mutated test FAILS with a clear diagnostic. If it passes, the test is vacuous — fix it and repeat from step 1.
3. Revert the mutation, run the unmutated test once more to confirm it passes, and verify `git diff` shows zero residual mutations before opening a PR.

This gate applies to test authorship only; routine regression runs keep the existing retry/quarantine configuration and are not affected.

**Animation handling:**
- `prefers-reduced-motion` enforced in test fixtures so reveal animations resolve immediately

---

## 8. Accessibility Testing

| Severity | Action |
|----------|--------|
| Critical/Serious | Fail CI |
| Moderate/Minor | Log warning |

Axe-core scans homepage, Expertise tabs, mobile drawer.

---

## 9. Sign-Off

| Role | Name | Date |
|------|------|------|
| QA Engineer | Dmitry Zorin | 2026-12-16 |
