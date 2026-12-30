import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FolderKanban, History, SlidersHorizontal,
  LogOut, Search, Sun, Moon, Monitor, ChevronDown, Keyboard,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useUIStore } from '../store/uiStore';
import CommandPalette from '../components/layout/CommandPalette';
import ShortcutsModal from '../components/layout/ShortcutsModal';
import InspectraLogo from '../components/brand/InspectraLogo';
import { isEditableTarget } from '../utils/shortcuts';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { id: 'dashboard', path: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { id: 'projects',  path: '/projects',  icon: FolderKanban,    label: 'Projects' },
  { id: 'history',   path: '/history',   icon: History,         label: 'History' },
  { id: 'settings',  path: '/settings',  icon: SlidersHorizontal, label: 'Settings' },
];

/**
 * AppLayout — Obsidian & Sage desktop application shell.
 * Sidebar collapses automatically to a compact rail inside /workspace/*
 * to maximize horizontal space for the code editor.
 */
export default function AppLayout() {
  const { user, logout } = useAuth();
  const { commandPaletteOpen, openCommandPalette, closeCommandPalette, theme, themeMode, setTheme, toggleTheme } = useUIStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 52, right: 12 });
  const menuRef = useRef(null);
  const menuBtnRef = useRef(null);
  const menuPopoverRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const isWorkspace = location.pathname.startsWith('/workspace');

  const updateMenuPos = React.useCallback(() => {
    if (!menuBtnRef.current) return;
    const rect = menuBtnRef.current.getBoundingClientRect();
    const top = Math.min(rect.bottom + 6, window.innerHeight - 260);
    const right = Math.max(12, Math.min(window.innerWidth - rect.right, window.innerWidth - 252));
    setMenuPos({ top: Math.max(8, top), right });
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    updateMenuPos();
    const onDocClick = (e) => {
      const insideBtn = menuRef.current?.contains(e.target);
      const insidePopover = menuPopoverRef.current?.contains(e.target);
      if (!insideBtn && !insidePopover) setMenuOpen(false);
    };
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', updateMenuPos);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', updateMenuPos);
    };
  }, [menuOpen, updateMenuPos]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch {
      toast.error('Logout failed');
    }
  };

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCommandPalette();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
        return;
      }
      if (isEditableTarget(e.target)) return;
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const k = e.key.toLowerCase();
        if (k === 't') { e.preventDefault(); toggleTheme(); }
        else if (k === '1') { e.preventDefault(); navigate('/dashboard'); }
        else if (k === '2') { e.preventDefault(); navigate('/projects'); }
        else if (k === '3') { e.preventDefault(); navigate('/history'); }
        else if (k === '4') { e.preventDefault(); navigate('/settings'); }
      }
    };
    window.addEventListener('keydown', handler, { capture: true });
    return () => window.removeEventListener('keydown', handler, { capture: true });
  }, [openCommandPalette, toggleTheme, navigate]);

  const isActive = (path) =>
    path === '/dashboard'
      ? location.pathname === path
      : location.pathname.startsWith(path);

  const pageLabel = (() => {
    if (isWorkspace) return 'Workspace';
    if (location.pathname.startsWith('/project/')) return 'Project Details';
    return NAV_ITEMS.find((n) => isActive(n.path))?.label ?? 'Inspectra';
  })();

  const userInitial = user?.displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?';

  return (
    <div
      className="flex overflow-hidden"
      style={{ width: '100%', height: '100dvh', minWidth: 0, minHeight: 0, background: 'var(--bg-primary)' }}
    >
      {/* Sidebar Navigation */}
      <aside
        className={`${isWorkspace ? 'w-14' : 'w-14 lg:w-56'} flex flex-col shrink-0 z-20 transition-[width] duration-150`}
        style={{
          background: 'var(--bg-sidebar)',
          borderRight: '1px solid var(--border-subtle)',
        }}
      >
        {/* Brand header (aligned with top bar) */}
        <div
          className={`h-12 flex items-center shrink-0 ${isWorkspace ? 'justify-center px-2' : 'justify-center lg:justify-start px-2 lg:px-4'}`}
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <Link to="/dashboard" title="Inspectra" className="inline-flex items-center">
            {isWorkspace ? (
              <InspectraLogo size={26} />
            ) : (
              <>
                <span className="lg:hidden"><InspectraLogo size={26} /></span>
                <span className="hidden lg:inline-flex"><InspectraLogo size={24} showWordmark /></span>
              </>
            )}
          </Link>
        </div>

        {/* Navigation group */}
        <div className="flex-1 overflow-y-auto py-3 px-2 flex flex-col gap-0.5">
          {!isWorkspace && (
            <div className="hidden lg:block section-label px-2.5 pb-2 pt-0.5">
              Workspace
            </div>
          )}

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path) || (item.id === 'projects' && location.pathname.startsWith('/project/'));
            return (
              <Link
                key={item.id}
                to={item.path}
                title={item.label}
                className={`relative flex items-center h-9 rounded-md transition-colors ${
                  isWorkspace ? 'justify-center px-0' : 'justify-center lg:justify-start px-0 lg:px-2.5 gap-2.5'
                }`}
                style={{
                  background: active ? 'var(--bg-active)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: active ? 500 : 400,
                  fontSize: '13px',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'var(--bg-hover)';
                    e.currentTarget.style.color = 'var(--text-primary)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }
                }}
              >
                {active && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r"
                    style={{ background: 'var(--accent)' }}
                  />
                )}
                <Icon size={16} style={{ color: active ? 'var(--accent)' : 'currentColor', flexShrink: 0 }} />
                {!isWorkspace && <span className="hidden lg:inline truncate">{item.label}</span>}
              </Link>
            );
          })}
        </div>

        {/* Bottom environment footer */}
        {!isWorkspace && (
          <div
            className="hidden lg:flex items-center justify-between px-4 py-3 shrink-0 text-[11px]"
            style={{ borderTop: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}
          >
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--success)' }} />
              Connected
            </span>
            <span className="mono text-[10px]">v3.3</span>
          </div>
        )}
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Application Header */}
        <header
          className="h-12 flex items-center justify-between px-4 lg:px-6 shrink-0"
          style={{
            background: 'var(--bg-sidebar)',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>
              {pageLabel}
            </span>
            {isWorkspace && (
              <span className="text-[11px] hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
                / Editor
              </span>
            )}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={openCommandPalette}
              className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md text-xs transition-colors"
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-default)',
                color: 'var(--text-muted)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-default)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
            >
              <Search size={12} />
              <span>Command</span>
              <span className="kbd ml-2">Ctrl+K</span>
            </button>

            <button
              onClick={openCommandPalette}
              aria-label="Search commands"
              className="sm:hidden btn-ghost btn-icon"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Search size={15} />
            </button>

            <button
              onClick={() => setShortcutsOpen(true)}
              title="Keyboard shortcuts (Ctrl+/)"
              aria-label="Keyboard shortcuts"
              id="shortcuts-btn"
              className="hidden sm:inline-flex btn-ghost btn-icon"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Keyboard size={15} />
            </button>

            <button
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              aria-label="Toggle color theme"
              id="theme-toggle-btn"
              className="btn-ghost btn-icon"
              style={{ color: 'var(--text-secondary)' }}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <span className="h-4 w-px mx-0.5" style={{ background: 'var(--border-default)' }} />

            {/* User Profile Menu */}
            <div className="relative" ref={menuRef}>
              <button
                ref={menuBtnRef}
                type="button"
                id="user-profile-menu-btn"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 px-2 py-1 rounded-md transition-colors"
                style={{
                  background: menuOpen ? 'var(--bg-hover)' : 'transparent',
                }}
                onMouseEnter={(e) => { if (!menuOpen) e.currentTarget.style.background = 'var(--bg-hover)'; }}
                onMouseLeave={(e) => { if (!menuOpen) e.currentTarget.style.background = 'transparent'; }}
              >
                <span
                  className="w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-semibold"
                  style={{ background: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid var(--accent-border)' }}
                >
                  {userInitial}
                </span>
                <span className="text-xs font-medium hidden md:inline max-w-[140px] truncate" style={{ color: 'var(--text-primary)' }}>
                  {user?.displayName || user?.email}
                </span>
                <ChevronDown size={12} style={{ color: 'var(--text-muted)' }} />
              </button>

              {menuOpen && createPortal(
                <div
                  ref={menuPopoverRef}
                  id="user-profile-menu-popover"
                  role="menu"
                  className="rounded-lg overflow-y-auto z-[9000]"
                  style={{
                    position: 'fixed',
                    top: `${menuPos.top}px`,
                    right: `${menuPos.right}px`,
                    width: 'min(248px, calc(100vw - 24px))',
                    maxHeight: `calc(100dvh - ${menuPos.top + 16}px)`,
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-strong)',
                    boxShadow: 'var(--shadow-lg)',
                  }}
                >
                  <div className="px-3.5 py-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <div className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      {user?.displayName || 'Developer'}
                    </div>
                    <div className="text-[11px] truncate mono mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {user?.email}
                    </div>
                  </div>
                  <div className="p-2" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <div className="section-label px-1.5 pb-1.5 text-[10px]">Theme</div>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'dark', label: 'Dark', icon: Moon },
                        { id: 'light', label: 'Light', icon: Sun },
                        { id: 'system', label: 'System', icon: Monitor },
                      ].map((opt) => {
                        const Icon = opt.icon;
                        const active = themeMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setTheme(opt.id)}
                            className="flex flex-col items-center gap-1 py-1.5 rounded-md text-[10px] font-medium transition-colors"
                            style={{
                              background: active ? 'var(--accent-dim)' : 'transparent',
                              color: active ? 'var(--accent-light)' : 'var(--text-secondary)',
                              border: `1px solid ${active ? 'var(--accent-border)' : 'transparent'}`,
                            }}
                          >
                            <Icon size={12} />
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    <Link
                      to="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors"
                      style={{ color: 'var(--text-primary)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <SlidersHorizontal size={13} style={{ color: 'var(--text-muted)' }} /> Settings &amp; Account
                    </Link>
                    <button
                      type="button"
                      onClick={() => { setMenuOpen(false); handleLogout(); }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors text-left"
                      style={{ color: 'var(--error)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--error-dim)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <LogOut size={13} /> Sign out
                    </button>
                  </div>
                </div>,
                document.body
              )}
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 overflow-hidden min-w-0 min-h-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              className="h-full min-w-0 min-h-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <CommandPalette open={commandPaletteOpen} onClose={closeCommandPalette} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
}
