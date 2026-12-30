import { render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { authService } from './services/authService';
import { projectService } from './services/projectService';
import { executionService } from './services/executionService';
import { aiService } from './services/aiService';
import { useAuthStore } from './store/authStore';

// Mock WebGL Three.js scene in jsdom unit tests (tested directly in Playwright Chromium)
jest.mock('./components/loading/BinaryIntelligenceScene', () => () => (
  <div data-testid="binary-3d-scene-mock" />
));

jest.mock('./services/authService', () => ({
  authService: {
    refresh: jest.fn(),
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    getProfile: jest.fn(),
    updateProfile: jest.fn(),
    changePassword: jest.fn(),
  },
}));

jest.mock('./services/projectService', () => ({
  projectService: {
    list: jest.fn(),
    get: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    getFiles: jest.fn(),
    saveFile: jest.fn(),
    updateFile: jest.fn(),
    deleteFile: jest.fn(),
    saveWorkspaceState: jest.fn(),
    getWorkspaceState: jest.fn(),
  },
}));

jest.mock('./services/executionService', () => ({
  executionService: {
    execute: jest.fn(),
    saveRun: jest.fn(),
    getHistory: jest.fn(),
    getRun: jest.fn(),
    deleteRun: jest.fn(),
  },
}));

jest.mock('./services/aiService', () => ({
  aiService: {
    analyze: jest.fn(),
    debugSession: jest.fn(),
    autoFix: jest.fn(),
    similarBugs: jest.fn(),
    chat: jest.fn(),
    getAnalyses: jest.fn(),
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  window.history.pushState({}, '', '/');
  useAuthStore.setState({
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isInitialized: false,
  });
});

test('redirects unauthenticated users to sign in page after session check', async () => {
  authService.refresh.mockRejectedValueOnce(new Error('No session'));

  render(<App />);

  expect(screen.getByText(/initializing inspectra/i)).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument();
  }, { timeout: 10000 });
});

test('restores authenticated session and renders dashboard with real stats', async () => {
  authService.refresh.mockResolvedValueOnce({
    accessToken: 'fake-token',
    user: {
      id: '507f1f77bcf86cd799439011',
      email: 'dev@inspectra.dev',
      displayName: 'Dev Tester',
      preferences: { fontSize: 14, defaultLanguage: 'javascript', aiAnalysisDepth: 'fast', theme: 'dark' },
    },
  });
  projectService.list.mockResolvedValueOnce([
    { id: 'p1', name: 'Demo API', language: 'python', updatedAt: new Date().toISOString() },
  ]);
  executionService.getHistory.mockResolvedValueOnce([]);
  aiService.getAnalyses.mockResolvedValueOnce([
    { id: 'a1', analysis: { score: 84, bugs: [{ text: 'Issue 1' }] } },
  ]);

  render(<App />);

  await waitFor(() => {
    expect(screen.getAllByText(/Dev Tester/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('84/100')).toBeInTheDocument();
  }, { timeout: 10000 });
});
