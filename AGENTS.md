# Agent Instructions — Personal-site_QA

## 1. Repository Role & Scope
- This is a **standalone public E2E & Accessibility test repository** for the deployed portfolio website: `https://dmitry-zorin-qa.vercel.app`.
- Do NOT add Next.js application source code or local `webServer` startup commands here; all tests target the deployed URL via `BASE_URL` (defaulting to `https://dmitry-zorin-qa.vercel.app`).

## 2. Skills & QA Standards
- Always leverage the specialized QA skills in `.cline/skills/` (`playwright-automation`, `accessibility-testing`, `test-reliability`, `ci-cd-integration`, `test-planning`, `qa-report-humanizer`) and project context in `.agents/qa-project-context.md`.
- Preserve open-source MIT license and author metadata headers inside `.cline/skills/*/SKILL.md`.
- Keep `docs/qa/TEST_PLAN.md` and `docs/qa/TEST_CASES.md` synchronized with any changes in `tests/`.

## 3. Session & Workflow Hygiene
- **One session = one narrow step:** Keep tasks focused (e.g., config/CI update, adding 1–2 specs, or fixing a failing selector) so context stays lean and predictable.
- **Fail-fast recovery via Git & fresh sessions:** If a session hangs, loops, or hits provider errors, do not force-recover a bloated chat history. Check `git status`, reset unwanted uncommitted changes cleanly if needed, and start a fresh session scoped strictly to that single step using repository files as the source of truth.
- **Clean checkpoints:** Run `npm run typecheck` and `npm run test:e2e` before committing completed work.