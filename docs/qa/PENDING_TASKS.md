# QA Automation — Pending Tasks Tracker

Repository: https://github.com/DmitryZorin/Personal-site_QA
Companion site repo: https://github.com/DmitryZorin/Personal-site (site repo keeps only product/website tasks in `docs/pending-tasks.md`; QA/test-automation tasks live here.)

Concise tracker for deferred QA/test-automation work agreed during sessions. Keep entries current: move completed items out (or mark done with date/commit), and record newly agreed deferrals here instead of relying on chat memory.

Stage key: `e2e` (test-automation work), `later` (no fixed stage yet).

| # | Task | Stage | Why deferred | Completion criteria |
|---|------|-------|--------------|---------------------|
| QT-1 | Phase 3: companion API + Database Integrity testing repo (pytest/requests + SQL or Playwright + DB client) and Projects card link in site repo | e2e | Separate repo; sequenced after Phase 2 (site `PLAN.md` Phase 3). **Prerequisite:** add `api-testing` and `database-testing` skills from `qa-skills` into `.cline/skills/` before starting QT-1/P6. | Companion repo public with schema/architecture README; API→DB assertions pass in CI; portfolio card links to it |

## Moved in from site repo (reference)

- **P5 — Playwright E2E suite**: extracted to this repo and marked complete in site repo `docs/pending-tasks.md` **DONE 2026-12-16 (commit `d002bf7`)**. `@playwright/test`, `playwright.config.ts`, `tests/`, `docs/qa/`, `.cline/skills/`, `.agents/qa-project-context.md`, `.gitignore` copied here; removed from site repo; Playwright deps uninstalled there; `test:e2e*` scripts removed; Projects card href updated to public repo.
- **P6 → QT-1**: see row above; removed from site repo tracker with cross-reference note.

## Rules

- At session start: skim this file and surface a brief summary of open tasks to the owner.
- When a task is newly deferred by agreement: add a row here in the same session/commit.
- When a task completes: remove it or mark it done with date + commit hash; do not leave stale open items.
- `PLAN.md` (site repo) remains the roadmap; this file is the short-lived "what's actually still open" list for QA automation.
