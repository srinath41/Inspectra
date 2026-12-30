import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Zap, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ButtonLoader } from '../components/loading/InspectraLoader';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await login(form);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  // Demo quick-fill
  const fillDemo = () => {
    setForm({ email: 'demo@inspectra.dev', password: 'demo1234' });
    setError('');
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-1">
          Sign in
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: 'var(--accent-light)' }} className="font-medium hover:underline">
            Create one free
          </Link>
        </p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 px-4 py-3 rounded-lg text-sm"
          style={{ background: 'var(--error-dim)', border: '1px solid var(--error)', color: 'var(--error)' }}
        >
          {error}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label className="block mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Email
          </label>
          <div className="relative">
            <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              className="input pl-9"
              id="login-email"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Password
          </label>
          <div className="relative">
            <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              type={showPass ? 'text' : 'password'}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              autoComplete="current-password"
              className="input pl-9 pr-9"
              id="login-password"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 btn-ghost btn-icon p-0"
              style={{ color: 'var(--text-muted)' }}
            >
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full justify-center mt-2"
          id="login-submit"
          style={{ padding: '10px', fontSize: '14px' }}
        >
          {loading ? (
            <><ButtonLoader size={15} /> Signing in...</>
          ) : (
            <>Sign in <ArrowRight size={15} /></>
          )}
        </button>
      </form>

      {/* Demo access */}
      <div className="mt-4">
        <div className="relative flex items-center gap-3 mb-4">
          <hr className="flex-1" style={{ borderColor: 'var(--border-subtle)' }} />
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>or</span>
          <hr className="flex-1" style={{ borderColor: 'var(--border-subtle)' }} />
        </div>

        <button
          type="button"
          onClick={fillDemo}
          className="btn btn-outline w-full justify-center"
          style={{ padding: '10px' }}
          id="demo-access"
        >
          <Zap size={15} style={{ color: 'var(--accent-light)' }} />
          Try demo account
        </button>
      </div>
    </div>
  );
}
