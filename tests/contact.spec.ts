import { test, expect } from './fixtures/test-base';
import { HomePage } from './fixtures/page-objects/HomePage';

test('TC-017: Contact block renders (CV button + contact details)', async ({
  page,
  expectNoConsoleErrors,
  expectNoNetworkErrors,
}) => {
  const home = new HomePage(page);

  await test.step('navigate to homepage and scroll to #contact', async () => {
    await home.goto();
    await home.section('contact').scrollIntoViewIfNeeded();
  });

  await test.step('assert contact block renders with CV button and details', async () => {
    const contactSection = home.section('contact');
    await expect(contactSection).toBeVisible();

    // CV download button in contact block
    await expect(page.getByRole('link', { name: /Download CV/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Download CV/ })).toHaveAttribute(
      'href',
      '/CV_Dmitry_Zorin_QA_Engineer.pdf',
    );
    await expect(page.getByRole('link', { name: /Download CV/ })).toHaveAttribute('download');

    // Contact details
    await expect(contactSection).toContainText('Ramat Gan');
    await expect(contactSection).toContainText('+972');
    await expect(contactSection).toContainText('zorindmitriy13@gmail.com');

    // Role statement
    await expect(contactSection).toContainText('Open to QA Engineer roles');
  });

  await test.step('assert console and network health', async () => {
    expectNoConsoleErrors();
    expectNoNetworkErrors();
  });
});
