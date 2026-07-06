'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';

export default function VerifyEmailPage() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { verifyEmail, user } = useAuth();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) {
      setError('Please enter the verification code');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await verifyEmail(code);
      setSuccess('Email verified successfully! Redirecting...');
    } catch (err: any) {
      setError(err.message || 'Verification failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10">
      <div className="w-full max-w-md glass-card rounded-3xl p-8 border-gray-200/10 shadow-2xl relative">
        <div className="text-center mb-8">
          <KeyRound className="mx-auto text-purple-500 mb-4" size={40} />
          <h2 className="text-3xl font-extrabold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
            Verify Email
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            We sent a verification code to <br />
            <span className="font-semibold text-slate-800 dark:text-slate-200">{user?.email || 'your email'}</span>
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-center gap-2.5">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-500 text-sm flex items-center gap-2.5">
            <CheckCircle2 size={16} className="text-green-500" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">6-Digit Code</label>
            <input
              type="text"
              maxLength={6}
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full text-center tracking-[0.5em] font-mono text-2xl py-4 rounded-xl border border-gray-200/10 dark:border-gray-800/40 bg-gray-50/5 focus:border-blue-500 focus:outline-none transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm hover:opacity-95 transition-all disabled:opacity-50"
          >
            {loading ? 'Verifying...' : 'Verify Code'}
          </button>
        </form>

        <div className="mt-8 p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10 text-xs text-blue-500 dark:text-blue-400 leading-relaxed text-center">
          💡 **Demo Simulation Notice:** <br />
          The verification code has been logged to the **Node.js backend terminal log** during registration. Please check it to proceed.
        </div>
      </div>
    </div>
  );
}
