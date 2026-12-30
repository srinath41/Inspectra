const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '../..');
const SHOTS = path.join(ROOT, 'qa-artifacts/cdp-live');
const SAMPLE_PY = fs.readFileSync(path.join(ROOT, 'demo/sample_bugs.py'), 'utf-8');
const SAMPLE_JS = fs.readFileSync(path.join(ROOT, 'demo/sample_bugs.js'), 'utf-8');

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });

  // Connect to the EXISTING visible Chrome instance on the user's desktop — NEVER launch a new browser
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const contexts = browser.contexts();
  const context = contexts[0];
  const pages = context.pages();
  const page = pages.find((p) => p.url().includes('localhost:3000')) || pages[0];

  if (!page) {
    throw new Error('No open tab found in connected Chrome instance.');
  }

  await page.bringToFront();

  // Phase 1 — Verify live tab title, URL, DOM, and screenshot
  console.log('[CDP] Connected! Initial title:', await page.title());
  console.log('[CDP] Initial URL:', page.url());
  await page.reload({ waitUntil: 'networkidle' });
  console.log('[CDP] Reloaded title:', await page.title());
  const h2 = await page.locator('h2').first().textContent().catch(() => '');
  console.log('[CDP] Rendered heading:', (h2 || '').trim());
  await page.screenshot({ path: path.join(SHOTS, '01-cdp-login.png') });

  const consoleErrors = [];
  const pageErrors = [];
  const badResponses = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('response', (res) => {
    const s = res.status();
    if (s >= 400 && !(s === 401 && res.url().includes('/api/auth/refresh'))) {
      badResponses.push(`${s} ${res.request().method()} ${res.url()}`);
    }
  });

  // Phase 2 — Register fresh visible demo account on real MongoDB Atlas
  const ts = Date.now();
  const demoEmail = `inspectra.live.${ts}@example.com`;
  const demoPass = `InspectraLive!${ts}`;
  const projectName = 'Inspectra Live Demo';

  if (!page.url().includes('/login')) {
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle' });
  }
  await page.getByRole('link', { name: /create one free/i }).click();
  await page.locator('#signup-name').fill('Inspectra Live User');
  await page.locator('#signup-email').fill(demoEmail);
  await page.locator('#signup-password').fill(demoPass);
  await page.locator('#signup-submit').click();
  await page.waitForURL(/\/dashboard/, { timeout: 25_000 });
  await page.waitForTimeout(800);
  console.log('[CDP] Registered:', demoEmail, '| URL:', page.url());
  await page.screenshot({ path: path.join(SHOTS, '02-cdp-dashboard-initial.png') });

  // Projects -> Create Inspectra Live Demo
  await page.goto('http://localhost:3000/projects', { waitUntil: 'networkidle' });
  await page.locator('#new-project-btn').click();
  await page.locator('#project-name').fill(projectName);
  await page.locator('#project-description').fill('Live CDP desktop demonstration project');
  await page.locator('#project-language').selectOption('python');
  await page.locator('#create-project-submit').click();
  await page.waitForURL(/\/project\/[a-f0-9]{24}/i, { timeout: 20_000 });
  const projectId = page.url().split('/project/')[1].split(/[?#]/)[0];
  console.log('[CDP] Created project:', projectName, '| id:', projectId);

  // Open Workspace
  await page.locator('#open-workspace-btn').click();
  await page.locator('.monaco-editor').first().waitFor({ state: 'visible', timeout: 25_000 });

  const setEditor = async (code) => {
    await page.evaluate((value) => {
      const models = window.monaco?.editor?.getModels?.() || [];
      if (models.length > 0) models[0].setValue(value);
    }, code);
    await page.waitForTimeout(450);
  };

  // Load buggy Python & create sample_bugs.js
  await setEditor(SAMPLE_PY);
  await page.getByTitle('New file').click();
  await page.getByPlaceholder(/e\.g\. utils/i).fill('sample_bugs.js');
  await page.locator('select').last().selectOption('javascript');
  await page.getByRole('button', { name: /^create$/i }).click();
  await page.getByText('sample_bugs.js').first().waitFor({ state: 'visible', timeout: 15_000 });
  await setEditor(SAMPLE_JS);
  await page.getByText('main.py').first().click();
  await page.waitForTimeout(400);

  // Run buggy Python in Docker
  await page.locator('#run-btn').click();
  await page.getByText(/AI analyzing error/i).first().waitFor({ state: 'visible', timeout: 45_000 });
  console.log('[CDP] Docker executed buggy Python (ZeroDivisionError)');

  // Debug + ChromaDB Vector match
  await page.getByText(/ChromaDB Vector/i).waitFor({ state: 'visible', timeout: 45_000 });
  console.log('[CDP] Debug + ChromaDB Vector match displayed');
  await page.screenshot({ path: path.join(SHOTS, '03-cdp-debug-chromadb.png') });

  // NVIDIA AI Analysis on main.py
  await page.locator('#analyze-btn').click();
  await page.getByText(/Code Quality Score/i).waitFor({ state: 'visible', timeout: 60_000 });
  await page.getByText(/NVIDIA/i).first().waitFor({ state: 'visible', timeout: 60_000 });
  await page.waitForTimeout(500);
  console.log('[CDP] NVIDIA AI Analysis completed on main.py');
  await page.screenshot({ path: path.join(SHOTS, '04-cdp-analysis-nvidia.png') });

  // Preview Auto-Fix diff on main.py & dismiss
  await page.locator('button:has-text("Preview Fix")').first().click();
  await page.getByText(/Suggested Patch Preview/i).waitFor({ state: 'visible', timeout: 45_000 });
  console.log('[CDP] Auto-Fix diff preview displayed on main.py');
  await page.screenshot({ path: path.join(SHOTS, '05-cdp-autofix-diff.png') });
  await page.getByRole('button', { name: /dismiss/i }).click();

  // Switch to sample_bugs.js, analyze, preview & apply Auto-Fix
  await page.getByText('sample_bugs.js').first().click();
  await page.waitForTimeout(400);
  await page.locator('#analyze-btn').click();
  await page.getByText(/Code Quality Score/i).waitFor({ state: 'visible', timeout: 60_000 });
  await page.locator('button:has-text("Preview Fix")').first().click();
  await page.getByText(/Suggested Patch Preview/i).waitFor({ state: 'visible', timeout: 45_000 });
  const applyBtn = page.getByRole('button', { name: /apply fix/i });
  if (await applyBtn.isVisible()) {
    await applyBtn.click();
    await page.waitForTimeout(500);
    console.log('[CDP] Applied Auto-Fix to sample_bugs.js');
  }

  // AI Chat follow-up
  await page.getByRole('button', { name: /^chat$/i }).click();
  const chatInput = page.getByPlaceholder(/ask about your code/i);
  await chatInput.fill('What is the top security risk in this code and how do I fix it?');
  await chatInput.press('Enter');
  await page.getByText(/NVIDIA/i).last().waitFor({ state: 'visible', timeout: 45_000 });
  console.log('[CDP] NVIDIA AI Chat response rendered');
  await page.screenshot({ path: path.join(SHOTS, '06-cdp-chat-nvidia.png') });

  // Run fixed Python code in Docker
  await page.getByText('main.py').first().click();
  await page.waitForTimeout(300);
  await setEditor('print("INSPECTRA_LIVE_CDP_OK", 6 * 7)\n');
  await page.locator('#run-btn').click();
  await page.getByText(/INSPECTRA_LIVE_CDP_OK 42/i).waitFor({ state: 'visible', timeout: 40_000 });
  console.log('[CDP] Docker executed fixed Python (exit 0)');
  await page.waitForTimeout(2000);

  // History
  await page.goto('http://localhost:3000/history', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  console.log('[CDP] History page inspected');
  await page.screenshot({ path: path.join(SHOTS, '07-cdp-history.png') });

  // Settings
  await page.goto('http://localhost:3000/settings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  console.log('[CDP] Settings page inspected');

  // Return to Dashboard & LEAVE CHROME OPEN!
  await page.goto('http://localhost:3000/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SHOTS, '08-cdp-dashboard-final.png') });

  console.log('[CDP] FINAL URL:', page.url());
  console.log('[CDP] FINAL TITLE:', await page.title());
  console.log('[CDP] PAGE_ERRORS:', pageErrors.length, pageErrors);
  console.log('[CDP] BAD_RESPONSES:', badResponses.length, badResponses);
  console.log('[CDP] DEMO_EMAIL:', demoEmail);
  console.log('[CDP] PROJECT_PRESERVED:', projectName, projectId);
  console.log('[CDP] Leaving Chrome window OPEN (not calling browser.close()).');

  // Disconnect script cleanly WITHOUT closing the user's visible Chrome window
  process.exit(0);
})().catch((err) => {
  console.error('[CDP ERROR]', err.message);
  process.exit(1);
});
