const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

const SHOTS = path.resolve(__dirname, '../../qa-artifacts/redesign');

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const context = browser.contexts()[0];
  const page = context.pages().find((p) => p.url().includes('localhost:3000')) || context.pages()[0];
  await page.bringToFront();

  // Check for emojis in visible body text
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

  // 1. Dark Theme — Dashboard (Desktop 1440x900)
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/dashboard', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('inspectra-theme', 'dark');
  });
  await page.waitForTimeout(600);
  const dashText = await page.locator('body').innerText();
  console.log('[VERIFY] Dashboard emoji-free:', !emojiRegex.test(dashText));
  console.log('[VERIFY] Dashboard title:', await page.title());
  await page.screenshot({ path: path.join(SHOTS, '01-dashboard-dark-1440.png') });

  // 2. Dark Theme — Projects
  await page.goto('http://localhost:3000/projects', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(SHOTS, '02-projects-dark.png') });

  // 3. Dark Theme — Workspace (preserved Inspectra Live Demo project)
  await page.locator('a[href^="/project/"]').first().click();
  await page.waitForURL(/\/project\/[a-f0-9]{24}/i);
  await page.locator('#open-workspace-btn').click();
  await page.locator('.monaco-editor').first().waitFor({ state: 'visible', timeout: 25_000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(SHOTS, '03-workspace-dark.png') });

  // 4. Verify Light Theme toggle right in the live Workspace header!
  await page.locator('#theme-toggle-btn').click();
  await page.waitForTimeout(500);
  const activeTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  console.log('[VERIFY] Toggled theme attribute:', activeTheme);
  await page.screenshot({ path: path.join(SHOTS, '04-workspace-light.png') });

  // 5. Light Theme — Dashboard
  await page.goto('http://localhost:3000/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SHOTS, '05-dashboard-light.png') });

  // 6. Light Theme — Settings (Appearance section)
  await page.goto('http://localhost:3000/settings', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /appearance/i }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(SHOTS, '06-settings-appearance-light.png') });

  // 7. Light Theme — History
  await page.goto('http://localhost:3000/history', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SHOTS, '07-history-light.png') });

  // 8. Responsive checks on Dashboard (1366, 768, 390)
  await page.goto('http://localhost:3000/dashboard', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('inspectra-theme', 'dark');
  });
  for (const [w, h] of [[1366, 768], [768, 1024], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    console.log(`[VERIFY] Viewport ${w}x${h} horizontalOverflow=${overflow}`);
    if (w === 390 || w === 768) {
      await page.screenshot({ path: path.join(SHOTS, `08-dashboard-${w}x${h}.png`) });
    }
  }

  // Restore desktop viewport and leave Chrome open on Dark Dashboard
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/dashboard', { waitUntil: 'networkidle' });
  console.log('[VERIFY] Left Chrome open on:', page.url());
  process.exit(0);
})().catch((e) => {
  console.error('[VERIFY ERROR]', e.message);
  process.exit(1);
});
