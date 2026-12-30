import { expect, test } from '@playwright/test';
import { setupMockBackend } from '../../../tests/helpers.js';
import { LoginPage } from '../pages/LoginPage.js';

test.describe('Responsive Design & Accessibility Checks', () => {
  for (const vp of [
    { name: 'Mobile 375x812', width: 375, height: 812 },
    { name: 'Tablet 768x1024', width: 768, height: 1024 },
    { name: 'Desktop 1280x720', width: 1280, height: 720 },
  ]) {
    test(`A11Y-RESP-${vp.width}: Core pages fit without horizontal overflow`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await setupMockBackend(page);
      const login = new LoginPage(page);
      await login.goto();

      for (const checkPath of ['/login', '/signup']) {
        await page.goto(checkPath);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(overflow, `${checkPath} overflowed at ${vp.name}`).toBe(false);
      }

      await login.loginAsUser('arjun@localspike.com', 'password123');
      for (const checkPath of ['/home', '/tournaments', '/matches', '/my-team', '/fan-vote', '/profile']) {
        await page.goto(checkPath);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(overflow, `${checkPath} overflowed at ${vp.name}`).toBe(false);
      }
    });
  }

  test('A11Y-01: Semantics, aria-labels, live toast region, and label associations', async ({ page }) => {
    await setupMockBackend(page);
    const login = new LoginPage(page);
    await login.goto();

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.toast-container')).toHaveAttribute('aria-live', 'polite');
    await expect(page.locator('label[for="login-email"]')).toBeVisible();
    await expect(page.locator('label[for="login-password"]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Toggle password visibility' })).toBeVisible();

    await login.loginAsUser('arjun@localspike.com', 'password123');
    await expect(page.getByRole('button', { name: 'Profile', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();
  });
});
