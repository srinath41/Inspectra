import api from './api';

export const authService = {
  /**
   * Register a new user account.
   * Returns { accessToken, user }
   */
  register: async ({ email, password, displayName }) => {
    const { data } = await api.post('/api/auth/register', { email, password, displayName });
    return data;
  },

  /**
   * Login with email/password.
   * Returns { accessToken, user }
   * Refresh token is set as httpOnly cookie by the server.
   */
  login: async ({ email, password }) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    return data;
  },

  /**
   * Refresh the access token using the httpOnly cookie.
   * Returns { accessToken }
   */
  refresh: async () => {
    const { data } = await api.post('/api/auth/refresh');
    return data;
  },

  /**
   * Logout — revokes the refresh token server-side.
   */
  logout: async () => {
    await api.post('/api/auth/logout');
  },

  /**
   * Get current user profile.
   */
  getProfile: async () => {
    const { data } = await api.get('/api/auth/me');
    return data;
  },

  /**
   * Update user profile/preferences.
   */
  updateProfile: async (updates) => {
    const { data } = await api.patch('/api/auth/me', updates);
    return data;
  },

  /**
   * Change user password and revoke existing refresh tokens.
   */
  changePassword: async ({ currentPassword, newPassword }) => {
    const { data } = await api.post('/api/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return data;
  },
};
