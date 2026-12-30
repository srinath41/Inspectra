import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Authentication Store — Zustand
 * Persists minimal auth state to localStorage.
 * The access token is kept in memory only (security).
 * Refresh token is stored in httpOnly cookie (server-side).
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      user: null,          // { id, email, displayName, avatarUrl, role, preferences }
      accessToken: null,   // JWT access token (memory only, not persisted)
      isAuthenticated: false,
      isInitialized: false, // whether initial auth check has completed

      // Actions
      setAuth: (user, accessToken) =>
        set({ user, accessToken, isAuthenticated: true, isInitialized: true }),

      setUser: (user) => set({ user }),

      setAccessToken: (accessToken) => set({ accessToken }),

      clearAuth: () =>
        set({ user: null, accessToken: null, isAuthenticated: false }),

      setInitialized: () => set({ isInitialized: true }),

      updatePreferences: (preferences) =>
        set((state) => ({
          user: state.user ? { ...state.user, preferences: { ...state.user.preferences, ...preferences } } : null,
        })),
    }),
    {
      name: 'inspectra-auth',
      // Only persist user profile, never the token
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
