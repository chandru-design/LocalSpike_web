export class LoginPage {
  constructor(page) {
    this.page = page;
    this.emailInput = page.locator('#login-email');
    this.passwordInput = page.locator('#login-password');
    this.signInButton = page.getByRole('button', { name: 'Sign In' });
    this.userToggle = page.getByRole('button', { name: 'User', exact: true });
    this.adminToggle = page.getByRole('button', { name: 'Admin', exact: true });
    this.forgotPasswordBtn = page.getByRole('button', { name: 'Forgot Password?' });
  }

  async goto() {
    await this.page.goto('/login');
  }

  async loginAsUser(email, password) {
    await this.goto();
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  async loginAsAdmin(email, password) {
    await this.goto();
    await this.adminToggle.click();
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }
}
