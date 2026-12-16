import type { Page, Locator } from '@playwright/test';

export class NavPage {
  readonly root: Locator;
  readonly cvButton: Locator;
  readonly githubLink: Locator;
  readonly linkedinLink: Locator;
  readonly toggleMenuButton: Locator;

  constructor(private readonly page: Page) {
    this.root = page.locator('header');
    this.cvButton = this.root.getByRole('link', { name: 'CV' });
    this.githubLink = this.root.getByLabel('GitHub profile');
    this.linkedinLink = this.root.getByLabel('LinkedIn profile');
    this.toggleMenuButton = this.root.getByRole('button', { name: 'Toggle menu' });
  }

  navLink(label: string): Locator {
    return this.root.getByRole('link', { name: label });
  }

  // The mobile drawer is rendered as a second <nav> inside <header> only when
  // open. Scoping link lookups to it avoids matching the hidden desktop nav.
  drawerLink(label: string): Locator {
    return this.page.locator('header nav').last().getByRole('link', { name: label });
  }

  async openMobileMenu(): Promise<void> {
    await this.toggleMenuButton.click();
  }
}
