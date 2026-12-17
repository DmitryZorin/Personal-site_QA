import type { Page, Locator } from '@playwright/test';

export class HomePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await this.page.waitForLoadState('domcontentloaded');
  }

  // Section IDs are the anchor targets defined in the components; locating by
  // id is the correct, stable signal for scroll-to-section navigation.
  section(id: string): Locator {
    return this.page.locator(`#${id}`);
  }

  // Hero Stats cards: four bordered cards in the #top hero grid. The deployed
  // DOM has no data-testid/ID on them, so they are located by their shared
  // `clip-tag` class scoped to the hero section.
  statsCards(): Locator {
    return this.page.locator('section#top').locator('div.clip-tag');
  }
}
