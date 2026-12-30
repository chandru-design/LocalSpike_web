import { expect, test } from '@playwright/test';
import { TEST_IMAGE_FILE, loginAsAdmin, setupMockBackend } from './helpers';

test.describe('Admin Panel & Management Pages', () => {
  test.beforeEach(async ({ page }) => {
    await setupMockBackend(page);
    await loginAsAdmin(page);
  });

  test('ADM-01: Dashboard displays accurate counts and navigates to list pages', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Total Users.*3/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Total Teams.*3/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Tournaments.*2/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Registered Teams.*1/ })).toBeVisible();

    await page.getByRole('button', { name: /Total Users/ }).click();
    await expect(page).toHaveURL(/\/admin\/users$/);
    await expect(page.getByText('Arjun Kumar')).toBeVisible();
  });

  test('ADM-02: Create Free tournament with validation', async ({ page }) => {
    await page.getByRole('button', { name: 'Create Tournament' }).click();
    const modal = page.locator('.modal-card');

    await modal.getByRole('button', { name: 'Create Tournament' }).click();
    await expect(page.getByText('Please fill all required fields')).toBeVisible();

    await modal.locator('input[type="text"]').first().fill('Katpadi Open Cup');
    await modal.locator('input[type="date"]').fill('2026-01-15');
    await modal.locator('input[type="time"]').fill('14:30');
    await modal.locator('select').nth(0).selectOption('Gandhi Stadium, Vellore');
    await modal.locator('select').nth(1).selectOption('Free');
    await modal.getByRole('button', { name: 'Create Tournament' }).click();

    await expect(page.getByText('Tournament created successfully')).toBeVisible();
    await expect(page.getByText('Katpadi Open Cup')).toBeVisible();
    await expect(page.getByRole('button', { name: /Tournaments.*3/ })).toBeVisible();
  });

  test('ADM-03: Create Paid tournament requires fee and QR code', async ({ page }) => {
    await page.getByRole('button', { name: 'Create Tournament' }).click();
    const modal = page.locator('.modal-card');

    await modal.locator('input[type="text"]').first().fill('Vellore Pro League');
    await modal.locator('input[type="date"]').fill('2026-02-10');
    await modal.locator('input[type="time"]').fill('09:00');
    await modal.locator('select').nth(0).selectOption('VIT Stadium, Vellore');
    await modal.locator('select').nth(1).selectOption('Paid');

    await modal.getByRole('button', { name: 'Create Tournament' }).click();
    await expect(page.getByText('Please enter entry fee')).toBeVisible();

    await modal.locator('input[type="number"]').fill('750');
    await modal.getByRole('button', { name: 'Create Tournament' }).click();
    await expect(page.getByText('Please select a QR code image for Paid tournaments')).toBeVisible();

    await modal.locator('input[type="file"]').setInputFiles(TEST_IMAGE_FILE);
    await expect(modal.locator('img[alt="QR Preview"]')).toBeVisible();
    await modal.getByRole('button', { name: 'Create Tournament' }).click();

    await expect(page.getByText('Tournament created successfully')).toBeVisible();
    await expect(page.getByText('Vellore Pro League')).toBeVisible();
  });

  test('ADM-04: Delete tournament removes card and updates count', async ({ page }) => {
    const card = page.locator('.m3-card', { hasText: 'CMC Community Spike Cup' });
    await card.getByRole('button', { name: 'Delete' }).click();

    await expect(page.getByText('Tournament deleted')).toBeVisible();
    await expect(page.getByText('CMC Community Spike Cup')).toBeHidden();
    await expect(page.getByRole('button', { name: /Tournaments.*1/ })).toBeVisible();
  });

  test('ADM-05 & ADM-06: Schedule match and update score to Completed / Draw', async ({ page }) => {
    await page.getByRole('button', { name: 'Match Management' }).click();
    await expect(page).toHaveURL(/\/admin\/matches$/);

    await page.getByRole('button', { name: 'Fix New Match' }).click();
    const fixModal = page.locator('.modal-card');
    await fixModal.getByRole('button', { name: 'Schedule Match' }).click();
    await expect(page.getByText('Please fill all fields')).toBeVisible();

    await fixModal.locator('select').nth(0).selectOption('CMC Community Spike Cup');
    await fixModal.locator('select').nth(1).selectOption('Vellore Warriors');
    await fixModal.locator('select').nth(2).selectOption('Salem Blockers');
    await fixModal.locator('select').nth(3).selectOption('Upcoming');
    await fixModal.getByRole('button', { name: 'Schedule Match' }).click();

    await expect(page.getByText('Match scheduled')).toBeVisible();
    const newMatchCard = page.locator('.m3-card', { hasText: 'Vellore Warriors' }).filter({ hasText: 'Salem Blockers' });
    await expect(newMatchCard).toBeVisible();

    await newMatchCard.getByRole('button', { name: 'Update Score / Status' }).click();
    const editModal = page.locator('.modal-card');
    await editModal.locator('select').selectOption('Completed');
    await editModal.locator('input[type="number"]').nth(0).fill('2');
    await editModal.locator('input[type="number"]').nth(1).fill('2');
    await editModal.getByRole('button', { name: 'Update' }).click();

    await expect(page.getByText('Updated successfully')).toBeVisible();
    await expect(newMatchCard.getByText('2 - 2')).toBeVisible();
    await expect(newMatchCard.getByText('Winner: Draw')).toBeVisible();
    await expect(newMatchCard.getByText('COMPLETED')).toBeVisible();
  });

  test('ADM-07: Admin list pages render records and tournament details', async ({ page }) => {
    await page.goto('/admin/teams');
    await expect(page.getByText('Vellore Warriors')).toBeVisible();
    await expect(page.getByText('Karthik Raj').first()).toBeVisible();

    await page.goto('/admin/registered-teams');
    await expect(page.getByText('Registered Teams (1)')).toBeVisible();
    await expect(page.getByText('Registered by: Karthik Raj')).toBeVisible();

    await page.goto('/admin/tournaments');
    await expect(page.getByText('All Tournaments (2)')).toBeVisible();
    await page.locator('.m3-card', { hasText: 'Vellore Summer Championship 2025' }).click();
    await expect(page).toHaveURL(/\/admin\/tournaments\/details$/);
    await expect(page.getByText('₹500')).toBeVisible();
    await expect(page.getByText('₹15,000 + Trophy')).toBeVisible();
  });
});
