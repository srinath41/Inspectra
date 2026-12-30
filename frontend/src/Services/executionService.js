import api from './api';

export const executionService = {
  /**
   * Execute code and return { output, error, exitCode, duration }
   */
  execute: async ({ code, language = 'javascript' }) => {
    const { data } = await api.post('/api/execute', { code, language });
    return data;
  },

  /**
   * Save a run to history.
   */
  saveRun: async ({ code, language, analysis, output, error, projectId }) => {
    const { data } = await api.post('/api/run/save', {
      code, language, analysis, output, error, projectId,
    });
    return data;
  },

  /**
   * Get run history (global or per-project).
   */
  getHistory: async (projectId = null) => {
    const url = projectId ? `/api/run/history?projectId=${projectId}` : '/api/run/history';
    const { data } = await api.get(url);
    return data;
  },

  /**
   * Get a single run by ID.
   */
  getRun: async (id) => {
    const { data } = await api.get(`/api/run/${id}`);
    return data;
  },

  /**
   * Delete a run from history.
   */
  deleteRun: async (id) => {
    await api.delete(`/api/run/${id}`);
  },
};
