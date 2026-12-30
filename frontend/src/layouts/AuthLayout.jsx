import React from 'react';
import { Outlet, useLocation, Navigate } from 'react-router-dom';
import { Terminal, ShieldCheck, GitCompare, Search, Layers } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import InspectraLogo from '../components/brand/InspectraLogo';

const CAPABILITIES = [
  { icon: ShieldCheck, label: 'Static analysis and security review across seven languages' },
  { icon: Terminal, label: 'Isolated container execution with runtime diagnostics' },
  { icon: GitCompare, label: 'Explicit diff-based auto-fix before modifying source code' },
  { icon: Search, label: 'Vector similarity lookup against known bug patterns' },
  { icon: Layers, label: 'Persistent multi-file workspaces and review history' },
];

export default function AuthLayout() {
  const { isAuthenticated, isInitialized } = useAuthStore();
  const location = useLocation();

  if (isInitialized && isAuthenticated) {
    const from = location.state?.from?.pathname || '/dashboard';
    return <Navigate to={from} replace />;
  }

  return (
    <div className="h-screen flex" style={{ background: 'var(--bg-primary)' }}>
      {/* Left — restrained product overview */}
      <div
        className="hidden lg:flex w-[44%] flex-col justify-between p-12"
        style={{ background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-subtle)' }}
      >
        <div>
          <div className="mb-14">
            <InspectraLogo size={30} showWordmark />
          </div>

          <h1
            className="text-2xl font-semibold leading-snug mb-3 max-w-sm"
            style={{ color: 'var(--text-primary)' }}
          >
            Code review, execution, and debugging in one workspace.
          </h1>
          <p className="text-sm leading-relaxed max-w-sm" style={{ color: 'var(--text-secondary)' }}>
            Inspect source files, run isolated checks, and review targeted patches with transparent provenance.
          </p>
        </div>

        <ul className="space-y-3.5 max-w-sm">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.label} className="flex items-start gap-3">
                <Icon size={15} className="mt-0.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                <span className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {item.label}
                </span>
              </li>
            );
          })}
        </ul>

        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Inspectra Engineering Platform
        </p>
      </div>

      {/* Right — form panel */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-sm">
          <div className="flex lg:hidden mb-8">
            <InspectraLogo size={28} showWordmark />
          </div>

          <Outlet />
        </div>
      </div>
    </div>
  );
}
