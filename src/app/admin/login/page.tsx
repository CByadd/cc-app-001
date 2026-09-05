"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, User, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const auth = localStorage.getItem('admin_auth');
    if (auth) router.replace('/admin/dashboard');
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    await new Promise(r => setTimeout(r, 800));

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json();

      if (res.ok && json.success) {
        localStorage.setItem('admin_auth', 'true');
        localStorage.setItem('admin_auth_token', json.data.token);
        router.push('/admin/dashboard');
        return;
      }
      setError(json.error || 'Invalid credentials. Access denied.');
    } catch (err) {
      setError('Unable to reach the server. Please try again.');
    }
    setLoading(false);
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  return (
    <main className="min-h-screen bg-[#0D0E11] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorative glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#D8A452]/8 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-[#D8A452]/5 blur-[80px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Card */}
        <motion.div
          animate={shake ? { x: [-8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-[#15171C] border border-white/8 rounded-2xl p-8 sm:p-10 shadow-2xl"
        >
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#D8A452]/10 border border-[#D8A452]/20 mb-6">
              <ShieldCheck size={28} className="text-[#D8A452]" strokeWidth={1.5} />
            </div>
            <h1 className="text-3xl font-serif tracking-[0.2em] text-white mb-2">VIJOS</h1>
            <p className="text-[10px] tracking-[0.4em] text-[#D8A452]/70 font-medium">ADMIN PORTAL</p>
            <div className="h-px w-16 bg-gradient-to-r from-transparent via-[#D8A452]/40 to-transparent mx-auto mt-4" />
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            {/* Username */}
            <div className="space-y-2">
              <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold">USERNAME</label>
              <div className="relative">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" strokeWidth={1.5} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); setError(''); }}
                  placeholder="Enter username"
                  autoComplete="username"
                  className="w-full bg-[#0D0E11] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-600 outline-none focus:border-[#D8A452]/50 focus:ring-1 focus:ring-[#D8A452]/20 transition-all"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold">PASSWORD</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" strokeWidth={1.5} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  className="w-full bg-[#0D0E11] border border-white/10 rounded-xl py-3.5 pl-11 pr-12 text-sm text-white placeholder-gray-600 outline-none focus:border-[#D8A452]/50 focus:ring-1 focus:ring-[#D8A452]/20 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-[11px] text-red-400 tracking-widest bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-center"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !username || !password}
              className="w-full bg-[#D8A452] text-white py-4 text-[11px] tracking-[0.3em] font-bold rounded-xl hover:bg-[#C8943E] transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#D8A452]/20 mt-2"
            >
              {loading ? (
                <><Loader2 size={16} className="animate-spin" /> Authenticating...</>
              ) : (
                <>Authenticate <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          {/* Back to store */}
          <div className="mt-8 text-center">
            <button
              onClick={() => router.push('/')}
              className="text-[10px] text-gray-600 hover:text-[#D8A452] tracking-widest transition-colors"
            >
              ← Return to Store
            </button>
          </div>
        </motion.div>

        <p className="text-center text-[9px] text-gray-700 tracking-widest mt-6">
          VIJOS CREATIONS • SECURE ADMIN ACCESS
        </p>
      </motion.div>
    </main>
  );
}
