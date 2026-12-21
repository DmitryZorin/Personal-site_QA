# QA Project Context — Dmitry Zorin Portfolio

**Session:** `2026-12-16 - qa-automation - playwright-e2e-ci-portfolio-card`  
**Plan:** `docs/plans/2026-12-16-p5-playwright-e2e-ci-plan.md` (P5 — Approved, Ready for Implementation)

## 1. Project Snapshot
- **Owner:** Dmitry Zorin (Ramat Gan, Israel) — ISTQB® Certified QA Engineer
- **Repository:** https://github.com/DmitryZorin/Personal-site
- **SUT:** Deployed portfolio website at `https://dmitry-zorin-qa.vercel.app` (Next.js 15.5, React 19, TypeScript 5.8 strict, Tailwind CSS v4, lucide-react)
- **Node:** 20+ (developed on Node 24)
- **Test URL:** `https://dmitry-zorin-qa.vercel.app` (overridable via `BASE_URL` env var)
- **Test framework:** Playwright + `@axe-core/playwright` installed and configured (`playwright.config.ts`, `tests/` with POMs/fixtures)
- **Content source:** Deployed site — no local `src/` in this standalone QA repo

## 2. SUT (System Under Test) — Key Elements for Test Code

All elements below are on the deployed site at `https://dmitry-zorin-qa.vercel.app`. This standalone QA repo has no local Next.js source; selectors target the live DOM.

| Element | Test Relevance |
|---|---|
| Nav anchors | `#about`, `#expertise`, `#career`, `#projects`, `#contact` — desktop scroll; mobile drawer |
| CV download button | `href="/CV_Dmitry_Zorin_QA_Engineer.pdf"`, `download` attr, `content-type: application/pdf` |
| Expertise tabs | `role="tablist"`/`role="tab"`/`aria-selected`; tabs: Strategy & Design, E2E & Regression, API & Data, Automation |
| External links | Nav + Footer — GitHub (`github.com/DmitryZorin`), LinkedIn — `target="_blank"`, `rel="noreferrer"`, `aria-label` |
| Footer quick links | Internal anchor links `#about`…`#projects` |
| Projects cards | Two cards: "Playwright E2E + CI/CD Automation Suite" (CTA to test suite) and "API + Database Integrity Testing" |
| Reveal animations | IntersectionObserver adds `.is-visible`; `prefers-reduced-motion` enforced in test fixtures |
| Skip link | `#main`, focus-visible |
| CV PDF asset | Served at `/CV_Dmitry_Zorin_QA_Engineer.pdf` |

## 3. QA Standards to Follow (from installed skills)
- **playwright-automation:** User-facing locators (`getByRole` > `getByLabel` > `getByTestId` > CSS last resort). NO `waitForTimeout`, NO `page.pause()`, NO `force: true` clicks. Auto-waiting only. POM methods return state; assertions in tests. `tests/` directory, TypeScript.
- **ci-cd-integration:** GitHub Actions `typecheck → e2e` against deployed `BASE_URL`. Node 20.x. Cache `node_modules` + `~/.cache/ms-playwright`. Artifacts: `playwright-report/` always, `test-results/` on failure. Retry=2 in CI, trace on first retry.
- **AGENTS.md §8:** Accessible queries preferred; no arbitrary sleeps; `prefers-reduced-motion` respected; bounded command timeouts; stop spawned processes after.

## 4. Team Maturity & Scope
- **team_maturity:** `startup` — Chromium desktop (1280×720) + mobile viewports (Pixel 5 393×851, iPhone 12 390×844), 6–8 high-signal tests (TC-001→TC-009), basic CI on push/PR, no sharding, no visual baselines.
- **Single site**, fresh test suite, TypeScript.
- **CI entry:** `npx tsc --noEmit` clean. Tests target deployed `BASE_URL` (default `https://dmitry-zorin-qa.vercel.app`). **CI exit:** All P0/P1 pass; P2 advisory.

## 5. Files Already Created (Phase 0 complete)
- `docs/qa/TEST_PLAN.md` — v1.0, 2026-12-16
- `docs/qa/TEST_CASES.md` — v1.0, TC-001→TC-009 with traceability
- `.gitignore` already covers `playwright-report/`, `test-results/`
- `tests/` — 9 spec files (TC-001→TC-009), POMs, fixtures, helpers
- `playwright.config.ts` — multi-viewport config, `BASE_URL`-driven, no `webServer`

## 6. Phases Remaining
1. GitHub Actions CI (`.github/workflows/e2e.yml`)
2. README.md documentation
3. Validation & docs (tsc, test:e2e pass against live URL; README.md)