import { test, expect } from './fixtures/test-base';

/**
 * PS-36 — Wave 3 Batch 1: Security hardening (TC-040–TC-042).
 *
 * Live HTTP header probes, mixed-content / URI-scheme scans, and an XSS canary
 * against the deployed SUT (https://dmitry-zorin-qa.vercel.app). No live external
 * requests; no XSS execution; canary is a fixed benign constant asserted against
 * the rendered page only.
 *
 * Header probes use page.request.fetch() per the TC-005 / TC-013 pattern.
 * Fixtures: expectNoConsoleErrors(), expectNoNetworkErrors() (tests/fixtures/test-base.ts).
 *
 * Observed live SUT headers (2026-12-23, read-only HEAD):
 *   GET /        -> 200, text/html; charset=utf-8, strict-transport-security:
 *                   max-age=63072000; includeSubDomains; preload (~2 years),
 *                   content-disposition: inline
 *   GET CV pdf   -> 200, application/pdf, content-disposition: inline,
 *                   strict-transport-security present
 *   Absent: content-security-policy, x-frame-options, x-content-type-options,
 *           referrer-policy, permissions-policy, x-xss-protection
 *   -> Conditional ("safe when present") assertions keep CI green today;
 *      strengthen to presence-asserts only after the site adds them.
 */

const CV_URL = '/CV_Dmitry_Zorin_QA_Engineer.pdf';
const HSTS_MIN_MAX_AGE = 31_536_000; // >= 1 year

test('TC-040: live HTTP transport and response headers', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  await test.step('GET / — 200 over HTTPS, HTML content-type, HSTS present', async () => {
    const res = await page.request.fetch('/');
    expect(res.status()).toBe(200);
    expect(new URL(res.url()).protocol).toBe('https:');
    expect(res.headers()['content-type']).toContain('text/html');

    const hsts = res.headers()['strict-transport-security'];
    expect(hsts).toBeTruthy();
    const maxAgeMatch = hsts.match(/max-age=\s*(\d+)/);
    expect(maxAgeMatch).not.toBeNull();
    expect(parseInt(maxAgeMatch![1], 10)).toBeGreaterThanOrEqual(HSTS_MIN_MAX_AGE);
    expect(hsts).toContain('includeSubDomains');
  });

  await test.step('GET CV PDF — 200, application/pdf, inline disposition, HSTS', async () => {
    const res = await page.request.fetch(CV_URL);
    expect(res.status()).toBe(200);
    expect(new URL(res.url()).protocol).toBe('https:');
    expect(res.headers()['content-type']).toContain('application/pdf');
    expect(res.headers()['content-disposition']).toContain('inline'); // matches TC-005 observed behavior
    expect(res.headers()['strict-transport-security']).toBeTruthy();
  });

  await test.step('Defense-in-depth headers — safe values when present', async () => {
    const res = await page.request.fetch('/');
    const h = res.headers();

    const csp = h['content-security-policy'];
    const xfo = h['x-frame-options'];
    const xcto = h['x-content-type-options'];

    if (csp) expect(csp).not.toContain('unsafe-inline');
    if (xfo) expect(['DENY', 'SAMEORIGIN']).toContain(xfo);
    if (xcto) expect(xcto).toBe('nosniff');

    // Observed NOT set 2026-12-23 (site-side hardening backlog, not CI-blocking):
    // content-security-policy, x-frame-options, x-content-type-options,
    // referrer-policy, permissions-policy
  });

  await test.step('Console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});

test('TC-041: no mixed content — https URI schemes only', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const insecureRequests: string[] = [];
  page.on('request', (req) => {
    if (new URL(req.url()).protocol === 'http:') insecureRequests.push(req.url());
  });

  await test.step('homepage loads over HTTPS', async () => {
    await page.goto('/');
    expect(new URL(page.url()).protocol).toBe('https:');
    await page.waitForLoadState('domcontentloaded'); // no arbitrary sleeps
  });

  await test.step('zero http:// requests (no mixed content)', async () => {
    expect(insecureRequests, 'Mixed-content requests detected').toEqual([]);
  });

  await test.step('no http:// in resource attributes', async () => {
    const count = await page.locator(
      'a[href^="http://"], script[src^="http://"], img[src^="http://"], link[href^="http://"], iframe[src^="http://"]'
    ).count();
    expect(count).toBe(0);
  });

  await test.step('no javascript: / vbscript: / data: hrefs (XSS URI schemes)', async () => {
    const count = await page.locator(
      'a[href^="javascript:"], a[href^="vbscript:"], a[href^="data:"]'
    ).count();
    expect(count).toBe(0);
  });

  await test.step('defense-in-depth: CSP upgrade-insecure-requests when CSP present', async () => {
    const res = await page.request.fetch('/');
    const csp = res.headers()['content-security-policy'];
    if (csp) expect(csp).toContain('upgrade-insecure-requests');
  });

  await test.step('Console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});

test('TC-042: XSS canary — reflected input never executable', async ({
  page,
  expectNoConsoleErrors,
}) => {
  const canary = '<svg onload=PS36_CANARY>';

  await test.step('navigate with canary in query string', async () => {
    await page.goto(`/?ps36-canary=${encodeURIComponent(canary)}`);
  });

  await test.step('page loads cleanly', async () => {
    expectNoConsoleErrors();
  });

  await test.step('canary not reflected in executable context', async () => {
    const html = await page.content(); // full document HTML (not innerHTML())
    expect(html).not.toContain(canary); // not raw in markup

    const scriptTexts = await page.locator('script').allTextContents();
    for (const text of scriptTexts) expect(text).not.toContain(canary); // not in any <script>

    const handlers = await page.locator(
      '[onload],[onerror],[onclick],[onmouseover],[onmouseout]'
    ).count();
    expect(handlers).toBe(0); // no event-handler attributes
  });

  await test.step('defense-in-depth: CSP script-src blocks unsafe-inline when CSP present', async () => {
    const res = await page.request.fetch('/');
    const csp = res.headers()['content-security-policy'];
    if (csp) expect(csp).not.toContain('unsafe-inline');
  });
});