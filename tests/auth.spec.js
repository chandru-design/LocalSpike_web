import { expect, test } from '@playwright/test';
import { loginAsAdmin, loginAsUser, setupMockBackend } from './helpers';

test.describe('Authentication, Splash & Route Guards', () => {
  test('AUTH-01: Splash redirects to /login when logged out (auto & click)', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Local Spike' })).toBeVisible();
    await expect(page).toHaveURL(/\/login$/, { timeout: 5000 });

    await page.goto('/');
    await page.getByRole('heading', { name: 'Local Spike' }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('AUTH-02: Splash redirects to /home for user and /admin for admin', async ({ page }) => {
    await setupMockBackend(page);
    await loginAsUser(page);
    await page.goto('/');
    await expect(page).toHaveURL(/\/home$/, { timeout: 5000 });

    await page.evaluate(() => localStorage.clear());
    await loginAsAdmin(page);
    await page.goto('/');
    await expect(page).toHaveURL(/\/admin$/, { timeout: 5000 });
  });

  test('AUTH-03: Unauthenticated users are redirected to /login from protected routes', async ({ page }) => {
    for (const path of ['/home', '/tournaments', '/my-team', '/profile', '/admin', '/admin/matches']) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login$/);
    }
  });

  test('AUTH-04: Standard user cannot access admin routes', async ({ page }) => {
    await setupMockBackend(page);
    await loginAsUser(page);

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/home$/);

    await page.goto('/admin/matches');
    await expect(page).toHaveURL(/\/home$/);
  });

  test('AUTH-05: Login form validation', async ({ page }) => {
    await page.goto('/login');

    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByText('Invalid email address')).toBeVisible();
    await expect(page.getByText('Password cannot be empty')).toBeVisible();

    await page.locator('#login-email').fill('not-an-email');
    await page.locator('#login-password').fill('secret');
    await page.getByRole('button', { name: 'Sign In' }).click();
    const isInvalidEmail = await page.locator('#login-email').evaluate((el) => !el.validity.valid);
    expect(isInvalidEmail).toBe(true);
  });

  test('AUTH-06: Password visibility toggle', async ({ page }) => {
    await page.goto('/login');
    const passwordInput = page.locator('#login-password');
    await expect(passwordInput).toHaveAttribute('type', 'password');

    await page.getByRole('button', { name: 'Toggle password visibility' }).click();
    await expect(passwordInput).toHaveAttribute('type', 'text');

    await page.getByRole('button', { name: 'Toggle password visibility' }).click();
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('AUTH-07: User login navigates to /home and saves token', async ({ page }) => {
    await setupMockBackend(page);
    await loginAsUser(page);
    await expect(page.getByText('User Login Successful')).toBeVisible();
    await expect(page.getByText('Welcome, Arjun Kumar')).toBeVisible();
  });

  test('AUTH-08: Admin login navigates to /admin', async ({ page }) => {
    await setupMockBackend(page);
    await loginAsAdmin(page);
    await expect(page.getByText('Admin Login Successful')).toBeVisible();
  });

  test('AUTH-09: Invalid user credentials show backend error', async ({ page }) => {
    await setupMockBackend(page);
    await page.goto('/login');
    await page.locator('#login-email').fill('arjun@localspike.com');
    await page.locator('#login-password').fill('wrong-password');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page.getByText('User not found').first()).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('AUTH-10: Forgot Password validation and successful reset', async ({ page }) => {
    await setupMockBackend(page);
    await page.goto('/login');
    await page.getByRole('button', { name: 'Forgot Password?' }).click();

    const modal = page.locator('.modal-card');
    await expect(modal.getByRole('heading', { name: 'Forgot Password' })).toBeVisible();

    const inputs = modal.locator('input');
    await inputs.nth(0).fill('arjun@localspike.com');
    await inputs.nth(1).fill('newpass123');
    await inputs.nth(2).fill('different123');
    await modal.getByRole('button', { name: 'Submit' }).click();
    await expect(modal.getByText('Passwords do not match')).toBeVisible();

    await inputs.nth(2).fill('newpass123');
    await modal.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByText('Password reset successful')).toBeVisible();
    await expect(modal).toBeHidden();

    await loginAsUser(page, 'arjun@localspike.com', 'newpass123');
  });

  test('AUTH-11: Backend offline shows error with no demo fallback', async ({ page }) => {
    await page.route('**/api/user/login', (route) =>
      route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Backend server is not reachable' }),
      })
    );

    await page.goto('/login');
    await page.locator('#login-email').fill('arjun@localspike.com');
    await page.locator('#login-password').fill('password123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page.getByText('Backend server is not reachable').first()).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('button', { name: /Demo User/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Mode:/i })).toHaveCount(0);
  });

  test('AUTH-12: Logout clears session and blocks protected routes', async ({ page }) => {
    await setupMockBackend(page);
    await loginAsUser(page);

    await page.getByRole('button', { name: 'Logout' }).click();
    await expect(page).toHaveURL(/\/login$/);

    const token = await page.evaluate(() => localStorage.getItem('storingToken'));
    expect(token).toBeNull();

    await page.goto('/home');
    await expect(page).toHaveURL(/\/login$/);
  });
});
