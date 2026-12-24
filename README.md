# Personal-site_QA

![Playwright E2E Tests](https://github.com/DmitryZorin/Personal-site_QA/actions/workflows/e2e.yml/badge.svg)

Standalone E2E & accessibility test suite for the deployed portfolio website: **[https://dmitry-zorin-qa.vercel.app](https://dmitry-zorin-qa.vercel.app)**.

This repository contains Playwright-based end-to-end tests, Page Object Model (POM) page objects, custom fixtures, and `@axe-core/playwright` accessibility audits — all targeting the live production deployment.

## Architecture

| Layer | Description |
|-------|-------------|
| **Test runner** | [Playwright Test](https://playwright.dev/) (TypeScript, strict mode) |
| **Accessibility** | [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm/tree/axe-core-playwright) — WCAG critical/serious violation scans |
| **Page Object Model** | `tests/fixtures/page-objects/` — `HomePage`, `NavPage`, `ExpertisePage`, `FooterPage` encapsulate accessible locators (`getByRole` > `getByLabel` > `getByTestId`) |
| **Custom fixtures** | `tests/fixtures/test-base.ts` — `expectNoConsoleErrors()`, `expectNoNetworkErrors()`, `axe()`; `prefers-reduced-motion` enforced globally |
| **Viewports** | 3 Playwright projects: Chromium desktop (1280×720), Mobile Chrome Pixel 5 (393×851), Mobile Safari iPhone 12 (390×844) |
| **CI** | GitHub Actions — typecheck → E2E; `playwright-report/` uploaded every run, `test-results/` uploaded when failure artifacts are produced |

## Test Coverage (TC-001 → TC-030)

| ID | Priority | Spec | Description |
|----|----------|------|-------------|
| TC-001 | P0 | `homepage.spec.ts` | Homepage loads without console/network errors |
| TC-002 | P1 | `navigation.spec.ts` | Desktop nav anchors scroll to sections |
| TC-003 | P1 | `navigation.spec.ts` | Mobile hamburger drawer opens/closes |
| TC-004 | P1 | `expertise-tabs.spec.ts` | Expertise tabs switch with ARIA state |
| TC-005 | P0 | `cv-download.spec.ts` | CV download returns valid PDF |
| TC-006 | P0 | `external-links.spec.ts` | External links have correct attributes |
| TC-007 | P1 | `responsive-layout.spec.ts` | Responsive layout at 3 viewports |
| TC-008 | P2 | `accessibility.spec.ts` | Accessibility baseline (critical/serious) |
| TC-009 | P2 | `portfolio-card.spec.ts` | Portfolio project cards render with links (both remaining cards) |
| TC-010 | P2 | `stats-heights.spec.ts` | Hero Stats cards render with equal heights on mobile viewports |
| TC-011 | P2 | `homepage.spec.ts` | Skip-link functional smoke check |
| TC-012 | P2 | `homepage.spec.ts` | Open Graph metadata (`og:url`, `og:image`) |
| TC-013 | P0 | `cv-download.spec.ts` | Downloaded CV PDF integrity and currency |
| TC-014 | P2 | `footer-nav.spec.ts` | Footer quick links scroll to sections |
| TC-015 | P1 | `keyboard-nav.spec.ts` | Full keyboard navigation (Tab / focus management) |
| TC-016 | P1 | `expertise-tabs.spec.ts` | Expertise tabs keyboard activation (Enter / Space) |
| TC-017 | P2 | `contact.spec.ts` | Contact block renders (CV button + contact details) |
| TC-020 | P1 | `negative.spec.ts` | Invalid route returns graceful 404, shell recovers |
| TC-027 | P2 | `scroll.spec.ts` | Scroll extremes + deep-link jump |
| TC-030 | P2 | `seo.spec.ts` | SEO/metadata completeness (title, description, lang, charset, viewport) |

See `docs/qa/TEST_CASES.md` for full test case details.

## Setup & Usage

### Prerequisites

- Node.js 20+

### Install

```bash
npm ci
```

### Install Playwright browsers (first time)

```bash
npx playwright install
```

### Run tests

```bash
# All tests, all viewports (headless)
npm run test:e2e

# With UI mode (headed, interactive)
npm run test:e2e:ui

# Show last HTML report
npm run test:e2e:report

# TypeScript typecheck
npm run typecheck
```

### Override target URL

By default tests target `https://dmitry-zorin-qa.vercel.app`. Override via `BASE_URL`:

```bash
BASE_URL=https://staging.example.com npm run test:e2e
```

## CI

GitHub Actions (`.github/workflows/e2e.yml`) runs on:
- **push** to `main`
- **pull_request** to `main`
- **weekly schedule** (Sundays 02:00 UTC)
- **workflow_dispatch** (optional `base_url` input)

Each run executes `npm run typecheck` then `npm run test:e2e`, uploads `playwright-report/` as an artifact, and uploads `test-results/` when failure artifacts are produced.

## Test Environment Strategy

CI and local test runs target the live production deployment (`https://dmitry-zorin-qa.vercel.app`) by default via `BASE_URL`, which is set in `.github/workflows/e2e.yml` and overridable through the `workflow_dispatch` `base_url` input. This ensures production parity on every run. To test against a preview or local build, override `BASE_URL`:

```bash
BASE_URL=https://preview-url.vercel.app npm run test:e2e
```

No `webServer`, `npm run dev`, or `npm run start` is used — this standalone QA repo runs tests directly against the deployed URL.

## Credits

QA skills and patterns in `.cline/skills/` are published under the MIT license:

- `playwright-automation` — POM patterns, accessible locators, test reliability
- `accessibility-testing` — axe-core integration, WCAG scanning
- `ci-cd-integration` — GitHub Actions workflow design
- `test-planning`, `test-case-design`, `test-reliability`, `qa-report-humanizer`

Repository: https://github.com/DmitryZorin/Personal-site_QA  |  SUT: https://dmitry-zorin-qa.vercel.app

## Related Repositories / Ecosystem

This repository is part of a public portfolio testing ecosystem:

- **Live portfolio site (SUT):** https://dmitry-zorin-qa.vercel.app
- **API + Database Integrity suite:** https://github.com/DmitryZorin/Personal-site_api-db-integrity

License: MIT

## Auto-bug on stable production failures (Stage 3)

Failures of tests tagged `@prod-stable` (listed in `tests/config/prod-stable-manifest.json`) that fail after CI retries on the production `BASE_URL` are automatically reported to Jira (project `PS`) by the `triage-jira` job in `.github/workflows/e2e.yml`.

### Behavior
- Runs only on `push`/`schedule` to `main` against the production URL (never `pull_request`, `workflow_dispatch`, or a non-prod `BASE_URL`).
- Creates one Jira bug per eligible failing test (status `New / Triage`), with labels `repo:Personal-site_QA`, `auto-bug`, `tc:<TC-ID>`, `priority:<P0|P1>`, `viewport:<project>`, and `fp:<16-hex fingerprint>`.
- Dedupes by fingerprint: if an open ticket with the same fingerprint exists, it adds an occurrence comment instead of creating a duplicate. Terminal-state tickets (`Done`/`Rejected`/`Won't Fix`) are treated as regressions and spawn a new bug referencing the prior ticket.
- Triage routing is manual: not-a-bug → `Rejected`; fix later → `New / Triage` / backlog; fix now → `To Do` / `In Progress` (agent branch `fix/PS-<ticket>-<slug>`).

### Required GitHub Secrets / Variables (repo Settings → Secrets and variables → Actions)
| Name | Type | Example | Required |
|------|------|---------|----------|
| `JIRA_BASE_URL` | Secret | `https://dmitryzorin.atlassian.net` | yes |
| `JIRA_EMAIL` | Secret | `dmitry@example.com` | yes |
| `JIRA_API_TOKEN` | Secret | Atlassian API token | yes |
| `JIRA_PROJECT_KEY` | Variable | `PS` | yes |
| `JIRA_ISSUE_TYPE` | Variable | `Bug` | yes |
| `JIRA_AUTO_LABELS` | Variable | `repo:Personal-site_QA,auto-bug` | yes |
| `JIRA_DRY_RUN` | Variable | `1` | staging only |

The job is fail-soft: missing secrets or Jira outages emit a `::warning` and exit 0 — they never fail the pipeline. Tokens are never logged.

