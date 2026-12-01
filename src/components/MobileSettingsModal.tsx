'use client';

import React, { useEffect, useState } from 'react';
import {
  SlidersHorizontal,
  X,
  Sun,
  Moon,
  Printer,
  LogOut,
  LogIn,
  Type,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { ReaderFontSize } from './FontSizeControl';

interface MobileSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  fontSize: ReaderFontSize;
  setFontSize: (size: ReaderFontSize) => void;
  isAuthenticated: boolean;
  userEmail: string | null;
  onOpenLogin: () => void;
  onSignOut: () => void;
}

export const MobileSettingsModal: React.FC<MobileSettingsModalProps> = ({
  isOpen,
  onClose,
  fontSize,
  setFontSize,
  isAuthenticated,
  userEmail,
  onOpenLogin,
  onSignOut,
}) => {
  const [isDark, setIsDark] = useState<boolean>(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSetTheme = (theme: 'light' | 'dark') => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    }
  };

  const handlePrint = () => {
    onClose();
    setTimeout(() => {
      window.print();
    }, 200);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 md:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Settings"
    >
      <div
        className="w-full max-w-md bg-[#FFFAF2] dark:bg-[#12171D] border-t sm:border border-[#CBBBA7] dark:border-[#374450] shadow-2xl rounded-t-xl sm:rounded flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] flex items-center justify-between rounded-t-xl sm:rounded-t">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-[#A65C3B] dark:text-[#D48B6A]" />
            <h2 className="font-headline font-bold text-lg text-ink dark:text-[#EDF1F4] leading-tight">
              Settings & Preferences
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-ink-light dark:text-[#B4BEC8] hover:text-ink dark:hover:text-[#EDF1F4] border border-[#CBBBA7] dark:border-[#374450] rounded"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 space-y-5 overflow-y-auto">
          {/* 1. Theme Setting */}
          <div>
            <label className="block text-xs font-sans font-bold uppercase tracking-wider text-ink-muted dark:text-[#8E9BA7] mb-2">
              Appearance Theme
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSetTheme('light')}
                className={`p-3 border flex items-center justify-center gap-2 font-sans text-xs font-semibold uppercase tracking-wider transition-colors rounded-lg sm:rounded ${
                  !isDark
                    ? 'border-[#A65C3B] bg-[#FFFAF2] text-[#A65C3B] shadow-sm ring-1 ring-[#A65C3B]'
                    : 'border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] text-ink-light dark:text-[#B4BEC8]'
                }`}
              >
                <Sun className="w-4 h-4 text-[#A65C3B]" />
                <span>Light Paper</span>
                {!isDark && <Check className="w-3.5 h-3.5 ml-1" />}
              </button>

              <button
                type="button"
                onClick={() => handleSetTheme('dark')}
                className={`p-3 border flex items-center justify-center gap-2 font-sans text-xs font-semibold uppercase tracking-wider transition-colors rounded-lg sm:rounded ${
                  isDark
                    ? 'border-[#D48B6A] bg-[#1D252E] text-[#D48B6A] shadow-sm ring-1 ring-[#D48B6A]'
                    : 'border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] text-ink-light dark:text-[#B4BEC8]'
                }`}
              >
                <Moon className="w-4 h-4 text-[#D48B6A]" />
                <span>Evening Dark</span>
                {isDark && <Check className="w-3.5 h-3.5 ml-1" />}
              </button>
            </div>
          </div>

          {/* 2. Reading Font Size */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-sans font-bold uppercase tracking-wider text-ink-muted dark:text-[#8E9BA7]">
                Reading Typography Scale
              </label>
              <Type className="w-3.5 h-3.5 text-ink-muted dark:text-[#8E9BA7]" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFontSize('normal')}
                className={`py-2 px-1 text-center border font-sans text-xs font-medium uppercase tracking-wider transition-colors rounded-lg sm:rounded ${
                  fontSize === 'normal'
                    ? 'border-[#A65C3B] dark:border-[#D48B6A] bg-[#FFFAF2] dark:bg-[#1D252E] text-[#A65C3B] dark:text-[#D48B6A] font-bold shadow-sm'
                    : 'border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] text-ink-light dark:text-[#B4BEC8]'
                }`}
              >
                Normal (18px)
              </button>

              <button
                type="button"
                onClick={() => setFontSize('large')}
                className={`py-2 px-1 text-center border font-sans text-xs font-medium uppercase tracking-wider transition-colors rounded-lg sm:rounded ${
                  fontSize === 'large'
                    ? 'border-[#A65C3B] dark:border-[#D48B6A] bg-[#FFFAF2] dark:bg-[#1D252E] text-[#A65C3B] dark:text-[#D48B6A] font-bold shadow-sm'
                    : 'border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] text-ink-light dark:text-[#B4BEC8]'
                }`}
              >
                Large (20px)
              </button>

              <button
                type="button"
                onClick={() => setFontSize('editorial')}
                className={`py-2 px-1 text-center border font-sans text-xs font-medium uppercase tracking-wider transition-colors rounded-lg sm:rounded ${
                  fontSize === 'editorial'
                    ? 'border-[#A65C3B] dark:border-[#D48B6A] bg-[#FFFAF2] dark:bg-[#1D252E] text-[#A65C3B] dark:text-[#D48B6A] font-bold shadow-sm'
                    : 'border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] text-ink-light dark:text-[#B4BEC8]'
                }`}
              >
                Editorial (22px)
              </button>
            </div>
          </div>

          {/* 3. Print Edition */}
          <div>
            <label className="block text-xs font-sans font-bold uppercase tracking-wider text-ink-muted dark:text-[#8E9BA7] mb-2">
              Broad-Sheet Printing
            </label>
            <button
              type="button"
              onClick={handlePrint}
              className="w-full p-3 bg-[#FFFAF2] dark:bg-[#1D252E] border border-[#CBBBA7] dark:border-[#374450] hover:border-[#A65C3B] dark:hover:border-[#D48B6A] flex items-center justify-center gap-2 text-xs font-sans font-semibold uppercase tracking-wider text-ink dark:text-[#EDF1F4] transition-colors rounded-lg sm:rounded"
            >
              <Printer className="w-4 h-4 text-ink-muted dark:text-[#8E9BA7]" />
              <span>Print Complete Edition</span>
            </button>
          </div>

          {/* 4. Owner Authentication & Status */}
          <div className="pt-3 border-t border-[#CBBBA7] dark:border-[#374450]">
            <label className="block text-xs font-sans font-bold uppercase tracking-wider text-ink-muted dark:text-[#8E9BA7] mb-2">
              Owner Security & Access
            </label>

            {isAuthenticated ? (
              <div className="p-3 bg-[#FFFAF2] dark:bg-[#1D252E] border border-[#CBBBA7] dark:border-[#374450] rounded-lg sm:rounded space-y-2.5">
                <div className="flex items-center gap-2 text-xs">
                  <ShieldCheck className="w-4 h-4 text-[#A65C3B] dark:text-[#D48B6A]" />
                  <span className="font-semibold text-ink dark:text-[#EDF1F4]">
                    Authenticated Owner Session
                  </span>
                </div>
                {userEmail && (
                  <p className="text-[11px] font-mono text-ink-light dark:text-[#B4BEC8] truncate">
                    {userEmail}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSignOut();
                  }}
                  className="w-full py-2 bg-paper-tint dark:bg-[#182028] border border-[#CBBBA7] dark:border-[#374450] hover:border-[#A65C3B] dark:hover:border-[#D48B6A] flex items-center justify-center gap-1.5 text-xs font-sans font-semibold uppercase tracking-wider text-ink dark:text-[#EDF1F4] transition-colors rounded"
                >
                  <LogOut className="w-3.5 h-3.5 text-ink-muted dark:text-[#8E9BA7]" />
                  <span>Sign Out of Broadsheet</span>
                </button>
              </div>
            ) : (
              <div className="p-3 bg-[#FFFAF2] dark:bg-[#1D252E] border border-[#CBBBA7] dark:border-[#374450] rounded-lg sm:rounded space-y-2">
                <p className="text-xs font-serif italic text-ink-light dark:text-[#B4BEC8]">
                  This edition is private and restricted to the authorized owner.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLogin();
                  }}
                  className="w-full py-2.5 bg-ink dark:bg-[#EDF1F4] text-white dark:text-[#12171D] hover:bg-[#A65C3B] dark:hover:bg-white flex items-center justify-center gap-1.5 text-xs font-sans font-semibold uppercase tracking-wider transition-colors rounded"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In as Authorized Owner</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] flex justify-end rounded-b-xl sm:rounded-b">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-paper-tint dark:bg-[#182028] border border-[#CBBBA7] dark:border-[#374450] text-xs font-sans font-semibold text-ink dark:text-[#EDF1F4] rounded"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
