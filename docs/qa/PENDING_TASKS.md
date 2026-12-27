# QA Automation — Pending Tasks Tracker

Repository: https://github.com/DmitryZorin/Personal-site_QA
Companion site repo: (site repo keeps only product/website tasks in `docs/pending-tasks.md`; QA/test-automation tasks live here.)

Concise tracker for deferred QA/test-automation work agreed during sessions. Keep entries current: move completed items out (or mark done with date/commit), and record newly agreed deferrals here instead of relying on chat memory.

Stage key: `e2e` (test-automation work), `later` (no fixed stage yet).

| # | Task | Stage | Why deferred | Completion criteria |
|---|------|-------|--------------|---------------------|
| PS-23 | TC-013: Downloaded CV PDF integrity and currency check | e2e | N/A — being implemented in `feat/PS-23-cv-content-verification` | TC-013 spec added to `cv-download.spec.ts`; `npx tsc --noEmit` clean; `cv-download.spec.ts` passes across all 3 viewports; content markers (`Dmitry Zorin`, `dmitry-zorin-qa.vercel.app`, `%PDF-`, page count) validated on downloaded file |
| PS-23 | Deep FlateDecode PDF text-stream verification | later | Node built-ins cannot decompress FlateDecode streams; adds dependency risk | Add PDF parser (e.g., `pdf-parse` or `pdfjs-dist`) to `package.json` and verify full CV text (name, role, year) in downloaded file; non-blocking for PS-23 |

| PS-38 | Auto-bug creation for stable production E2E failures (Stage 3) | e2e | N/A | `fix/PS-38-e2e-auto-bug-on-failure` branch; `@prod-stable` manifest + tag on TC-001..TC-007, TC-010; `triage-jira` job in `.github/workflows/e2e.yml`; `scripts/jira-auto-bug.js` — initial `JIRA_DRY_RUN=1` verification found 0 failures due to `collectTests()` bug not traversing Playwright JSON specs; bug found under PS-43 and fixed (PR #23), then re-verified with `JIRA_DRY_RUN=1` detecting 3 eligible failures across 3 projects; Jira secrets configured; one ticket per eligible failure, dedup by `fp:` label, fail-soft behavior verified |

> **No open QA/test-automation tasks.** The companion site API + database feature (formerly QT-1) is tracked in the `Personal-site` repo roadmap (`docs/pending-tasks.md`, `PLAN.md`). QA tasks for that feature will be logged here once the site feature lands.

## Completed

| # | Task | Stage | Status |
|---|------|-------|--------|
| PS-16 | Update QA docs and E2E tests for updated Projects section (PS-15 card removal) | e2e | DONE 2026-12-21 (commit `ee860b1`, PR #5) — TC-009 extended to verify both remaining cards (Playwright E2E + CI/CD Automation Suite, API + Database Integrity) render with valid links; assert Insight Widget absent; TEST_CASES.md v1.3, TEST_PLAN.md v1.1, qa-project-context.md and README.md updated; full Playwright suite passes (26 passed, 4 skipped, 0 failed) across 3 viewports; TC-008 axe accessibility passes; privacy grep confirms zero private URLs/personal data |
| PS-17 | Add Negative Assertion Verification gate (3× anti-flake stability pass → temporary assertion sabotage → confirm failure → revert) | e2e | DONE 2026-12-21 (commit `425bd6b`, PR #6) — gate documented in TEST_PLAN.md §7 and AGENTS.md Rule 4.2; applied to new-test authoring (3× anti-flake stability pass, mutation sabotage confirming failure, revert with zero residual `git diff`) before PR. |
| PS-18 | E2E/A11y suite hardening (TC-005 headers/download, TC-008 multi-state axe, TC-011 skip-link, TC-012 OG metadata, nav locator resilience) | e2e | DONE 2026-12-21 (commit `e34bea9`, PR #7) — CV download response headers + download completion; multi-state axe scans (homepage, nav, tabs, drawer, projects, footer); skip-link and OG metadata smoke checks; nav locator resilience; TEST_CASES.md/TEST_PLAN.md/PENDING_TASKS.md updated; full Playwright suite passes across 3 viewports; privacy grep clean |
| PS-19 | Replace fragile `div.clip-tag` locator with stable `getByTestId('hero-stat-card')` in TC-010 (`stats-heights.spec.ts` / `HomePage.ts`) | e2e | DONE 2026-12-21 (commit `9d5f444`, PR #8) — `HomePage.statsCards()` updated to `getByTestId('hero-stat-card')`; no spec logic changes; `npx tsc --noEmit` clean; TC-010 passes across all 3 viewports; full Playwright suite passes (38 passed, 7 skipped, 0 failed); privacy grep clean |
| PS-Wave2 Batch 3 | TC-037 career timeline content & structure; TC-038 rapid double-clicks / UI state race conditions; TC-039 external links tabnabbing protection | e2e | DONE 2026-12-23 (commit `0d58f1a`, PR #16) — `tests/content-interaction.spec.ts` added; TEST_CASES.md v1.7 + TEST_PLAN.md v1.4 synced; `npx tsc --noEmit` clean; new spec 9 passed (3 tests x 3 viewports); `--repeat-each=3` anti-flake 27/27 passed; negative-assertion gate mutation confirmed failure then reverted; full Playwright suite 86 passed, 10 skipped (pre-existing viewport skips), 0 failed |
| PS-36 | TC-040 live HTTP transport & response headers (P1); TC-041 no mixed content / https URI schemes only (P0); TC-042 XSS canary — reflected input never executable (P1) | e2e | DONE 2026-12-23 — `tests/security-hardening.spec.ts` added; TEST_CASES.md v1.8 + TEST_PLAN.md v1.5 + PENDING_TASKS.md synced; `npx tsc --noEmit` clean; new spec 27/27 passed (`--repeat-each=3` anti-flake); negative-assertion gate mutation confirmed failure then reverted (zero residual `git diff`); full Playwright suite 95 passed, 10 skipped, 0 failed |
| PS-43 | Stabilize flaky TC-031 CV download E2E test (run 52087326770) | e2e | DONE 2026-12-27 — Root cause: cold-context homepage `page.goto('/')` interrupted by Chrome error page before route interception; fix: scoped retry helper `gotoHomepageWithRetry` (max 3 attempts, 500 ms backoff) in `tests/negative-resilience.spec.ts` without weakening assertions. Verified: `--repeat-each=5` across 3 projects (15/15), typecheck clean, negative sabotage gate passed. Also fixed `collectTests()` bug in `scripts/jira-auto-bug.js` (PS-38 related — PR #23). PR #22 (TC-031 fix) merged; PR #23 (collectTests fix) merged. |

## Moved in from site repo (reference)

- **P5 — Playwright E2E suite**: extracted to this repo and marked complete in site repo `docs/pending-tasks.md` **DONE 2026-12-16 (commit `d002bf7`)**. `@playwright/test`, `playwright.config.ts`, `tests/`, `docs/qa/`, `.cline/skills/`, `.agents/qa-project-context.md`, `.gitignore` copied here; removed from site repo; Playwright deps uninstalled there; `test:e2e*` scripts removed; Projects card href updated to public repo.

## Rules

- At session start: skim this file and surface a brief summary of open tasks to the owner.
- When a task is newly deferred by agreement: add a row here in the same session/commit.
- When a task completes: remove it or mark it done with date + commit hash; do not leave stale open items.
- `PLAN.md` (site repo) remains the roadmap; this file is the short-lived "what's actually still open" list for QA automation.
