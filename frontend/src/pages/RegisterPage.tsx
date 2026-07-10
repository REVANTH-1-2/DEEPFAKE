import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, Mail, User, Eye, EyeOff, AlertTriangle } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (password !== confirmPassword) {
      setError('Passcodes do not match. Verify entries.');
      setLoading(false);
      return;
    }

    try {
      await register(name, email, password);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Operator registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cyber-gradient bg-grid flex items-center justify-center p-6 relative">
      <div className="absolute h-96 w-96 rounded-full bg-cyber-cyan/5 blur-3xl pointer-events-none top-1/4 left-1/4" />
      <div className="absolute h-96 w-96 rounded-full bg-cyber-emerald/5 blur-3xl pointer-events-none bottom-1/4 right-1/4" />

      <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-cyber-border shadow-cyber relative">
        <div className="text-center mb-8">
          <div className="inline-flex bg-cyan-500/10 p-3 rounded-xl border border-cyan-500/30 mb-4">
            <Shield className="h-8 w-8 text-cyber-cyan animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold font-mono-cyber tracking-wider text-slate-100 uppercase">
            OPERATOR REGISTRATION
          </h2>
          <p className="text-xs text-slate-400 mt-2 font-mono-cyber">
            PROVISION SECURITY PORT & CREDENTIALS
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-start space-x-3 text-xs text-cyber-crimson font-mono-cyber">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-emerald-500/10 border border-cyber-emerald/20 rounded-lg text-xs text-cyber-emerald font-mono-cyber text-center">
            OPERATOR REGISTERED. REDIRECTING TO TERMINAL...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 font-mono-cyber block">
              OPERATOR FULL NAME
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Agent Johnson"
                className="w-full bg-slate-950/60 border border-slate-700/50 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyber-cyan transition-colors"
              />
            </div>
          </div>

          {/* Email field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 font-mono-cyber block">
              IDENTIFICATION (EMAIL)
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@deepshield.net"
                className="w-full bg-slate-950/60 border border-slate-700/50 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyber-cyan transition-colors"
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 font-mono-cyber block">
              ACCESS PASSCODE
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-slate-950/60 border border-slate-700/50 rounded-xl py-3 pl-11 pr-11 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyber-cyan transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>

          {/* Confirm Password field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 font-mono-cyber block">
              CONFIRM ACCESS PASSCODE
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-slate-950/60 border border-slate-700/50 rounded-xl py-3 pl-11 pr-11 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyber-cyan transition-colors"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-cyber-dark font-mono-cyber font-bold py-3 rounded-xl transition-all duration-300 shadow-cyber-glow hover:shadow-emerald-500/20 disabled:opacity-50 text-sm tracking-widest uppercase mt-4"
          >
            {loading ? 'REGISTERING OPERATOR...' : 'REGISTER TERMINAL'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400 font-mono-cyber">
          <span>Already registered? </span>
          <Link to="/login" className="text-cyber-cyan hover:underline ml-1">
            Access Terminal
          </Link>
        </div>
      </div>
    </div>
  );
};
