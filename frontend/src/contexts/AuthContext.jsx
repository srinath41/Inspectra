import React, { createContext, useContext, useEffect, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

/**
 * AuthProvider — wraps the app and handles initial auth hydration.
 * On mount it tries to silently refresh the token using the httpOnly cookie.
 * Components use useAuth() to access auth state and actions.
 */
export function AuthProvider({ children }) {
  const { setAuth, clearAuth, setInitialized, isInitialized } = useAuthStore();

  // On app boot — try to restore session from refresh token cookie
  useEffect(() => {
    const initialize = async () => {
      try {
        const { accessToken, user } = await authService.refresh();
        setAuth(user, accessToken);
      } catch {
        // No valid session — user is logged out
        clearAuth();
      } finally {
        setInitialized();
      }
    };

    if (!isInitialized) {
      initialize();
    }
  }, [isInitialized, setAuth, clearAuth, setInitialized]);

  const login = useCallback(async (credentials) => {
    const { accessToken, user } = await authService.login(credentials);
    setAuth(user, accessToken);
    return user;
  }, [setAuth]);

  const register = useCallback(async (data) => {
    const { accessToken, user } = await authService.register(data);
    setAuth(user, accessToken);
    return user;
  }, [setAuth]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  return (
    <AuthContext.Provider value={{ login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Hook to access auth actions from any component */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  const store = useAuthStore();
  return { ...context, ...store };
}
