import { test as base, type Page, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

type ConsoleError = { type: string; text: string };

type TestBaseFixtures = {
  expectNoConsoleErrors: () => void;
  expectNoNetworkErrors: () => void;
  axe: () => AxeBuilder;
};

export const test = base.extend<TestBaseFixtures>({
  expectNoConsoleErrors: async ({ page }: { page: Page }, use) => {
    const consoleErrors: ConsoleError[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push({ type: 'console.error', text: msg.text() });
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await use(() => {
      expect(consoleErrors, 'Unexpected console.error messages').toEqual([]);
      expect(pageErrors, 'Unexpected uncaught page exceptions').toEqual([]);
    });
  },

  expectNoNetworkErrors: async ({ page }: { page: Page }, use) => {
    const failedResponses: string[] = [];
    const pageOrigin = new URL(page.url()).origin;

    page.on('response', (response) => {
      if (
        new URL(response.url()).origin === pageOrigin &&
        response.status() >= 400
      ) {
        failedResponses.push(`${response.status()} ${response.url()}`);
      }
    });

    await use(() => {
      expect(
        failedResponses,
        'Unexpected failed same-origin network responses (4xx/5xx)',
      ).toEqual([]);
    });
  },

  axe: async ({ page }: { page: Page }, use) => {
    await use(() => new AxeBuilder({ page }));
  },
});

// Enforce prefers-reduced-motion before every test so reveal animations
// resolve immediately and tests are not timing-dependent on IntersectionObserver.
test.beforeEach(async ({ page }: { page: Page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

export { expect } from '@playwright/test';

