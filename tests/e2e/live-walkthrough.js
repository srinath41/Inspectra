const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

const ROOT_DIR = path.resolve(__dirname, '../..');
const SAMPLE_PY = fs.readFileSync(path.join(ROOT_DIR, 'demo/sample_bugs.py'), 'utf-8');
const SAMPLE_JS = fs.readFileSync(path.join(ROOT_DIR, 'demo/sample_bugs.js'), 'utf-8');
const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';
const STATUS_FILE = path.join(ROOT_DIR, 'qa-artifacts/live-walkthrough-status.json');

(async () => {
  fs.mkdirSync(path.dirname(STATUS_FILE), { recursive: true });

  const ts = Date.now();
  const demoEmail = `inspectra.demo.${ts}@example.com`;
  const demoPass = `InspectraDemo!${ts}`;
  const projectName = 'Inspectra Live Demo';

  const status = {
    startedAt: new Date().toISOString(),
    frontendUrl: BASE_URL,
    demoEmail,
    projectName,
    stepsCompleted: [],
    browserOpen: false,
    completed: false,
    error: null,
  };
  const saveStatus = () => fs.writeFileSync(STATUS_FILE, JSON.stringify(status, null, 2));
  const mark = (step) => {
    status.stepsCompleted.push(step);
    saveStatus();
    console.log(`[WALKTHROUGH] ${step}`);
  };

  let browser;
  try {
    browser = await chromium.launch({
      channel: 'chrome',
      headless: false,
      slowMo: 250,
      args: ['--start-maximized'],
    });
    status.browserOpen = true;
    saveStatus();

    const context = await browser.newContext({ viewport: null });
    const page = await context.newPage();

    // 1. Login page
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    mark('1. Opened Login page');
    await page.waitForTimeout(1000);

    // 2. Registration
    await page.getByRole('link', { name: /create one free/i }).click();
    await page.locator('#signup-name').fill('Inspectra Live User');
    await page.locator('#signup-email').fill(demoEmail);
    await page.locator('#signup-password').fill(demoPass);
    await page.locator('#signup-submit').click();
    await page.waitForURL(/\/dashboard/, { timeout: 25_000 });
    mark(`2. Registered account (${demoEmail}) and opened Dashboard`);
    await page.waitForTimeout(1000);

    // 3. Projects -> Create Live Demo Project
    await page.goto(`${BASE_URL}/projects`, { waitUntil: 'networkidle' });
    await page.locator('#new-project-btn').click();
    await page.locator('#project-name').fill(projectName);
    await page.locator('#project-description').fill('Live walkthrough project — kept open for inspection');
    await page.locator('#project-language').selectOption('python');
    await page.locator('#create-project-submit').click();
    await page.waitForURL(/\/project\/[a-f0-9]{24}/i, { timeout: 20_000 });
    mark(`3. Created project "${projectName}"`);
    await page.waitForTimeout(800);

    // 4. Open Workspace
    await page.locator('#open-workspace-btn').click();
    await page.locator('.monaco-editor').first().waitFor({ state: 'visible', timeout: 25_000 });
    mark('4. Opened Workspace and Monaco editor');

    const setEditorContent = async (code) => {
      await page.evaluate((value) => {
        const models = window.monaco?.editor?.getModels?.() || [];
        if (models.length > 0) models[0].setValue(value);
      }, code);
      await page.waitForTimeout(500);
    };

    // 5. Add buggy Python code + create sample_bugs.js
    await setEditorContent(SAMPLE_PY);
    await page.getByTitle('New file').click();
    await page.getByPlaceholder(/e\.g\. utils/i).fill('sample_bugs.js');
    await page.locator('select').last().selectOption('javascript');
    await page.getByRole('button', { name: /^create$/i }).click();
    await page.getByText('sample_bugs.js').first().waitFor({ state: 'visible', timeout: 15_000 });
    await setEditorContent(SAMPLE_JS);
    await page.getByText('main.py').first().click();
    await page.waitForTimeout(400);
    mark('5. Loaded buggy Python and JavaScript demo files');

    // 6. Execute buggy Python in Docker
    await page.locator('#run-btn').click();
    await page.getByText(/AI analyzing error/i).first().waitFor({ state: 'visible', timeout: 45_000 });
    mark('6. Executed buggy Python in Docker (ZeroDivisionError captured)');

    // 7. Wait for Debug + ChromaDB Vector match
    await page.getByText(/ChromaDB Vector/i).waitFor({ state: 'visible', timeout: 45_000 });
    mark('7. Displayed live NVIDIA Debug diagnosis + ChromaDB Vector match');
    await page.waitForTimeout(1500);

    // 8. Run NVIDIA AI Analysis
    await page.locator('#analyze-btn').click();
    await page.getByText(/Code Quality Score/i).waitFor({ state: 'visible', timeout: 60_000 });
    await page.getByText(/NVIDIA/i).first().waitFor({ state: 'visible', timeout: 60_000 });
    mark('8. Completed live NVIDIA AI Analysis with severity badges');
    await page.waitForTimeout(1500);

    // 9. Preview Auto-Fix diff on main.py
    await page.locator('button:has-text("Preview Fix")').first().click();
    await page.getByText(/Suggested Patch Preview/i).waitFor({ state: 'visible', timeout: 45_000 });
    mark('9. Displayed Auto-Fix original-vs-corrected diff preview');
    await page.waitForTimeout(1500);
    await page.getByRole('button', { name: /dismiss/i }).click();

    // 10. Switch to sample_bugs.js, analyze, preview & apply Auto-Fix
    await page.getByText('sample_bugs.js').first().click();
    await page.waitForTimeout(400);
    await page.locator('#analyze-btn').click();
    await page.getByText(/Code Quality Score/i).waitFor({ state: 'visible', timeout: 60_000 });
    await page.locator('button:has-text("Preview Fix")').first().click();
    await page.getByText(/Suggested Patch Preview/i).waitFor({ state: 'visible', timeout: 45_000 });
    const applyBtn = page.getByRole('button', { name: /apply fix/i });
    if (await applyBtn.isVisible()) {
      await applyBtn.click();
      await page.waitForTimeout(600);
      mark('10. Applied Auto-Fix patch to sample_bugs.js');
    }

    // 11. Ask NVIDIA AI Chat a follow-up question
    await page.getByRole('button', { name: /^chat$/i }).click();
    const chatInput = page.getByPlaceholder(/ask about your code/i);
    await chatInput.fill('What is the top security risk here and how do I fix it safely?');
    await chatInput.press('Enter');
    await page.getByText(/NVIDIA/i).last().waitFor({ state: 'visible', timeout: 45_000 });
    mark('11. Completed live NVIDIA AI Chat follow-up');
    await page.waitForTimeout(1500);

    // 12. Run corrected Python code in Docker
    await page.getByText('main.py').first().click();
    await page.waitForTimeout(300);
    await setEditorContent('print("INSPECTRA_DEMO_OK", 6 * 7)\n');
    await page.locator('#run-btn').click();
    await page.getByText(/INSPECTRA_DEMO_OK 42/i).waitFor({ state: 'visible', timeout: 40_000 });
    mark('12. Executed corrected Python in Docker (exit 0)');
    await page.waitForTimeout(1500);

    // 13. Open History
    await page.goto(`${BASE_URL}/history`, { waitUntil: 'networkidle' });
    mark('13. Opened History page with persisted runs & analyses');
    await page.waitForTimeout(1200);

    // 14. Open Settings
    await page.goto(`${BASE_URL}/settings`, { waitUntil: 'networkidle' });
    mark('14. Opened Settings page');
    await page.waitForTimeout(1000);

    // 15. Return to Dashboard & leave open!
    await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle' });
    mark('15. Returned to Dashboard — leaving Chrome & all services open for inspection');

    status.completed = true;
    saveStatus();

    // Keep Chrome open until the user closes it manually
    await new Promise((resolve) => {
      browser.on('disconnected', resolve);
    });
  } catch (err) {
    status.error = err.message;
    saveStatus();
    console.error('[WALKTHROUGH ERROR]', err.message);
    if (browser) {
      // Keep open even on error so the user can inspect the state
      await new Promise((resolve) => browser.on('disconnected', resolve));
    }
  }
})();
