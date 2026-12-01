'use client';

import React from 'react';
import { Menu } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface MobileHeaderProps {
  editionDate: string;
  onOpenSections: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({
  editionDate,
  onOpenSections,
}) => {
  return (
    <header className="md:hidden sticky top-0 z-40 bg-[#FFFAF2]/95 dark:bg-[#12171D]/95 backdrop-blur-md border-b border-[#CBBBA7] dark:border-[#374450] px-3 py-2 transition-colors">
      <div className="flex items-center justify-between">
        {/* Left: Hamburger Menu Icon */}
        <button
          type="button"
          onClick={onOpenSections}
          className="p-2 -ml-1 text-ink dark:text-[#EDF1F4] hover:text-[#A65C3B] dark:hover:text-[#D48B6A] transition-colors rounded focus:outline-none focus:ring-1 focus:ring-ink"
          aria-label="Open editorial sections menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Center: Publication Name & Date Subtitle */}
        <div className="text-center flex-1 px-2 min-w-0">
          <h1 className="font-masthead text-xl sm:text-2xl font-bold tracking-tight text-ink dark:text-[#EDF1F4] leading-tight truncate">
            The Morning Edition
          </h1>
          <p className="text-[10px] font-sans font-medium text-ink-muted dark:text-[#8E9BA7] uppercase tracking-wider truncate -mt-0.5">
            {editionDate}
          </p>
        </div>

        {/* Right: Theme Toggle */}
        <div className="flex items-center shrink-0">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};
