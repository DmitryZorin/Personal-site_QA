/**
 * jira-auto-bug.js — Stage 3 auto-bug creation on stable production E2E failures.
 * Runs in GitHub Actions job `triage-jira` (needs: e2e, if: failure(), continue-on-error).
 * Never fails the pipeline: every Jira call is wrapped in try/catch; on error it emits
 * a ::warning job annotation and exits 0.
 */
'use strict';
const fs = require('fs');
const crypto = require('crypto');
const PROD_BASE_URL = 'https://dmitry-zorin-qa.vercel.app';
const MANIFEST_PATH = 'tests/config/prod-stable-manifest.json';
const RESULTS_PATH = 'test-results/e2e-results.json';
const JIRA_PROJECT_KEY = process.env.JIRA_PROJECT_KEY || 'PS';
const JIRA_ISSUE_TYPE = process.env.JIRA_ISSUE_TYPE || 'Bug';
const JIRA_AUTO_LABELS = (process.env.JIRA_AUTO_LABELS || 'repo:Personal-site_QA,auto-bug').split(',').map((s) => s.trim()).filter(Boolean);
const JIRA_DRY_RUN = process.env.JIRA_DRY_RUN === '1';
const DRY_RUN_LABEL = 'dry-run';
const WARN = (msg) => console.log(`::warning::${msg}`);
const INFO = (msg) => console.log(msg);
function redactToken(text) { if (!text) return text; try { const token = process.env.JIRA_API_TOKEN || ''; if (token) text = text.split(token).join('***REDACTED***'); } catch (_) { } return text; }
function base64(urlencoded) { return Buffer.from(urlencoded).toString('base64'); }
function sha16(text) { return crypto.createHash('sha256').update(text).digest('hex').slice(0, 16); }
function normalizeError(text) {
  if (!text) return '';
  return String(text).replace(/\x1b\[[0-9;]*m/g, '').replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}([.,]\d+)?Z?/g, '<TIMESTAMP>').replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '<UUID>').replace(/pid[=: ]\d+/gi, 'pid=<PID>').replace(/(?::\d{4,5})(?=[\s/,)\]]|$)/g, ':<PORT>').replace(/\/tmp\/[^\s]+/g, '<TMPPATH>').replace(/0x[0-9a-f]{8,16}/gi, '<ADDR>').replace(/[-_][a-z0-9]{6,8}(?=\.)/g, '<RAND>').replace(/\s+/g, ' ').trim();
}
function collectTests(suites, acc = [], filePrefix = '') {
  for (const suite of suites) {
    const file = suite.file || filePrefix;
    if (suite.suites && suite.suites.length) collectTests(suite.suites, acc, file);
    if (suite.specs && suite.specs.length) {
      for (const spec of suite.specs) {
        if (spec.tests && spec.tests.length) {
          // Playwright JSON reporter: spec.title is the test name; tests[] holds
          // per-retry results. Propagate spec title so extractTestId works.
          for (const t of spec.tests) {
            if (!t.title) t.title = spec.title;
            acc.push({ ...t, _file: spec.file || file, _spec: spec.title });
          }
        }
      }
    }
    if (suite.tests && suite.tests.length) {
      for (const t of suite.tests) acc.push({ ...t, _file: file });
    }
  }
  return acc;
}
function finalResult(test) { const results = test.results || []; return results.length ? results[results.length - 1] : null; }
function isFailed(result) { return result && (result.status === 'failed' || result.status === 'timedOut'); }
function extractTestId(title) { const m = String(title).match(/^(TC-\d+)/); return m ? m[1] : null; }
function fingerprint({ testId, spec, project, error }) {
  const message = normalizeError(error && error.message ? error.message : '');
  const type = error && error.name ? error.name : 'Error';
  return sha16(`${testId}|${spec}|${project}|${type}|${message}`);
}
function jiraHeaders() {
  const email = process.env.JIRA_EMAIL || ''; const token = process.env.JIRA_API_TOKEN || '';
  if (!email || !token) throw new Error('Jira credentials not configured');
  return { Authorization: `Basic ${base64(`${email}:${token}`)}`, 'Accept': 'application/json', 'Content-Type': 'application/json' };
}
function jiraBaseUrl() { return (process.env.JIRA_BASE_URL || '').replace(/\/$/, ''); }
async function jiraRequest(path, { method = 'GET', body, retries = 2 } = {}) {
  const base = jiraBaseUrl(); if (!base) throw new Error('JIRA_BASE_URL not set');
  const url = `${base}${path}`; const headers = jiraHeaders(); let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
      if (res.status === 429 && attempt < retries) { await new Promise((r) => setTimeout(r, ((parseInt(res.headers.get('Retry-After') || '2', 10) || 2) * 1000))); continue; }
      return { status: res.status, ok: res.ok, body: await res.text() };
    } catch (err) { lastErr = err; if (attempt < retries) await new Promise((r) => setTimeout(r, 1000 * (attempt + 1))); }
  }
  throw lastErr || new Error(`Jira request failed: ${path}`);
}
async function searchJira(jql) {
  if (JIRA_DRY_RUN) { INFO(`[dry-run] JQL search: ${jql}`); return { issues: [], total: 0, error: null }; }
  try {
    const res = await jiraRequest(`/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&maxResults=5&fields=key,summary,status,labels,created`);
    if (!res.ok) {
      const res2 = await jiraRequest(`/rest/api/3/search?jql=${encodeURIComponent(jql)}&maxResults=5&fields=key,summary,status,labels,created`);
      if (!res2.ok) { WARN(`Jira search failed HTTP ${res2.status}: ${redactToken(res2.body.slice(0, 300))}`); return { issues: [], total: 0, error: `HTTP ${res2.status}` }; }
      return JSON.parse(res2.body);
    }
    return JSON.parse(res.body);
  } catch (err) { WARN(`Jira search error: ${redactToken(err.message)}`); return { issues: [], total: 0, error: err.message }; }
}
async function findExistingByFingerprint(fpLabel) {
  const jql = `project = ${JIRA_PROJECT_KEY} AND labels = "${fpLabel}" ORDER BY created DESC`;
  const result = await searchJira(jql);
  if (result.error) return result;
  const openIssues = (result.issues || []).filter(i => { const st = i.fields?.status?.name || ""; return st !== "Done" && st !== "Rejected" && st !== "Won't Fix"; });
  return { issues: openIssues, total: openIssues.length, error: null };
}
async function findExistingBySummary(testId, viewport) {
  const jql = `project = ${JIRA_PROJECT_KEY} AND summary ~ "${testId}" AND summary ~ "${viewport}" ORDER BY created DESC`;
  const result = await searchJira(jql);
  if (result.error) return result;
  const openIssues = (result.issues || []).filter(i => { const st = i.fields?.status?.name || ""; return st !== "Done" && st !== "Rejected" && st !== "Won't Fix"; });
  return { issues: openIssues, total: openIssues.length, error: null };
}
async function findTerminalByFingerprint(fpLabel) {
  const jql = `project = ${JIRA_PROJECT_KEY} AND labels = "${fpLabel}" ORDER BY created DESC`;
  const result = await searchJira(jql);
  if (result.error) return result;
  const terminalIssues = (result.issues || []).filter(i => { const st = i.fields?.status?.name || ""; return st === "Done" || st === "Rejected" || st === "Won't Fix"; });
  return { issues: terminalIssues, total: terminalIssues.length, error: null };
}
async function createIssue(issue) {
  if (JIRA_DRY_RUN) { INFO('[dry-run] POST /rest/api/3/issue payload:'); INFO(JSON.stringify(issue, null, 2)); return { key: 'DRY-RUN', created: true }; }
  const res = await jiraRequest(`/rest/api/3/issue`, { method: 'POST', body: issue });
  if (!res.ok) throw new Error(`Jira create issue failed HTTP ${res.status}: ${redactToken(res.body.slice(0, 500))}`);
  const created = JSON.parse(res.body); INFO(`Created Jira ticket ${created.key}`);
  return created;
}
async function addComment(issueKey, commentBody) {
  if (JIRA_DRY_RUN) { INFO(`[dry-run] POST /rest/api/3/issue/${issueKey}/comment payload:`); INFO(JSON.stringify(commentBody, null, 2)); return; }
  const res = await jiraRequest(`/rest/api/3/issue/${encodeURIComponent(issueKey)}/comment`, { method: 'POST', body: commentBody });
  if (!res.ok) throw new Error(`Jira add comment failed HTTP ${res.status}: ${redactToken(res.body.slice(0, 500))}`);
  INFO(`Added occurrence comment to ${issueKey}`);
}
function adfText(text) { return { type: 'text', text }; }
// Parse inline markdown (**strong** and `code`) into ADF text nodes with marks
function adfInline(text) {
  const nodes = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push({ type: 'text', text: text.slice(lastIndex, match.index) });
    }
    const m = match[0];
    if (m.startsWith('**') && m.endsWith('**')) {
      nodes.push({ type: 'text', text: m.slice(2, -2), marks: [{ type: 'strong' }] });
    } else if (m.startsWith('`') && m.endsWith('`')) {
      nodes.push({ type: 'text', text: m.slice(1, -1), marks: [{ type: 'code' }] });
    }
    lastIndex = match.index + m.length;
  }
  if (lastIndex < text.length) {
    nodes.push({ type: 'text', text: text.slice(lastIndex) });
  }
  if (nodes.length === 0) {
    nodes.push({ type: 'text', text });
  }
  return nodes;
}
function adfParagraph(text) { return { type: 'paragraph', content: adfInline(text) }; }
function adfHeading(text, level = 2) { return { type: 'heading', attrs: { level }, content: adfInline(text) }; }
function adfBullet(items) { return { type: 'bulletList', content: items.map((item) => ({ type: 'listItem', content: [adfParagraph(item)] })) }; }
function adfCodeBlock(text, language = 'text') { return { type: 'codeBlock', attrs: { language }, content: [adfText(text)] }; }

function errorExcerpt(error) { return (error && error.message ? error.message : 'No error message available').slice(0, 1500); }
function buildDescription({ testId, title, spec, priority, viewport, projectKey, baseUrl, commit, runId, runUrl, error, fingerprint, firstSeen, artifacts }) {
  const errorExcerptText = (error && error.message ? error.message : 'No error message available').slice(0, 1500);
  const stackExcerpt = (error && error.stack ? error.stack : '').slice(0, 2000);
  const viewportProject = viewport === 'mobile-chrome' ? 'mobile-chrome' : viewport === 'mobile-safari' ? 'mobile-safari' : 'chromium-desktop';
  const content = [
    adfParagraph(`Auto-generated by the E2E auto-bug workflow (Stage 3). Triage required before fixing.`),
    adfHeading('Test case'),
    adfBullet([`**Test:** ${testId} — ${title}`, `**Priority:** ${priority}`, `**Spec:** \`${spec}\``, `**Test cases:** https://github.com/DmitryZorin/Personal-site_QA/blob/main/docs/qa/TEST_CASES.md`]),
    adfHeading('Environment'),
    adfBullet([`**Viewport:** ${viewport}`, `**Target:** ${baseUrl} (production)`, `**Commit:** ${commit}`, `**Run:** #${runId}`]),
    adfHeading('Failure'),
    adfParagraph('Normalized error excerpt (timestamps/UIDs stripped):'),
    adfCodeBlock(errorExcerptText),
    adfHeading('Evidence'),
    adfBullet([`**GitHub Actions run:** ${runUrl}`, `**Fingerprint:** \`fp-${fingerprint}\``, `**Artifacts:** download from the Actions run's Artifacts tab — playwright-report/, test-results/.`, artifacts ? `**Trace/screenshot:** ${artifacts}` : 'See Playwright HTML report attachments.']),
    adfHeading('Reproduce locally'),
    adfCodeBlock(`BASE_URL=${baseUrl} npx playwright test ${spec} --project=${viewportProject}`),
    adfHeading('Triage routing (owner decision)'),
    adfBullet([`**Not a bug / flake:** move to \`Rejected\` with a reason comment.`, `**Fix later:** leave in \`New / Triage\` (backlog) or move to \`To Do\`.`, `**Fix now:** move to \`To Do\` / \`In Progress\`; agent creates branch \`fix/${projectKey}-<ticket>-<slug>\` from \`main\`, PR review, then merge.`]),
    adfHeading('History'),
    adfBullet([`**First seen:** ${firstSeen}`, `**Fingerprint label:** fp-${fingerprint}`]),
  ];
  return { type: 'doc', version: 1, content };
}

async function main() {
  const baseUrl = process.env.BASE_URL || PROD_BASE_URL;
  const runUrl = process.env.GITHUB_RUN_URL || '';
  const commit = process.env.GITHUB_SHA || 'local';
  const runId = process.env.GITHUB_RUN_NUMBER || 'local';
  if (baseUrl !== PROD_BASE_URL) { INFO(`Skipping Jira auto-bug: BASE_URL is not production (${baseUrl}).`); return 0; }
  if (!process.env.JIRA_BASE_URL || !process.env.JIRA_EMAIL || !process.env.JIRA_API_TOKEN) { INFO('Skipping Jira auto-bug: Jira secrets not configured (not a failure).'); return 0; }
  INFO(`Jira auto-bug (dry-run=${JIRA_DRY_RUN}) against project ${JIRA_PROJECT_KEY}, run ${runId}`);
  let manifest; try { manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')); } catch (err) { WARN(`Cannot read manifest ${MANIFEST_PATH}: ${err.message}`); return 0; }
  let results; try { results = JSON.parse(fs.readFileSync(RESULTS_PATH, 'utf8')); } catch (err) { WARN(`Cannot read results ${RESULTS_PATH}: ${err.message}`); return 0; }
  const eligible = new Map(); for (const t of manifest.tests || []) eligible.set(t.testId, t);
  const tests = collectTests(results.suites || []);
  const failures = []; for (const t of tests) { const result = finalResult(t); if (!isFailed(result)) continue; const testId = extractTestId(t.title); if (!testId || !eligible.has(testId)) continue; failures.push({ test: t, result, manifestEntry: eligible.get(testId) }); }
  INFO(`Found ${failures.length} eligible @prod-stable failure(s) after retries.`);
  let created = 0; let commented = 0; let skipped = 0;
  for (const { test, result, manifestEntry } of failures) {
    const { testId, title, spec, priority, viewports } = manifestEntry;
    const projectName = test.project?.name || 'unknown';
    const viewport = viewports.includes(projectName) ? projectName : viewports[0];
    const fp = fingerprint({ testId, spec, project: projectName, error: result.error });
    const fpLabel = `fp-${fp}`;
    const attachments = result.attachments || [];
    const artifacts = attachments.map((a) => a.name || a.path).filter(Boolean).join(', ') || '(none in report)';
    let issueKey = null;
    try {
      const openMatch = await findExistingByFingerprint(fpLabel);
      if (openMatch.error) {
        WARN(`Jira search failed for ${testId} (${projectName}): ${openMatch.error}. Skipping ticket creation to avoid duplicates.`);
        skipped++;
        continue;
      }
      if (openMatch.total > 0) {
        issueKey = openMatch.issues[0].key; INFO(`Duplicate found: ${issueKey} (open). Adding occurrence comment.`);
        await addComment(issueKey, { body: { type: 'doc', version: 1, content: [ adfParagraph(`Recurrence of the same failure (fingerprint fp-${fp}).`), adfParagraph(`**Run:** ${runUrl} (commit ${commit})`), adfParagraph(`**Viewport:** ${projectName}`), adfCodeBlock(errorExcerpt(result.error)), adfParagraph(`Previously reported in ${issueKey}.`) ] } });
        commented++; continue;
      }
      const summaryMatch = await findExistingBySummary(testId, viewport);
      if (summaryMatch.error) {
        WARN(`Jira search failed for ${testId} (${projectName}): ${summaryMatch.error}. Skipping ticket creation to avoid duplicates.`);
        skipped++;
        continue;
      }
      if (summaryMatch.total > 0) {
        issueKey = summaryMatch.issues[0].key; INFO(`Duplicate found (summary match): ${issueKey}. Adding occurrence comment.`);
        await addComment(issueKey, { body: { type: 'doc', version: 1, content: [ adfParagraph(`Possible recurrence of ${testId} on ${viewport}.`), adfParagraph(`**Run:** ${runUrl} (commit ${commit})`), adfCodeBlock(errorExcerpt(result.error)) ] } });
        commented++; continue;
      }
      const terminalMatch = await findTerminalByFingerprint(fpLabel);
      if (terminalMatch.error) {
        WARN(`Jira search failed for ${testId} (${projectName}): ${terminalMatch.error}. Skipping ticket creation to avoid duplicates.`);
        skipped++;
        continue;
      }
      const regressionRef = terminalMatch.total > 0 ? terminalMatch.issues[0].key : null;
      const description = buildDescription({ testId, title, spec, priority, viewport, projectKey: JIRA_PROJECT_KEY, baseUrl, commit, runId, runUrl, error: result.error, fingerprint: fp, firstSeen: `${runUrl} (commit ${commit})`, artifacts });
      const labels = [...new Set([...JIRA_AUTO_LABELS, `tc:${testId}`, `priority:${priority}`, `viewport:${viewport}`, fpLabel])];
      const issue = { fields: { project: { key: JIRA_PROJECT_KEY }, issuetype: { name: JIRA_ISSUE_TYPE }, summary: `Auto-bug: ${testId} — ${title} (${viewport})`, description, labels } };
      if (regressionRef) issue.fields.description.content.splice(1, 0, adfParagraph(`**Regression:** this may be a regression of previously closed ticket ${regressionRef}.`));
      const createdIssue = await createIssue(issue); issueKey = createdIssue.key; created++;
    } catch (err) { WARN(`Jira auto-bug skipped for ${testId} (${projectName}): ${redactToken(err.message)}`); skipped++; }
  }
  INFO(`Jira auto-bug summary: created=${created}, commented-on-existing=${commented}, skipped=${skipped}.`);
  return 0;
}
main().then((code) => process.exit(code)).catch((err) => { WARN(`Jira auto-bug top-level error: ${redactToken(err.message)}`); process.exit(0); });





