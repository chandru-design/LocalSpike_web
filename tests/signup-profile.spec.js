import { expect, test } from '@playwright/test';
import { TEST_IMAGE_FILE, loginAsUser, setupMockBackend } from './helpers';

test.describe('Sign Up, Home & Profile', () => {
  test.beforeEach(async ({ page }) => {
    await setupMockBackend(page);
  });

  test('REG-01: Sign up validation for required fields and invalid age', async ({ page }) => {
    await page.goto('/signup');
    await page.getByRole('button', { name: 'Sign Up' }).click();

    await expect(page.getByText('Invalid email address')).toBeVisible();
    await expect(page.getByText('Password cannot be empty')).toBeVisible();
    await expect(page.getByText('Full name cannot be empty')).toBeVisible();
    await expect(page.getByText('Invalid age')).toBeVisible();

    await page.getByPlaceholder('Email').fill('newplayer@localspike.com');
    await page.getByPlaceholder('Password').fill('pass1234');
    await page.getByPlaceholder('Full Name').fill('New Player');
    await page.getByPlaceholder('Age').fill('0');
    await page.getByRole('button', { name: 'Sign Up' }).click();
    await expect(page.getByText('Invalid age')).toBeVisible();
  });

  test('REG-02: Valid registration creates user and allows login', async ({ page }) => {
    await page.goto('/signup');
    await page.getByPlaceholder('Email').fill('meera@localspike.com');
    await page.getByPlaceholder('Password').fill('meera123');
    await page.getByPlaceholder('Full Name').fill('Meera Nair');
    await page.getByPlaceholder('Age').fill('23');
    await page.getByRole('button', { name: 'Sign Up' }).click();

    await expect(page.getByText('Registration Successful')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);

    await loginAsUser(page, 'meera@localspike.com', 'meera123');
    await expect(page.getByText('Welcome, Meera Nair')).toBeVisible();
  });

  test('REG-03: Duplicate email registration is rejected', async ({ page }) => {
    await page.goto('/signup');
    await page.getByPlaceholder('Email').fill('arjun@localspike.com');
    await page.getByPlaceholder('Password').fill('password123');
    await page.getByPlaceholder('Full Name').fill('Duplicate User');
    await page.getByPlaceholder('Age').fill('25');
    await page.getByRole('button', { name: 'Sign Up' }).click();

    await expect(page.getByText('User already exists')).toBeVisible();
    await expect(page).toHaveURL(/\/signup$/);
  });

  test('HOME-01: Home dashboard displays welcome header and 6 module cards', async ({ page }) => {
    await loginAsUser(page);

    for (const label of ['Tournaments', 'Matches', 'My Team', 'Fan Voting', 'Gallery', 'Subscribe']) {
      await expect(page.getByRole('button', { name: label })).toBeVisible();
    }

    await page.getByRole('button', { name: 'Tournaments' }).click();
    await expect(page).toHaveURL(/\/tournaments$/);
  });

  test('PROF-01: Profile shows user and team summary', async ({ page }) => {
    await loginAsUser(page);
    await page.getByRole('button', { name: 'Profile', exact: true }).click();
    await expect(page).toHaveURL(/\/profile$/);

    await expect(page.getByText('My Profile')).toBeVisible();
    await expect(page.getByText('Arjun Kumar', { exact: true })).toBeVisible();
    await expect(page.getByText('arjun@localspike.com')).toBeVisible();
    await expect(page.getByText('No Team').first()).toBeVisible();
    await expect(page.getByText('Total Members').locator('..')).toContainText('0');
  });

  test('PROF-02: Profile image upload persists across reload', async ({ page }) => {
    await loginAsUser(page);
    await page.goto('/profile');

    await page.locator('input[type="file"]').setInputFiles(TEST_IMAGE_FILE);
    await expect(page.getByText('Profile image updated')).toBeVisible();
    await expect(page.locator('img[alt="Arjun Kumar"]')).toBeVisible();

    await page.reload();
    await expect(page.locator('img[alt="Arjun Kumar"]')).toBeVisible();
  });

  test('PROF-03: Edit profile validates input and saves changes', async ({ page }) => {
    await loginAsUser(page);
    await page.goto('/profile');
    await page.getByRole('button', { name: 'Edit' }).click();
    await expect(page).toHaveURL(/\/profile\/edit$/);

    const nameInput = page.locator('input[type="text"]');
    const ageInput = page.locator('input[type="number"]');

    await nameInput.fill('');
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Fields cannot be empty')).toBeVisible();

    await nameInput.fill('Arjun K');
    await ageInput.fill('0');
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Please enter a valid age')).toBeVisible();

    await ageInput.fill('24');
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page).toHaveURL(/\/profile$/);
    await expect(page.getByText('Arjun K', { exact: true })).toBeVisible();
    await expect(page.getByText('24', { exact: true })).toBeVisible();
  });
});
