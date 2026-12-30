import React, { useEffect, useRef } from 'react';
import { Command } from 'cmdk';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, FolderKanban, History, SlidersHorizontal,
  Search, Zap, LogOut, FileCode2, Play
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { useUIStore } from '../../store/uiStore';

const COMMANDS = [
  { group: 'Navigation', id: 'dashboard', label: 'Go to Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { group: 'Navigation', id: 'projects', label: 'Go to Projects', path: '/projects', icon: FolderKanban },
  { group: 'Navigation', id: 'history', label: 'Go to History', path: '/history', icon: History },
  { group: 'Navigation', id: 'settings', label: 'Go to Settings', path: '/settings', icon: SlidersHorizontal },
];

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const { files, openTab, setActiveFile } = useWorkspaceStore();
  const { setAiTab } = useUIStore();
  const inputRef = useRef(null);

  const inWorkspace = location.pathname.startsWith('/workspace');

  useEffect(() => {
    if (open) {
      // Focus after mount animation
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const handleSelect = async (command) => {
    onClose();
    if (command.path) {
      navigate(command.path);
    } else if (command.action === 'logout') {
      await logout();
      navigate('/login');
    } else if (command.action === 'openFile') {
      const fileId = command.file?.id || command.file?._id;
      if (fileId) {
        openTab(fileId);
        setActiveFile(fileId);
      }
    } else if (command.action === 'run') {
      // trigger run
      const runBtn = document.getElementById('run-btn');
      if (runBtn) runBtn.click();
    } else if (command.action === 'analyze') {
      const analyzeBtn = document.getElementById('analyze-btn');
      if (analyzeBtn) analyzeBtn.click();
      setAiTab('analysis');
    }
  };

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    if (open) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const grouped = COMMANDS.reduce((acc, cmd) => {
    if (!acc[cmd.group]) acc[cmd.group] = [];
    acc[cmd.group].push(cmd);
    return acc;
  }, {});

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-[200]"
            style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Palette */}
          <motion.div
            className="fixed inset-0 z-[201] flex items-start justify-center pt-[20vh] px-4"
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
          >
            <Command>
              <div className="flex items-center px-4 gap-2" style={{ borderBottom: '1px solid var(--border-default)', padding: '12px 16px' }}>
                <Search size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                <Command.Input ref={inputRef} placeholder="Search commands, navigate to pages…" />
              </div>

              <Command.List>
                <Command.Empty>No commands found.</Command.Empty>

                {inWorkspace && files.length > 0 && (
                  <Command.Group heading="Workspace Files">
                    {files.map(f => (
                      <Command.Item
                        key={f.id || f._id}
                        value={`Open ${f.path}`}
                        onSelect={() => handleSelect({ action: 'openFile', file: f })}
                      >
                        <FileCode2 size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                        {f.path}
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {inWorkspace && (
                  <Command.Group heading="IDE Actions">
                    <Command.Item value="Run Code" onSelect={() => handleSelect({ action: 'run' })}>
                      <Play size={15} style={{ color: 'var(--success)', flexShrink: 0 }} />
                      Run Code
                    </Command.Item>
                    <Command.Item value="AI Analyze" onSelect={() => handleSelect({ action: 'analyze' })}>
                      <Zap size={15} style={{ color: 'var(--accent-light)', flexShrink: 0 }} />
                      AI Analyze
                    </Command.Item>
                  </Command.Group>
                )}

                {Object.entries(grouped).map(([group, items]) => (
                  <Command.Group heading={group} key={group}>
                    {items.map((cmd) => {
                      const Icon = cmd.icon;
                      return (
                        <Command.Item
                          key={cmd.id}
                          value={cmd.label}
                          onSelect={() => handleSelect(cmd)}
                        >
                          <Icon size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                          {cmd.label}
                        </Command.Item>
                      );
                    })}
                  </Command.Group>
                ))}

                <Command.Group heading="Account">
                  <Command.Item value="Logout" onSelect={() => handleSelect({ action: 'logout' })}>
                    <LogOut size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                    Logout
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
