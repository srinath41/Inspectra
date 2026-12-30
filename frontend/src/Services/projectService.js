import api from './api';

export const projectService = {
  list: async () => {
    const { data } = await api.get('/api/projects');
    return data;
  },

  get: async (id) => {
    const { data } = await api.get(`/api/projects/${id}`);
    return data;
  },

  create: async ({ name, description, language, isPublic = false }) => {
    const { data } = await api.post('/api/projects', { name, description, language, isPublic });
    return data;
  },

  update: async (id, updates) => {
    const { data } = await api.patch(`/api/projects/${id}`, updates);
    return data;
  },

  delete: async (id) => {
    await api.delete(`/api/projects/${id}`);
  },

  // Files within a project
  getFiles: async (projectId) => {
    const { data } = await api.get(`/api/projects/${projectId}/files`);
    return data;
  },

  saveFile: async (projectId, { path, name, content, language }) => {
    const { data } = await api.post(`/api/projects/${projectId}/files`, {
      path, name, content, language,
    });
    return data;
  },

  updateFile: async (projectId, fileId, { content, name, path, language } = {}) => {
    const body = {};
    if (content  !== undefined) body.content  = content;
    if (name     !== undefined) body.name     = name;
    if (path     !== undefined) body.path     = path;
    if (language !== undefined) body.language = language;
    const { data } = await api.patch(`/api/projects/${projectId}/files/${fileId}`, body);
    return data;
  },

  deleteFile: async (projectId, fileId) => {
    await api.delete(`/api/projects/${projectId}/files/${fileId}`);
  },

  // Workspace state persistence
  saveWorkspaceState: async (projectId, state) => {
    await api.post(`/api/projects/${projectId}/workspace`, state);
  },

  getWorkspaceState: async (projectId) => {
    const { data } = await api.get(`/api/projects/${projectId}/workspace`);
    return data;
  },
};
