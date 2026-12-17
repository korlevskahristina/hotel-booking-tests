import { test, expect } from './fixtures';
import { env } from '../../src/utils/env';

test.describe('Admin login', () => {
  test.beforeEach(async ({ admin }) => {
    await admin.goto();
  });

  test('admin can log in and out', async ({ page, admin }) => {
    await admin.login(env.webAdminUser, env.webAdminPassword);
    await expect(page).toHaveURL(/admin\/rooms/);
    await expect(admin.loginButton).toBeHidden();

    await admin.logoutLink.click();
    await expect(page).not.toHaveURL(/admin\/rooms/);
    await page.goto('/admin/rooms');
    await expect(admin.loginButton).toBeVisible(); // session is really gone
  });

  test('wrong password is rejected', async ({ page, admin }) => {
    await admin.login(env.webAdminUser, 'wrong-password');
    await expect(admin.error).toHaveText('Invalid credentials');
    await expect(admin.loginButton).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/?$/);
  });

  test('logout button is not shown before logging in', async ({ admin }) => {
    test.fail(true, 'BUG-007: "Logout" is shown to visitors who are not logged in');
    await expect(admin.loginButton).toBeVisible();
    await expect(admin.logoutLink).toBeHidden();
  });

  test('admin pages are not reachable without logging in', async ({ page, admin }) => {
    await page.goto('/admin/rooms');
    await expect(admin.loginButton).toBeVisible();
  });
});
