'use client';

import React from 'react';
import { User, LogIn, LogOut, ShieldCheck, Lock } from 'lucide-react';

interface AuthBarProps {
  userEmail: string | null;
  isAuthenticated: boolean;
  onOpenLogin: () => void;
  onSignOut: () => void;
}

export function AuthBar({
  userEmail,
  isAuthenticated,
  onOpenLogin,
  onSignOut,
}: AuthBarProps) {
  return (
    <div className="border-b border-[#CBBBA7] dark:border-[#374450] bg-[#E8DDCC] dark:bg-[#182028] py-1 px-4 text-[11px] font-sans text-ink dark:text-[#EDF1F4]">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <ShieldCheck className="w-3.5 h-3.5 text-[#A65C3B] dark:text-[#D48B6A]" />
              <span className="font-semibold text-ink dark:text-[#EDF1F4]">Authorized Owner Reading Session</span>
              <span className="text-[#CBBBA7] dark:text-[#374450] hidden sm:inline">|</span>
              <span className="text-[#705F52] dark:text-[#C0B7AC] hidden sm:inline">{userEmail}</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 text-[#705F52] dark:text-[#C0B7AC]" />
              <span className="font-semibold text-ink dark:text-[#EDF1F4]">Private Broadsheet</span>
              <span className="text-[#CBBBA7] dark:text-[#374450] hidden sm:inline">|</span>
              <span className="text-[#705F52] dark:text-[#C0B7AC] hidden sm:inline">Reserved for Authorized Owner</span>
            </>
          )}
        </div>

        <div>
          {isAuthenticated ? (
            <button
              onClick={onSignOut}
              className="inline-flex items-center gap-1 text-[#705F52] dark:text-[#C0B7AC] hover:text-[#A65C3B] dark:hover:text-[#D48B6A] transition-colors uppercase tracking-wider font-semibold text-[10px]"
            >
              <LogOut className="w-3 h-3" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1 text-[#A65C3B] dark:text-[#D48B6A] hover:text-[#8D4B2E] dark:hover:text-[#E2A68C] font-semibold uppercase tracking-wider text-[10px] underline underline-offset-2"
            >
              <LogIn className="w-3 h-3" />
              <span>Owner Sign In</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
