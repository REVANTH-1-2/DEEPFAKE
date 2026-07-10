import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, User, Mail, Lock, AlertTriangle, Key } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    if (password && password !== confirmPassword) {
      setError('Passcodes do not match. Please verify.');
      setLoading(false);
      return;
    }

    try {
      await updateProfile(
        name !== user?.name ? name : undefined,
        email !== user?.email ? email : undefined,
        password || undefined
      );
      setSuccess(true);
      setPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to update operator profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Page header */}
      <div>
        <h2 className="text-xl font-bold font-mono-cyber text-cyber-cyan tracking-wider flex items-center space-x-2">
          <Key className="h-5 w-5" />
          <span>OPERATOR_CREDENTIALS</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1 font-mono-cyber">
          MANAGE PORT SECURITY, ACCESS TOKENS, AND CORE CONFIGS
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-start space-x-3 text-xs text-cyber-crimson font-mono-cyber">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-500/10 border border-cyber-emerald/20 rounded-lg text-xs text-cyber-emerald font-mono-cyber flex items-center space-x-2">
          <ShieldCheck className="h-4 w-4" />
          <span>OPERATOR PROFILE UPDATED SUCCESSFULLY. ACCESS PRIVILEGES PRESERVED.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-xl border border-cyber-border space-y-5 font-mono-cyber text-xs">
        {/* Name */}
        <div className="space-y-1.5">
          <label className="text-slate-400 block font-semibold">OPERATOR PROFILE NAME</label>
          <div className="relative">
            <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-700/50 rounded-lg py-2.5 pl-10 pr-4 text-slate-200 focus:outline-none focus:border-cyber-cyan"
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-slate-400 block font-semibold">SECURE GATEWAY EMAIL</label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-700/50 rounded-lg py-2.5 pl-10 pr-4 text-slate-200 focus:outline-none focus:border-cyber-cyan"
            />
          </div>
        </div>

        {/* Password */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="space-y-1.5">
            <label className="text-slate-400 block font-semibold">NEW ENCRYPTION PASSCODE</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="LEAVE EMPTY TO RETAIN..."
                className="w-full bg-slate-950/60 border border-slate-700/50 rounded-lg py-2.5 pl-10 pr-4 text-slate-200 focus:outline-none focus:border-cyber-cyan placeholder:text-slate-700"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-400 block font-semibold">CONFIRM NEW PASSCODE</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="LEAVE EMPTY TO RETAIN..."
                className="w-full bg-slate-950/60 border border-slate-700/50 rounded-lg py-2.5 pl-10 pr-4 text-slate-200 focus:outline-none focus:border-cyber-cyan placeholder:text-slate-700"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 bg-cyan-500/10 border border-cyber-cyan hover:bg-cyber-cyan hover:text-cyber-dark text-cyber-cyan font-bold tracking-widest uppercase rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? 'SYNCING PORT...' : 'SYNC CONFIGS'}
        </button>
      </form>
    </div>
  );
};
