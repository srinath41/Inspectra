import { create } from 'zustand';

const resolveEffectiveTheme = (mode) => {
  if (mode === 'light' || mode === 'dark') return mode;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches) {
    return 'light';
  }
  return 'dark';
};

const getInitialThemeMode = () => {
  try {
    const saved = localStorage.getItem('inspectra-theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  } catch { /* ignore */ }
  return 'dark';
};

const applyThemeToDom = (mode) => {
  const resolved = resolveEffectiveTheme(mode);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', resolved);
  }
  return resolved;
};

const initialMode = getInitialThemeMode();

/**
 * UI Store — Global UI state (panels, themeMode dark/light/system, command palette)
 */
export const useUIStore = create((set) => ({
  activePanel: 'explorer',
  themeMode: initialMode,
  theme: resolveEffectiveTheme(initialMode),
  commandPaletteOpen: false,
  sidebarOpen: true,
  aiPanelOpen: false,
  aiTab: 'analysis',
  notifications: [],

  setActivePanel: (panel) => set({ activePanel: panel }),

  setTheme: (mode) => {
    const nextMode = mode === 'light' || mode === 'dark' || mode === 'system' ? mode : 'dark';
    try { localStorage.setItem('inspectra-theme', nextMode); } catch { /* ignore */ }
    const resolved = applyThemeToDom(nextMode);
    set({ themeMode: nextMode, theme: resolved });
  },

  toggleTheme: () =>
    set((s) => {
      const nextMode = s.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('inspectra-theme', nextMode); } catch { /* ignore */ }
      const resolved = applyThemeToDom(nextMode);
      return { themeMode: nextMode, theme: resolved };
    }),

  syncSystemTheme: () =>
    set((s) => {
      if (s.themeMode !== 'system') return s;
      return { theme: applyThemeToDom('system') };
    }),

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleAiPanel: () => set((s) => ({ aiPanelOpen: !s.aiPanelOpen })),
  openCommandPalette: () => set({ commandPaletteOpen: true }),
  closeCommandPalette: () => set({ commandPaletteOpen: false }),
  setAiTab: (tab) => set({ aiTab: tab }),

  addNotification: (notif) =>
    set((s) => ({ notifications: [{ id: Date.now(), ...notif }, ...s.notifications] })),

  removeNotification: (id) =>
    set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),
}));
