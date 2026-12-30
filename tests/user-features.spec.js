import { expect, test } from '@playwright/test';
import { TEST_IMAGE_FILE, loginAsUser, setupMockBackend } from './helpers';

test.describe('User Features (Tournaments, Matches, Teams, Vote, Gallery, Subscription)', () => {
  test.beforeEach(async ({ page }) => {
    await setupMockBackend(page);
    await loginAsUser(page);
  });

  test('TOUR-01: Tournaments list renders seeded tournaments', async ({ page }) => {
    await page.goto('/tournaments');
    await expect(page.getByText('Vellore Summer Championship 2025')).toBeVisible();
    await expect(page.getByText('CMC Community Spike Cup')).toBeVisible();
    await expect(page.getByText('12/20/2025')).toBeVisible();
    await expect(page.getByText('1 teams registered')).toBeVisible();
    await expect(page.getByText('0 teams registered')).toBeVisible();
  });

  test('TOUR-02 & TOUR-05: Free tournament registration succeeds and click shows team toast', async ({ page }) => {
    await page.goto('/tournaments');
    const freeCard = page.locator('.m3-card', { hasText: 'CMC Community Spike Cup' });
    await freeCard.getByRole('button', { name: 'Register Team' }).click();

    const modal = page.locator('.modal-card');
    await modal.getByPlaceholder('Enter Team Name').fill('Arjun Spikers');
    await modal.getByRole('button', { name: 'Confirm Registration' }).click();

    await expect(page.getByText('Registration request sent successfully')).toBeVisible();
    await expect(freeCard.getByText('Registered', { exact: true })).toBeVisible();
    await expect(freeCard.getByText('1 teams registered')).toBeVisible();

    await freeCard.click();
    await expect(page.getByText('Your Registered Team: Arjun Spikers')).toBeVisible();
  });

  test('TOUR-03 & TOUR-04: Paid tournament requires screenshot and registers successfully', async ({ page }) => {
    await page.goto('/tournaments');
    const paidCard = page.locator('.m3-card', { hasText: 'Vellore Summer Championship 2025' });
    await paidCard.getByRole('button', { name: 'Register Team' }).click();

    const modal = page.locator('.modal-card');
    await expect(modal.getByText('Registration Fee: ₹500')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'Download QR Code' })).toBeVisible();

    await modal.getByPlaceholder('Enter Team Name').fill('Vellore Aces');
    await modal.getByRole('button', { name: 'Confirm Registration' }).click();
    await expect(page.getByText('Please upload payment screenshot for Paid tournaments')).toBeVisible();

    await modal.locator('input[type="file"]').setInputFiles(TEST_IMAGE_FILE);
    await expect(modal.getByText('test-image.png')).toBeVisible();
    await modal.getByRole('button', { name: 'Confirm Registration' }).click();

    await expect(page.getByText('Registration request sent successfully')).toBeVisible();
    await expect(paidCard.getByText('Registered', { exact: true })).toBeVisible();
    await expect(paidCard.getByText('2 teams registered')).toBeVisible();
  });

  test('TOUR-06: Tournament details page renders info and win possibility bars', async ({ page, context }) => {
    await page.goto('/tournaments');
    const card = page.locator('.m3-card', { hasText: 'Vellore Summer Championship 2025' });
    await card.getByRole('button', { name: 'Details' }).click();

    await expect(page).toHaveURL(/\/tournaments\/details$/);
    await expect(page.getByText('Vellore Summer Championship 2025')).toBeVisible();
    await expect(page.getByText('Win Possibility')).toBeVisible();
    await expect(page.locator('.progress-track')).toHaveCount(5);

    await page.reload();
    await expect(page.getByText('Vellore Summer Championship 2025')).toBeVisible();

    const freshPage = await context.newPage();
    await freshPage.goto('/tournaments/details');
    await expect(freshPage.getByText('Tournament details unavailable.')).toBeVisible();
    await freshPage.close();
  });

  test('TOUR-07: Payment modal cancel resets inputs on reopen', async ({ page }) => {
    await page.goto('/tournaments');
    const freeCard = page.locator('.m3-card', { hasText: 'CMC Community Spike Cup' });
    await freeCard.getByRole('button', { name: 'Register Team' }).click();

    const modal = page.locator('.modal-card');
    await modal.getByPlaceholder('Enter Team Name').fill('Temp Team');
    await modal.getByRole('button', { name: 'Cancel' }).click();
    await expect(modal).toBeHidden();

    await freeCard.getByRole('button', { name: 'Register Team' }).click();
    await expect(page.locator('.modal-card').getByPlaceholder('Enter Team Name')).toHaveValue('');
  });

  test('MAT-01/02/03: Matches filter tabs, upcoming prediction, and completed winner', async ({ page }) => {
    await page.goto('/matches');

    await expect(page.getByText('Winning Possibility: Vellore Warriors')).toBeVisible();
    await expect(page.getByText('3 - 1')).toBeVisible();
    await expect(page.getByText('Winner: Salem Blockers')).toBeVisible();

    await page.getByRole('button', { name: 'Upcoming' }).click();
    await expect(page.getByText('Winning Possibility: Vellore Warriors')).toBeVisible();
    await expect(page.getByText('3 - 1')).toBeHidden();

    await page.getByRole('button', { name: 'Completed' }).click();
    await expect(page.getByText('3 - 1')).toBeVisible();
    await expect(page.getByText('Winning Possibility: Vellore Warriors')).toBeHidden();
  });

  test('TEAM-01 & TEAM-02: Join team and leave team as member', async ({ page }) => {
    await page.goto('/my-team');
    await expect(page.getByText('Available Teams')).toBeVisible();

    const teamCard = page.locator('.m3-card', { hasText: 'Vellore Warriors' });
    await teamCard.getByRole('button', { name: 'Join' }).click();

    const modal = page.locator('.modal-card');
    await expect(modal.getByText('Join Vellore Warriors?')).toBeVisible();
    await modal.getByRole('button', { name: 'Join' }).click();

    await expect(page.getByText('Joined successfully')).toBeVisible();
    await expect(page.getByText('My Team: Vellore Warriors')).toBeVisible();
    await expect(page.getByText('Team members: 3/6')).toBeVisible();
    await expect(page.getByText('Your team is active!')).toBeVisible();

    await page.getByRole('button', { name: 'Leave Team' }).click();
    await page.locator('.modal-card').getByRole('button', { name: 'Leave' }).click();
    await expect(page.getByText('Left team successfully')).toBeVisible();
    await expect(page.getByText('Available Teams')).toBeVisible();
  });

  test('TEAM-02/03: Create team validation, creation, and captain cannot leave', async ({ page }) => {
    await page.goto('/my-team');
    await page.getByRole('button', { name: 'Create Team' }).click();
    await expect(page).toHaveURL(/\/my-team\/create$/);

    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByText('Team name cannot be empty')).toBeVisible();

    await page.getByPlaceholder('Enter team name').fill('Arcot Thunder');
    await page.getByRole('button', { name: 'Create' }).click();

    await expect(page.getByText('Team created successfully')).toBeVisible();
    await expect(page).toHaveURL(/\/my-team$/);
    await expect(page.getByText('My Team: Arcot Thunder')).toBeVisible();
    await expect(page.getByText('Team members: 1/6')).toBeVisible();

    await page.getByRole('button', { name: 'Leave Team' }).click();
    await page.locator('.modal-card').getByRole('button', { name: 'Leave' }).click();
    await expect(page.getByText('Captain cannot leave the team')).toBeVisible();
    await expect(page.getByText('My Team: Arcot Thunder')).toBeVisible();
  });

  test('TEAM-04: Full team displays Team Full instead of Join', async ({ page }) => {
    await setupMockBackend(page, {
      mutate: (db) => {
        db.teams.push({
          _id: 't_full',
          teamName: 'Full Squad',
          captain: 'u2',
          members: ['u2', 'u3', 'u4', 'u5', 'u6', 'u7'],
        });
      },
    });
    await page.goto('/my-team');
    const fullCard = page.locator('.m3-card', { hasText: 'Full Squad' });
    await expect(fullCard.getByText('Members: 6/6')).toBeVisible();
    await expect(fullCard.getByText('Team Full')).toBeVisible();
    await expect(fullCard.getByRole('button', { name: 'Join' })).toHaveCount(0);
  });

  test('VOTE-01: Fan voting records vote and disables voting after reload', async ({ page }) => {
    await page.goto('/fan-vote');
    await expect(page.getByText('Team of the Month')).toBeVisible();

    await page.getByRole('button', { name: 'Vote for Vellore Warriors' }).click();
    await expect(page.getByText('Vote recorded successfully')).toBeVisible();

    const warriorsCard = page.locator('.m3-card', { hasText: 'Vellore Warriors' });
    await expect(warriorsCard.getByText('15', { exact: true })).toBeVisible();
    await expect(warriorsCard.getByRole('button', { name: 'Voted' })).toBeDisabled();

    await page.reload();
    await expect(page.getByRole('button', { name: 'Voted' }).first()).toBeDisabled();
  });

  test('GAL-01 & GAL-02: Gallery upload, lightbox preview, and re-upload same file', async ({ page }) => {
    await page.goto('/gallery');
    const items = page.locator('.gallery-item');
    await expect(items).toHaveCount(3);

    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(TEST_IMAGE_FILE);
    await expect(page.getByText('Image upload successful')).toBeVisible();
    await expect(items).toHaveCount(4);

    await items.first().click();
    await expect(page.locator('img[alt="Full view"]')).toBeVisible();
    await page.locator('.modal-backdrop button').click();
    await expect(page.locator('img[alt="Full view"]')).toBeHidden();

    await fileInput.setInputFiles(TEST_IMAGE_FILE);
    await expect(items).toHaveCount(5);
  });

  test('SUB-01: Subscription page displays plan details and CTA toast', async ({ page }) => {
    await page.goto('/subscription');
    await expect(page.getByText('LocalSpike Premium')).toBeVisible();
    await expect(page.getByText('₹100')).toBeVisible();

    await page.getByRole('button', { name: 'Start Premium' }).click();
    await expect(page.getByText('Subscription process initiated')).toBeVisible();
  });
});
