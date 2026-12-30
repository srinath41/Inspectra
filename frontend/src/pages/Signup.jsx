import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ButtonLoader } from '../components/loading/InspectraLoader';
import toast from 'react-hot-toast';

const requirements = [
  { id: 'len',   label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { id: 'upper', label: 'One uppercase letter',   test: (p) => /[A-Z]/.test(p) },
  { id: 'num',   label: 'One number',             test: (p) => /\d/.test(p) },
];

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ displayName: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const isPasswordValid = requirements.every((r) => r.test(form.password));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.displayName || !form.email || !form.password) {
      setError('Please fill in all fields');
      return;
    }
    if (!isPasswordValid) {
      setError('Password does not meet requirements');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to Inspectra.');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-1">
          Create account
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent-light)' }} className="font-medium hover:underline">
            Sign in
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
        {/* Display name */}
        <div>
          <label className="block mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Display name
          </label>
          <div className="relative">
            <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              name="displayName"
              value={form.displayName}
              onChange={handleChange}
              placeholder="Alex Chen"
              className="input pl-9"
              id="signup-name"
            />
          </div>
        </div>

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
              id="signup-email"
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
              placeholder="Create a strong password"
              className="input pl-9 pr-9"
              id="signup-password"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          {/* Password requirements */}
          {form.password.length > 0 && (
            <div className="mt-2 space-y-1">
              {requirements.map((r) => {
                const ok = r.test(form.password);
                return (
                  <div key={r.id} className="flex items-center gap-2">
                    <CheckCircle2
                      size={12}
                      style={{ color: ok ? 'var(--success)' : 'var(--text-muted)', flexShrink: 0 }}
                    />
                    <span className="text-xs" style={{ color: ok ? 'var(--success)' : 'var(--text-muted)' }}>
                      {r.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full justify-center mt-2"
          id="signup-submit"
          style={{ padding: '10px', fontSize: '14px' }}
        >
          {loading ? (
            <><ButtonLoader size={15} /> Creating account...</>
          ) : (
            <>Create account <ArrowRight size={15} /></>
          )}
        </button>
      </form>

      <p className="mt-4 text-xs text-center" style={{ color: 'var(--text-muted)' }}>
        By creating an account you agree to our Terms of Service.
      </p>
    </div>
  );
}
