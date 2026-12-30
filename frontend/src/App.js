import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { useUIStore } from './store/uiStore';
import { useAuthStore } from './store/authStore';
import { applyThemePreset, getSavedPresetId } from './utils/themes';
import AppRoutes from './routes/index';
import './index.css';

function ThemeSync() {
  const theme = useUIStore((s) => s.theme);
  const themeMode = useUIStore((s) => s.themeMode);
  const setTheme = useUIStore((s) => s.setTheme);
  const syncSystemTheme = useUIStore((s) => s.syncSystemTheme);
  const userTheme = useAuthStore((s) => s.user?.preferences?.theme);

  useEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem('inspectra-theme'); } catch { /* ignore */ }
    if (!saved && (userTheme === 'light' || userTheme === 'dark' || userTheme === 'system')) {
      setTheme(userTheme);
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [userTheme, setTheme]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    applyThemePreset(getSavedPresetId(), theme);
  }, [theme]);

  useEffect(() => {
    if (themeMode !== 'system' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const handler = () => syncSystemTheme();
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, [themeMode, syncSystemTheme]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeSync />
        <AppRoutes />
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3200,
            style: {
              background: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-default)',
              borderRadius: '6px',
              fontSize: '12.5px',
              fontFamily: 'Inter, sans-serif',
              boxShadow: 'var(--shadow-md)',
            },
            success: {
              iconTheme: { primary: 'var(--success)', secondary: 'var(--bg-elevated)' },
            },
            error: {
              iconTheme: { primary: 'var(--error)', secondary: 'var(--bg-elevated)' },
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
