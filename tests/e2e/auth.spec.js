const { test, expect } = require('@playwright/test');
const path = require('path');

const SHOTS_DIR = path.resolve(__dirname, '../../qa-artifacts/screenshots');

test.describe('Authentication', () => {
  test('redirects unauthenticated users, validates forms, rejects bad credentials', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

    // Protected route redirects to /login
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '01-login-page.png'), fullPage: true });

    // Empty form validation
    await page.locator('#login-submit').click();
    await expect(page.getByText(/please fill in all fields/i)).toBeVisible();

    // Incorrect credentials show clear error
    await page.locator('#login-email').fill('nonexistent.qa@example.com');
    await page.locator('#login-password').fill('WrongPass123!');
    await page.locator('#login-submit').click();
    await expect(page.getByText(/invalid email or password|invalid credentials/i)).toBeVisible();

    // Navigate to Signup page
    await page.getByRole('link', { name: /create one free/i }).click();
    await expect(page).toHaveURL(/\/signup/);
    await expect(page.getByRole('heading', { name: /create account/i })).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '02-signup-page.png'), fullPage: true });

    // Empty signup validation
    await page.locator('#signup-submit').click();
    await expect(page.getByText(/please fill in all fields/i)).toBeVisible();

    // Weak password validation
    await page.locator('#signup-name').fill('Weak Tester');
    await page.locator('#signup-email').fill('weak.qa@example.com');
    await page.locator('#signup-password').fill('short');
    await page.locator('#signup-submit').click();
    await expect(page.getByText(/password does not meet requirements/i)).toBeVisible();

    // Filter out expected 401 network log from bad login test
    const unexpected = consoleErrors.filter((e) => !/401|status of 401/i.test(e));
    expect(unexpected).toEqual([]);
  });
});
