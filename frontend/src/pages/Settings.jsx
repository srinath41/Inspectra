import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserRound, ShieldCheck, Palette, Code2, Save, CheckCircle2, Shield, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { authService } from '../services/authService';
import { THEME_PRESETS, getSavedPresetId, applyThemePreset } from '../utils/themes';
import toast from 'react-hot-toast';

const SECTIONS = [
  { id: 'profile',         label: 'Profile',         icon: UserRound },
  { id: 'personalisation', label: 'Personalisation', icon: Palette },
  { id: 'editor',          label: 'Editor',          icon: Code2 },
  { id: 'security',        label: 'Security',        icon: ShieldCheck },
  { id: 'account',         label: 'Account',         icon: Shield },
];

const FONT_SIZES = [12, 13, 14, 15, 16, 18];
const TAB_SIZES = [2, 4, 8];
const AI_DEPTHS = [
  { value: 'fast', label: 'Fast', description: 'Concise static analysis optimized for rapid iteration' },
  { value: 'deep', label: 'Deep', description: 'Expanded review with security and maintainability checks' },
];

export default function Settings() {
  const { user, setUser, updatePreferences, clearAuth } = useAuthStore();
  const { theme, themeMode, setTheme } = useUIStore();
  const [presetId, setPresetId] = useState(() => getSavedPresetId());
  const navigate = useNavigate();
  const [section, setSection] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [fontSize, setFontSize] = useState(user?.preferences?.fontSize || 14);
  const [tabSize, setTabSize] = useState(user?.preferences?.tabSize || 2);
  const [wordWrap, setWordWrap] = useState(user?.preferences?.wordWrap !== false);
  const [aiDepth, setAiDepth] = useState(user?.preferences?.aiAnalysisDepth || 'fast');
  const [defaultLang, setDefaultLang] = useState(user?.preferences?.defaultLanguage || 'javascript');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSave = async () => {
    setSaving(true);
    try {
      if (section === 'security') {
        if (!currentPassword || !newPassword) {
          toast.error('Enter your current and new password.');
          return;
        }
        if (newPassword.length < 8) {
          toast.error('New password must be at least 8 characters.');
          return;
        }
        if (newPassword !== confirmPassword) {
          toast.error('Passwords do not match.');
          return;
        }
        await authService.changePassword({ currentPassword, newPassword });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        toast.success('Password updated. Please sign in again.');
        clearAuth();
        navigate('/login');
        return;
      }

      const updates = {
        displayName,
        preferences: {
          theme: themeMode,
          fontSize,
          tabSize,
          wordWrap,
          aiAnalysisDepth: aiDepth,
          defaultLanguage: defaultLang,
        },
      };
      const updatedUser = await authService.updateProfile(updates);
      setUser(updatedUser || { ...user, ...updates });
      updatePreferences(updates.preferences);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      toast.success('Settings saved.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    try { await authService.logout(); } finally {
      clearAuth();
      navigate('/login');
    }
  };

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6" style={{ background: 'var(--bg-primary)' }}>
      <div className="w-full max-w-5xl mx-auto min-w-0">
        <div className="pb-4 mb-6" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <h1 className="text-xl font-semibold">Settings</h1>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Manage your profile, interface theme, editor defaults, and account security.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Navigation */}
          <nav className="w-full md:w-52 shrink-0">
            <div className="card p-1.5 space-y-0.5">
              {SECTIONS.map((s) => {
                const Icon = s.icon;
                const active = section === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSection(s.id)}
                    className="flex items-center gap-2.5 w-full px-3 py-2 rounded-md text-xs font-medium text-left transition-colors"
                    style={{
                      background: active ? 'var(--bg-active)' : 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    <Icon size={14} style={{ color: active ? 'var(--accent-light)' : 'var(--text-muted)' }} />
                    {s.label}
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Content */}
          <div className="flex-1">
            <div className="card space-y-5">
              {section === 'profile' && (
                <>
                  <div>
                    <h2 className="font-semibold text-sm">Profile</h2>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      Your identity shown across projects and reviews.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-base font-semibold"
                      style={{ background: 'var(--accent-dim)', color: 'var(--accent-light)' }}
                    >
                      {(displayName || user?.email || '?')[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{displayName || 'Developer'}</div>
                      <div className="text-xs mono" style={{ color: 'var(--text-muted)' }}>{user?.email}</div>
                    </div>
                  </div>
                  <div>
                    <label className="block mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Display Name</label>
                    <input
                      type="text"
                      className="input"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      id="settings-display-name"
                    />
                  </div>
                  <div>
                    <label className="block mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Email</label>
                    <input type="email" className="input" value={user?.email || ''} disabled style={{ opacity: 0.65 }} />
                  </div>
                </>
              )}

              {section === 'personalisation' && (
                <>
                  <div>
                    <h2 className="font-semibold text-sm">Personalisation</h2>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      Select your interface theme and default analysis preferences.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'dark',   label: 'Dark',   desc: 'Graphite workspace for extended coding.' },
                      { id: 'light',  label: 'Light',  desc: 'Clean neutral surfaces for bright rooms.' },
                      { id: 'system', label: 'System', desc: 'Follow your operating system theme.' },
                    ].map((option) => {
                      const active = themeMode === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setTheme(option.id)}
                          id={`theme-option-${option.id}`}
                          className="p-3.5 rounded-lg text-left transition-colors"
                          style={{
                            background: active ? 'var(--accent-dim)' : 'var(--bg-tertiary)',
                            border: `1px solid ${active ? 'var(--accent)' : 'var(--border-default)'}`,
                          }}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{option.label}</span>
                            {active && <CheckCircle2 size={13} style={{ color: 'var(--accent-light)' }} />}
                          </div>
                          <p className="text-[11px] leading-snug" style={{ color: 'var(--text-muted)' }}>{option.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Theme Preset</label>
                      {presetId !== 'arctic' && (
                        <button
                          type="button"
                          onClick={() => { setPresetId('arctic'); applyThemePreset('arctic', theme); }}
                          className="text-[11px] hover:underline"
                          style={{ color: 'var(--accent-light)' }}
                        >
                          Reset to default
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {THEME_PRESETS.map((preset) => {
                        const active = presetId === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            id={`preset-option-${preset.id}`}
                            onClick={() => { setPresetId(preset.id); applyThemePreset(preset.id, theme); }}
                            className="p-3 rounded-lg text-left transition-colors"
                            style={{
                              background: active ? 'var(--accent-dim)' : 'var(--bg-tertiary)',
                              border: `1px solid ${active ? 'var(--accent)' : 'var(--border-default)'}`,
                            }}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <span className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{preset.name}</span>
                              <span className="inline-flex items-center gap-0.5 shrink-0">
                                {preset.swatches.map((hex) => (
                                  <span key={hex} className="w-2.5 h-2.5 rounded-full border border-black/20" style={{ background: hex }} />
                                ))}
                              </span>
                            </div>
                            <p className="text-[11px] leading-snug" style={{ color: 'var(--text-muted)' }}>{preset.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="block mb-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>AI Analysis Depth</label>
                    <div className="space-y-2">
                      {AI_DEPTHS.map((d) => (
                        <button
                          key={d.value}
                          type="button"
                          onClick={() => setAiDepth(d.value)}
                          className="w-full text-left flex items-start gap-3 p-3 rounded-md transition-colors"
                          style={{
                            background: aiDepth === d.value ? 'var(--accent-dim)' : 'var(--bg-tertiary)',
                            border: `1px solid ${aiDepth === d.value ? 'var(--accent)' : 'var(--border-default)'}`,
                          }}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>{d.label}</div>
                            <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{d.description}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {section === 'editor' && (
                <>
                  <div>
                    <h2 className="font-semibold text-sm">Editor Preferences</h2>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      Applied directly to the Monaco code editor in every workspace.
                    </p>
                  </div>
                  <div>
                    <label className="block mb-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Font Size</label>
                    <div className="flex gap-2 flex-wrap">
                      {FONT_SIZES.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setFontSize(s)}
                          className="px-3 py-1.5 rounded-md text-xs mono transition-colors"
                          style={{
                            background: fontSize === s ? 'var(--accent-dim)' : 'var(--bg-tertiary)',
                            color: fontSize === s ? 'var(--accent-light)' : 'var(--text-secondary)',
                            border: `1px solid ${fontSize === s ? 'var(--accent)' : 'var(--border-default)'}`,
                          }}
                        >
                          {s}px
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block mb-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Tab Size</label>
                    <div className="flex gap-2">
                      {TAB_SIZES.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setTabSize(s)}
                          className="px-3 py-1.5 rounded-md text-xs mono transition-colors"
                          style={{
                            background: tabSize === s ? 'var(--accent-dim)' : 'var(--bg-tertiary)',
                            color: tabSize === s ? 'var(--accent-light)' : 'var(--text-secondary)',
                            border: `1px solid ${tabSize === s ? 'var(--accent)' : 'var(--border-default)'}`,
                          }}
                        >
                          {s} spaces
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-center justify-between p-3 rounded-md cursor-pointer" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)' }}>
                    <div>
                      <div className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>Word Wrap</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Wrap long lines within the editor viewport</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={wordWrap}
                      onChange={(e) => setWordWrap(e.target.checked)}
                      className="w-4 h-4"
                      style={{ accentColor: 'var(--accent)' }}
                    />
                  </label>
                  <div>
                    <label className="block mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Default Language</label>
                    <select
                      className="input"
                      value={defaultLang}
                      onChange={(e) => setDefaultLang(e.target.value)}
                      id="settings-default-lang"
                    >
                      {['javascript', 'typescript', 'python', 'csharp', 'java', 'go', 'rust'].map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {section === 'security' && (
                <>
                  <div>
                    <h2 className="font-semibold text-sm">Security</h2>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      Changing your password revokes all active refresh tokens and requires signing in again.
                    </p>
                  </div>
                  <div>
                    <label className="block mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Current Password</label>
                    <input
                      type="password"
                      className="input"
                      placeholder="Current password"
                      id="settings-current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>New Password</label>
                    <input
                      type="password"
                      className="input"
                      placeholder="At least 8 characters"
                      id="settings-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Confirm Password</label>
                    <input
                      type="password"
                      className="input"
                      placeholder="Repeat new password"
                      id="settings-confirm-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </>
              )}

              {section === 'account' && (
                <>
                  <div>
                    <h2 className="font-semibold text-sm">Account</h2>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      Session and account metadata.
                    </p>
                  </div>
                  <div className="divide-y rounded-md overflow-hidden" style={{ border: '1px solid var(--border-default)' }}>
                    {[
                      { k: 'Email', v: user?.email || '—' },
                      { k: 'Role', v: user?.role || 'user' },
                      { k: 'Account ID', v: user?.id || '—' },
                      { k: 'Created', v: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active account' },
                    ].map((row) => (
                      <div key={row.k} className="flex items-center justify-between px-3.5 py-2.5 text-xs" style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-subtle)' }}>
                        <span style={{ color: 'var(--text-muted)' }}>{row.k}</span>
                        <span className="mono" style={{ color: 'var(--text-primary)' }}>{row.v}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2">
                    <button type="button" onClick={handleSignOut} className="btn btn-outline btn-sm" style={{ color: 'var(--error)' }}>
                      <LogOut size={13} /> Sign out
                    </button>
                  </div>
                </>
              )}

              {section !== 'account' && (
                <div className="pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="btn btn-primary btn-sm"
                    id="settings-save-btn"
                  >
                    {saved ? <><CheckCircle2 size={13} /> Saved</> : saving ? 'Saving...' : <><Save size={13} /> Save Changes</>}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
