import type { Page, Locator } from '@playwright/test';

export class FooterPage {
  readonly root: Locator;

  constructor(private readonly page: Page) {
    this.root = page.locator('footer');
  }

  cvLink(): Locator {
    return this.root.getByRole('link', { name: /Download CV/ });
  }

  quickLink(label: string): Locator {
    return this.root.getByRole('link', { name: label });
  }

  githubLink(): Locator {
    return this.root.getByRole('link', { name: 'GitHub' });
  }

  linkedinLink(): Locator {
    return this.root.getByRole('link', { name: 'LinkedIn' });
  }
}
