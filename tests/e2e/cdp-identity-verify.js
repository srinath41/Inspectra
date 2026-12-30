const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

const SHOTS = path.resolve(__dirname, '../../qa-artifacts/identity');

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const context = browser.contexts()[0];
  const page = context.pages().find((p) => p.url().includes('localhost:3000')) || context.pages()[0];
  await page.bringToFront();

  // 1. Dashboard Dark + open User Profile Menu
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/dashboard', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('inspectra-theme', 'dark');
  });
  await page.waitForTimeout(500);
  await page.locator('#user-profile-menu-btn').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOTS, '01-shell-logo-profile-menu.png') });
  await page.keyboard.press('Escape');

  // 2. Settings — Personalisation (Dark / Light / System)
  await page.goto('http://localhost:3000/settings', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /personalisation/i }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOTS, '02-settings-personalisation.png') });

  // 3. Settings — Editor (Font Size / Tab Size / Word Wrap)
  await page.getByRole('button', { name: /^editor$/i }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOTS, '03-settings-editor.png') });

  // 4. Settings — Account metadata
  await page.getByRole('button', { name: /^account$/i }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOTS, '04-settings-account.png') });

  // 5. Light theme persistence across full reload (BUG-QA-007 verification!)
  await page.locator('#theme-toggle-btn').click();
  await page.waitForTimeout(300);
  await page.goto('http://localhost:3000/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const persistedTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  console.log('[IDENTITY] Light theme persisted across reload:', persistedTheme);
  await page.screenshot({ path: path.join(SHOTS, '05-dashboard-light-persisted.png') });

  // Restore dark theme cleanly for user
  await page.locator('#theme-toggle-btn').click();
  await page.waitForTimeout(300);

  // 6. Responsive audit (1920, 1440, 1366, 768, 390)
  for (const [w, h] of [[1920, 1080], [1440, 900], [1366, 768], [768, 1024], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(250);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    console.log(`[IDENTITY] ${w}x${h} horizontalOverflow=${overflow}`);
  }

  // Restore desktop viewport on Dashboard and leave Chrome open
  await page.setViewportSize({ width: 1440, height: 900 });
  console.log('[IDENTITY] Left Chrome open on:', page.url());
  process.exit(0);
})().catch((e) => {
  console.error('[IDENTITY ERROR]', e.message);
  process.exit(1);
});
