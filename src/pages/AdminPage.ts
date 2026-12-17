import type { Locator, Page } from '@playwright/test';

export class AdminPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly logoutLink: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.username = page.locator('#username');
    this.password = page.locator('#password');
    this.loginButton = page.locator('#doLogin');
    this.logoutLink = page.getByRole('button', { name: 'Logout' });
    this.error = page.locator('.alert-danger');
  }

  async goto() {
    // Wait until the page's scripts are loaded, otherwise an early click is lost.
    await this.page.goto('/admin', { waitUntil: 'networkidle' });
  }

  async login(username: string, password: string) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }
}
