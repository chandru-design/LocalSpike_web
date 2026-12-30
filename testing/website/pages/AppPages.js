export class HomePage {
  constructor(page) {
    this.page = page;
    this.logoutButton = page.getByRole('button', { name: 'Logout' });
    this.profileButton = page.getByRole('button', { name: 'Profile', exact: true });
  }

  moduleCard(label) {
    return this.page.getByRole('button', { name: label });
  }
}

export class TournamentsPage {
  constructor(page) {
    this.page = page;
  }

  card(name) {
    return this.page.locator('.m3-card', { hasText: name });
  }
}

export class AdminPanelPage {
  constructor(page) {
    this.page = page;
    this.createTournamentBtn = page.getByRole('button', { name: 'Create Tournament' });
    this.matchManagementBtn = page.getByRole('button', { name: 'Match Management' });
  }

  statCard(label) {
    return this.page.getByRole('button', { name: new RegExp(label) });
  }
}
