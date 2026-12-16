import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';

test('TC-001: Homepage loads without errors', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);

  await test.step('navigate to homepage', async () => {
    await home.goto();
  });

  await test.step('assert five main sections render', async () => {
    await expect(home.section('about')).toBeVisible();
    await expect(home.section('expertise')).toBeVisible();
    await expect(home.section('career')).toBeVisible();
    await expect(home.section('projects')).toBeVisible();
    await expect(home.section('contact')).toBeVisible();
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
