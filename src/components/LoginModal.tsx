'use client';

import React, { useState } from 'react';
import { getSupabaseBrowserClient } from '../lib/supabase/browser-client';
import { X, Lock, AlertCircle } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function LoginModal({ isOpen, onClose, onSuccess }: LoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      if (data.session) {
        onSuccess();
        onClose();
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-none"
    >
      <div className="relative w-full max-w-md bg-[#FFFAF2] dark:bg-[#1D252E] border border-[#CBBBA7] dark:border-[#374450] shadow-2xl p-6 sm:p-8 text-ink dark:text-[#EDF1F4] rounded-lg">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close credentials verification"
          className="absolute top-4 right-4 p-1 text-[#705F52] dark:text-[#B4BEC8] hover:text-ink dark:hover:text-[#EDF1F4] hover:bg-[#E8DDCC] dark:hover:bg-[#26313D] rounded transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Masthead header */}
        <div className="text-center pb-4 mb-6 border-b border-[#CBBBA7] dark:border-[#374450]">
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-sans tracking-widest uppercase text-ink dark:text-[#EDF1F4] font-semibold mb-1">
            <Lock className="w-3.5 h-3.5 text-[#A65C3B] dark:text-[#D48B6A]" />
            <span>Authorized Reader Access</span>
          </div>
          <h2
            id="login-modal-title"
            className="font-serif text-2xl font-bold tracking-tight text-ink dark:text-[#EDF1F4]"
          >
            The Morning Edition
          </h2>
          <p className="text-xs font-sans text-[#705F52] dark:text-[#B4BEC8] mt-1 italic">
            Single-User Private Broadsheet · Colombo, Sri Lanka
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 bg-[#E8DDCC] dark:bg-[#182028] border border-[#A65C3B] text-ink dark:text-[#EDF1F4] text-xs font-sans rounded flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 text-[#A65C3B] flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
          <div>
            <label
              htmlFor="owner-email"
              className="block font-semibold uppercase tracking-wider text-[10px] text-ink dark:text-[#EDF1F4] mb-1"
            >
              Owner Email Address
            </label>
            <input
              id="owner-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="editor@themorningedition.internal"
              className="w-full px-3 py-2 bg-[#FFFAF2] dark:bg-[#12171D] border border-[#CBBBA7] dark:border-[#374450] text-ink dark:text-[#EDF1F4] text-sm focus:outline-none focus:border-[#A65C3B] dark:focus:border-[#D48B6A] rounded-sm"
            />
          </div>

          <div>
            <label
              htmlFor="owner-password"
              className="block font-semibold uppercase tracking-wider text-[10px] text-ink dark:text-[#EDF1F4] mb-1"
            >
              Access Password
            </label>
            <input
              id="owner-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-3 py-2 bg-[#FFFAF2] dark:bg-[#12171D] border border-[#CBBBA7] dark:border-[#374450] text-ink dark:text-[#EDF1F4] text-sm focus:outline-none focus:border-[#A65C3B] dark:focus:border-[#D48B6A] rounded-sm"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#30251F] dark:bg-[#EDF1F4] hover:bg-[#A65C3B] dark:hover:bg-white text-white dark:text-[#12171D] font-sans text-xs font-semibold tracking-wider uppercase transition-colors rounded-sm disabled:opacity-50"
            >
              {loading ? 'Verifying Credentials...' : 'Authenticate & Open Edition'}
            </button>
          </div>
        </form>

        <p className="mt-6 text-[10px] text-center text-[#705F52] dark:text-[#B4BEC8] font-sans border-t border-[#CBBBA7] dark:border-[#374450] pt-4">
          Public registration is disabled. Dispatches are strictly private to the authorized owner.
        </p>
      </div>
    </div>
  );
}
