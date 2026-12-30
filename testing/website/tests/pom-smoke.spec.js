import { expect, test } from '@playwright/test';
import { setupMockBackend } from '../../../tests/helpers.js';
import { AdminPanelPage, HomePage, TournamentsPage } from '../pages/AppPages.js';
import { LoginPage } from '../pages/LoginPage.js';

test.describe('POM Website End-to-End Smoke Suite', () => {
  test('WEB-POM-01: User login, dashboard navigation, and tournament view', async ({ page }) => {
    await setupMockBackend(page);
    const login = new LoginPage(page);
    const home = new HomePage(page);
    const tournaments = new TournamentsPage(page);

    await login.loginAsUser('arjun@localspike.com', 'password123');
    await expect(page).toHaveURL(/\/home$/);
    await expect(page.getByText('Welcome, Arjun Kumar')).toBeVisible();

    await home.moduleCard('Tournaments').click();
    await expect(page).toHaveURL(/\/tournaments$/);
    await expect(tournaments.card('Vellore Summer Championship 2025')).toBeVisible();
  });

  test('WEB-POM-02: Admin login, stat cards, and Match Management access', async ({ page }) => {
    await setupMockBackend(page);
    const login = new LoginPage(page);
    const admin = new AdminPanelPage(page);

    await login.loginAsAdmin('admin@localspike.com', 'admin123');
    await expect(page).toHaveURL(/\/admin$/);
    await expect(admin.statCard('Total Users')).toContainText('3');
    await expect(admin.statCard('Tournaments')).toContainText('2');

    await admin.matchManagementBtn.click();
    await expect(page).toHaveURL(/\/admin\/matches$/);
  });

  test('WEB-POM-03: Unknown wildcard route redirects to / then /login', async ({ page }) => {
    await page.goto('/does-not-exist');
    await expect(page).toHaveURL(/\/login$/, { timeout: 5000 });
  });
});
