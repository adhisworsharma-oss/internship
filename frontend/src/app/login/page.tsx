'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Mail, Lock, AlertCircle, ArrowRight, Chrome } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, googleLogin, token } = useAuth();
  const router = useRouter();

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (token) {
      router.push('/dashboard');
    }
  }, [token, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      // Mock Google OAuth login data
      const mockGoogleUser = {
        email: 'scholar.alex@university.edu',
        name: 'Alex Scholar',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=256&h=256&fit=crop',
        googleId: 'g_auth_' + Math.random().toString(36).substring(2, 9),
      };
      await googleLogin(mockGoogleUser.email, mockGoogleUser.name, mockGoogleUser.avatar, mockGoogleUser.googleId);
    } catch (err: any) {
      setError(err.message || 'Google Login failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10">
      <div className="w-full max-w-md glass-card rounded-3xl p-8 border-gray-200/10 shadow-2xl relative overflow-hidden">
        {/* Decorative subtle glows */}
        <div className="absolute top-[-20%] right-[-20%] w-32 h-32 bg-blue-500/10 rounded-full blur-2xl" />
        <div className="absolute bottom-[-20%] left-[-20%] w-32 h-32 bg-purple-500/10 rounded-full blur-2xl" />

        <div className="text-center mb-8 relative z-10">
          <h2 className="text-3xl font-extrabold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
            Welcome Back
          </h2>
          <p className="text-sm text-gray-500 mt-2">Log in to manage your exams and schedules</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-center gap-2.5">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="email"
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 focus:bg-gray-50/15 focus:border-blue-500 focus:outline-none transition-all text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Password</label>
              <Link href="/forgot-password" className="text-xs text-blue-500 hover:underline">Forgot password?</Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 focus:bg-gray-50/15 focus:border-blue-500 focus:outline-none transition-all text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01]"
          >
            {loading ? 'Signing in...' : 'Sign In'} <ArrowRight size={16} />
          </button>
        </form>

        <div className="my-6 flex items-center justify-between text-xs text-gray-400">
          <div className="h-[1px] bg-gray-200/10 flex-1" />
          <span className="px-3">or</span>
          <div className="h-[1px] bg-gray-200/10 flex-1" />
        </div>

        {/* Google OAuth simulation */}
        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-3.5 rounded-xl border border-gray-200/10 hover:bg-gray-100/5 transition-all text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Chrome size={16} className="text-blue-500" /> Continue with Google
        </button>

        <p className="mt-8 text-center text-xs text-gray-400">
          Don't have an account?{' '}
          <Link href="/register" className="text-purple-500 font-semibold hover:underline">
            Register now
          </Link>
        </p>
      </div>
    </div>
  );
}
