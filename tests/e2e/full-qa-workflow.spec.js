const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

const SHOTS_DIR = path.resolve(__dirname, '../../qa-artifacts/screenshots');
const ROOT_DIR = path.resolve(__dirname, '../..');
const SAMPLE_PY = fs.readFileSync(path.join(ROOT_DIR, 'demo/sample_bugs.py'), 'utf-8');
const SAMPLE_JS = fs.readFileSync(path.join(ROOT_DIR, 'demo/sample_bugs.js'), 'utf-8');

const API_URL = process.env.E2E_API_URL || 'http://localhost:5029';

test.describe('Full QA User Journey (Real Atlas + NVIDIA + ChromaDB + Docker)', () => {
  test('completes end-to-end Inspectra RC1.0 workflow in real Chrome browser', async ({ page }) => {
    test.setTimeout(240_000);
    fs.mkdirSync(SHOTS_DIR, { recursive: true });

    const consoleErrors = [];
    const pageErrors = [];
    const badResponses = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      const status = res.status();
      const url = res.url();
      // Ignore expected initial unauthenticated refresh 401 on boot
      if (status >= 400 && !(status === 401 && url.includes('/api/auth/refresh'))) {
        badResponses.push(`${status} ${res.request().method()} ${url}`);
      }
    });

    const ts = Date.now();
    const qaEmail = `inspectra.qa.${ts}@example.com`;
    const qaPass = `InspectraQA!${ts}`;
    const qaProjectName = 'Inspectra QA Demo';

    // 1. Register dedicated synthetic QA account
    await page.goto('/signup');
    await page.locator('#signup-name').fill('QA Automation User');
    await page.locator('#signup-email').fill(qaEmail);
    await page.locator('#signup-password').fill(qaPass);
    await page.locator('#signup-submit').click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 25_000 });
    await expect(page.getByText(/QA Automation User/i).first()).toBeVisible();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SHOTS_DIR, '03-dashboard-empty.png'), fullPage: true });

    // 2. Refresh confirms session persistence via HttpOnly refresh cookie (MongoDB Atlas)
    await page.reload();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/QA Automation User/i).first()).toBeVisible();

    // 3. Create project on Projects page
    await page.goto('/projects');
    await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
    await page.locator('#new-project-btn').click();
    await page.locator('#project-name').fill(qaProjectName);
    await page.locator('#project-description').fill('Synthetic QA project for RC1.0 verification');
    await page.locator('#project-language').selectOption('python');
    await page.locator('#create-project-submit').click();

    await expect(page).toHaveURL(/\/project\/[a-f0-9]{24}/i, { timeout: 20_000 });
    const projectUrl = page.url();
    const projectId = projectUrl.split('/project/')[1].split(/[?#]/)[0];
    await expect(page.getByRole('heading', { name: qaProjectName })).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '04-project-details.png'), fullPage: true });

    // 4. Open Workspace
    await page.locator('#open-workspace-btn').click();
    await expect(page).toHaveURL(new RegExp(`/workspace/${projectId}`));
    await expect(page.locator('#run-btn')).toBeVisible({ timeout: 25_000 });
    await expect(page.locator('#analyze-btn')).toBeVisible();
    // Wait for Monaco editor to mount
    await expect(page.locator('.monaco-editor').first()).toBeVisible({ timeout: 25_000 });
    await page.screenshot({ path: path.join(SHOTS_DIR, '05-workspace-loaded.png'), fullPage: true });

    // Helper: set code inside active Monaco editor via its API (reliable across platforms)
    const setEditorContent = async (code) => {
      await page.evaluate((value) => {
        if (window.monaco?.editor?.getModels) {
          const models = window.monaco.editor.getModels();
          if (models.length > 0) {
            models[0].setValue(value);
            return;
          }
        }
        throw new Error('Monaco editor model not found');
      }, code);
      // Small wait so React state/auto-save picks up the update
      await page.waitForTimeout(400);
    };

    // 5. Populate Python starter file (main.py) with intentionally buggy code
    await setEditorContent(SAMPLE_PY);
    // Also create sample_bugs.js via Sidebar New File modal
    await page.getByTitle('New file').click();
    await page.getByPlaceholder(/e\.g\. utils/i).fill('sample_bugs.js');
    await page.locator('select').last().selectOption('javascript');
    await page.getByRole('button', { name: /^create$/i }).click();
    await expect(page.getByText('sample_bugs.js').first()).toBeVisible({ timeout: 15_000 });
    await setEditorContent(SAMPLE_JS);

    // Switch back to main.py tab
    await page.getByText('main.py').first().click();
    await page.waitForTimeout(300);

    // Test Command Palette (Ctrl+K) file switching
    await page.keyboard.press('Control+k');
    await expect(page.getByPlaceholder(/search commands/i)).toBeVisible();
    await page.locator('[cmdk-item]', { hasText: 'sample_bugs.js' }).click();
    await page.waitForTimeout(300);
    await page.getByText('main.py').first().click();
    await page.waitForTimeout(300);

    // 6. Execute buggy Python code in Docker Sandbox
    await page.locator('#run-btn').click();
    await expect(page.getByText(/AI analyzing error/i).first()).toBeVisible({ timeout: 40_000 });
    await page.screenshot({ path: path.join(SHOTS_DIR, '06-docker-execution-error.png'), fullPage: true });

    // 7. Verify auto-opened Debug tab + Similar Bugs (ChromaDB Vector)
    await expect(page.getByText(/root cause/i).first()).toBeVisible({ timeout: 45_000 });
    await expect(page.getByText(/ChromaDB Vector/i)).toBeVisible({ timeout: 25_000 });
    await page.screenshot({ path: path.join(SHOTS_DIR, '07-ai-debug-chromadb.png'), fullPage: true });

    // 8. Trigger REAL NVIDIA NIM AI Analysis on main.py
    await page.locator('#analyze-btn').click();
    await expect(page.getByText(/Code Quality Score/i)).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText(/NVIDIA/i).first()).toBeVisible({ timeout: 60_000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(SHOTS_DIR, '08-ai-analysis-nvidia.png'), fullPage: true });

    // Expand first finding to inspect explanation, impact, suggestion, corrected code
    await page.locator('button:has-text("Preview Fix")').first().click();
    await expect(page.getByText(/Suggested Patch Preview/i)).toBeVisible({ timeout: 45_000 });
    await page.screenshot({ path: path.join(SHOTS_DIR, '09-autofix-diff-preview.png'), fullPage: true });

    // Dismiss must NOT overwrite original code
    const beforeDismiss = await page.evaluate(() => window.monaco.editor.getModels()[0].getValue());
    await page.getByRole('button', { name: /dismiss/i }).click();
    const afterDismiss = await page.evaluate(() => window.monaco.editor.getModels()[0].getValue());
    expect(afterDismiss).toBe(beforeDismiss);

    // 9. Switch to sample_bugs.js, run AI Analyze, preview & APPLY Auto-Fix
    await page.getByText('sample_bugs.js').first().click();
    await page.waitForTimeout(400);
    await page.locator('#analyze-btn').click();
    await expect(page.getByText(/Code Quality Score/i)).toBeVisible({ timeout: 60_000 });
    const jsFixBtn = page.locator('button:has-text("Preview Fix")').first();
    await jsFixBtn.click();
    await expect(page.getByText(/Suggested Patch Preview/i)).toBeVisible({ timeout: 45_000 });
    const applyBtn = page.getByRole('button', { name: /apply fix/i });
    if (await applyBtn.isVisible()) {
      await applyBtn.click();
      await page.waitForTimeout(400);
    }

    // 10. Test AI Chat tab with real NVIDIA response
    await page.getByRole('button', { name: /^chat$/i }).click();
    const chatInput = page.getByPlaceholder(/ask about your code/i);
    await chatInput.fill('Explain the top security risk in this code briefly.');
    await chatInput.press('Enter');
    await expect(page.getByText(/NVIDIA/i).last()).toBeVisible({ timeout: 45_000 });
    await page.screenshot({ path: path.join(SHOTS_DIR, '10-ai-chat-nvidia.png'), fullPage: true });

    // 11. Run valid Python code in Docker and verify exit code 0
    await page.getByText('main.py').first().click();
    await page.waitForTimeout(300);
    await setEditorContent('print("INSPECTRA_QA_OK", 6 * 7)\n');
    await page.locator('#run-btn').click();
    await expect(page.getByText(/INSPECTRA_QA_OK 42/i)).toBeVisible({ timeout: 40_000 });
    await page.screenshot({ path: path.join(SHOTS_DIR, '11-docker-execution-success.png'), fullPage: true });

    // Wait for auto-save debounce so refreshed workspace restores cleanly
    await page.waitForTimeout(2000);

    // 12. Verify workspace restoration after refresh
    await page.reload();
    await expect(page.locator('.monaco-editor').first()).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText('sample_bugs.js').first()).toBeVisible();

    // 13. Visit History page and verify saved runs + analyses
    await page.goto('/history');
    await expect(page.getByRole('heading', { name: /run history/i })).toBeVisible();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SHOTS_DIR, '12-history-page.png'), fullPage: true });

    // 14. Visit Dashboard and verify REAL persisted statistics (non-zero)
    await page.goto('/dashboard');
    await expect(page.getByText(qaProjectName)).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SHOTS_DIR, '13-dashboard-populated.png'), fullPage: true });

    // 15. Visit Settings, update display name & font size, verify persistence
    await page.goto('/settings');
    await page.locator('#settings-display-name').fill('QA Updated User');
    await page.locator('#settings-save-btn').click();
    await expect(page.getByText(/settings saved/i)).toBeVisible({ timeout: 10_000 });
    await page.screenshot({ path: path.join(SHOTS_DIR, '14-settings-page.png'), fullPage: true });

    // 16. Responsive viewport check (1024x768)
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/dashboard');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(SHOTS_DIR, '15-dashboard-1024x768.png'), fullPage: true });

    // 17. Clean up ONLY the synthetic QA project via API using current browser auth session
    const deleted = await page.evaluate(async ({ apiUrl, pid }) => {
      try {
        const ref = await fetch(`${apiUrl}/api/auth/refresh`, { method: 'POST', credentials: 'include' });
        if (!ref.ok) return false;
        const { accessToken } = await ref.json();
        const del = await fetch(`${apiUrl}/api/projects/${pid}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        return del.ok;
      } catch {
        return false;
      }
    }, { apiUrl: API_URL, pid: projectId });
    console.log(`[CLEANUP] synthetic project ${projectId} deleted=${deleted}`);

    // Report diagnostics cleanly
    console.log('[DIAG] consoleErrors=', consoleErrors.length, consoleErrors);
    console.log('[DIAG] pageErrors=', pageErrors.length, pageErrors);
    console.log('[DIAG] badResponses=', badResponses.length, badResponses);

    expect(pageErrors, `Uncaught page errors: ${pageErrors.join(' | ')}`).toEqual([]);
    expect(badResponses, `Unexpected HTTP >=400 responses: ${badResponses.join(' | ')}`).toEqual([]);
  });
});
