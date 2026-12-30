import api from './api';

// Direct AI service calls proxy through the .NET backend
// The .NET backend forwards to the Python AI service on port 8000

export const aiService = {
  /**
   * Full code analysis — returns issues, optimizations, score, explanation.
   */
  analyze: async ({ code, language = 'javascript', context = {}, projectId } = {}) => {
    const { data } = await api.post('/api/code/analyze', { code, language, context, projectId });
    return data;
  },

  /**
   * Runtime-aware debug session.
   * Sends code + runtime output + stack trace for deep root cause analysis.
   */
  debugSession: async ({ code, language, runtimeOutput, stackTrace, executionLogs = [], previousRuns = [] } = {}) => {
    const { data } = await api.post('/api/code/debug', {
      code, language, runtimeOutput, stackTrace, executionLogs, previousRuns,
    });
    return data;
  },

  /**
   * Auto-fix — generates a before/after patch for a specific issue.
   */
  autoFix: async ({ code, language, issue } = {}) => {
    const { data } = await api.post('/api/code/autofix', { code, language, issue });
    return data;
  },

  /**
   * Find similar bugs in the vector database using semantic search.
   */
  similarBugs: async ({ errorMessage, stackTrace = '', code = '' } = {}) => {
    const { data } = await api.post('/api/code/similar-bugs', { errorMessage, stackTrace, code });
    return data;
  },

  /**
   * Context-aware AI chat for the workspace.
   * workspaceContext should include: code, language, projectName, fileName
   */
  chat: async ({ messages = [], workspaceContext = {} } = {}) => {
    const { data } = await api.post('/api/code/chat', { messages, workspaceContext });
    return data;
  },

  /**
   * Get past AI analyses for a project.
   */
  getAnalyses: async (projectId) => {
    const url = projectId ? `/api/code/analyses?projectId=${projectId}` : '/api/code/analyses';
    const { data } = await api.get(url);
    return data;
  },
};
