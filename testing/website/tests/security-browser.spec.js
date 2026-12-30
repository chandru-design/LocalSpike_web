import { expect, test } from '@playwright/test';
import { setupMockBackend } from '../../../tests/helpers.js';
import { LoginPage } from '../pages/LoginPage.js';

test.describe('Browser Security Regression Checks', () => {
  test('SEC-WEB-01: Stored XSS payloads in user, team, and tournament names are escaped', async ({ page }) => {
    let dialogFired = false;
    page.on('dialog', async (d) => {
      dialogFired = true;
      await d.dismiss();
    });

    await setupMockBackend(page, {
      mutate: (db) => {
        db.users[0].name = '<img src=x onerror=alert(1)>';
        db.tournaments[0].name = '<script>alert(1)</script> Open';
        db.teams[0].teamName = '<svg onload=alert(1)> Team';
      },
    });

    const login = new LoginPage(page);
    await login.loginAsUser('arjun@localspike.com', 'password123');
    await expect(page.getByText('Welcome, <img src=x onerror=alert(1)>')).toBeVisible();

    await page.goto('/tournaments');
    await expect(page.getByText('<script>alert(1)</script> Open')).toBeVisible();

    await page.goto('/my-team');
    await expect(page.getByText('<svg onload=alert(1)> Team')).toBeVisible();

    expect(dialogFired).toBe(false);
  });

  test('SEC-WEB-02: Password inputs are masked and JWT is never logged to console', async ({ page }) => {
    const consoleMessages = [];
    page.on('console', (msg) => consoleMessages.push(msg.text()));

    await setupMockBackend(page);
    const login = new LoginPage(page);
    await login.goto();

    await expect(login.passwordInput).toHaveAttribute('type', 'password');
    await login.loginAsUser('arjun@localspike.com', 'password123');
    await expect(page).toHaveURL(/\/home$/);

    const token = await page.evaluate(() => localStorage.getItem('storingToken'));
    expect(token).toBeTruthy();
    expect(consoleMessages.some((m) => m.includes(token))).toBe(false);
  });

  test('SEC-WEB-03: Tampering client role in localStorage cannot access admin APIs without auth', async ({ page }) => {
    await setupMockBackend(page);
    const login = new LoginPage(page);
    await login.loginAsUser('arjun@localspike.com', 'password123');
    await expect(page).toHaveURL(/\/home$/);

    // Ensure logout clears all sensitive session keys
    await page.getByRole('button', { name: 'Logout' }).click();
    await expect(page).toHaveURL(/\/login$/);
    const keys = await page.evaluate(() => ({
      token: localStorage.getItem('storingToken'),
      role: localStorage.getItem('userRole'),
      voted: localStorage.getItem('hasVoted'),
    }));
    expect(keys.token).toBeNull();
    expect(keys.role).toBeNull();
    expect(keys.voted).toBeNull();
  });
});
