import type { Page, Locator } from '@playwright/test';

export class ExpertisePage {
  readonly root: Locator;
  readonly tablist: Locator;

  constructor(private readonly page: Page) {
    this.root = page.locator('#expertise');
    this.tablist = this.root.getByRole('tablist', { name: 'Expertise areas' });
  }

  tab(label: string): Locator {
    return this.root.getByRole('tab', { name: label });
  }

  tabs(): Locator {
    return this.root.getByRole('tab');
  }

  activeTab(): Locator {
    return this.root.getByRole('tab', { selected: true });
  }

  panelHeading(): Locator {
    return this.root.locator('h3').first();
  }

  panelPoints(): Locator {
    return this.root.getByRole('listitem');
  }
}
