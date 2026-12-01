'use client';

import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

export const ThemeToggle: React.FC = () => {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    const hasDark = document.documentElement.classList.contains('dark');
    setIsDark(hasDark);
  }, []);

  const toggleTheme = () => {
    const isDarkNow = !isDark;
    setIsDark(isDarkNow);

    if (isDarkNow) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // Render neutral placeholder before mount to avoid hydration mismatch
  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Theme toggle"
        className="inline-flex items-center gap-1.5 px-2 py-1 border border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] text-[#705F52] dark:text-[#C0B7AC] text-[11px] font-sans font-medium uppercase tracking-wider rounded-sm"
        disabled
      >
        <Moon className="w-3.5 h-3.5 text-[#A65C3B]" />
        <span className="hidden sm:inline text-[10px]">Dark</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light paper theme' : 'Switch to evening dark theme'}
      className="inline-flex items-center gap-1.5 px-2 py-1 border border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] hover:border-ink dark:hover:border-[#EDF1F4] text-[#705F52] dark:text-[#C0B7AC] hover:text-ink dark:hover:text-[#EDF1F4] hover:bg-[#E8DDCC] dark:hover:bg-[#26313D] text-[11px] font-sans font-medium uppercase tracking-wider transition-colors cursor-pointer rounded-sm"
    >
      {isDark ? (
        <>
          <Sun className="w-3.5 h-3.5 text-[#D48B6A]" />
          <span className="hidden sm:inline text-[10px]">Light</span>
        </>
      ) : (
        <>
          <Moon className="w-3.5 h-3.5 text-[#A65C3B]" />
          <span className="hidden sm:inline text-[10px]">Dark</span>
        </>
      )}
    </button>
  );
};
