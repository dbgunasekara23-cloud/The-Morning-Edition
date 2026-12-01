'use client';

import React from 'react';
import { Newspaper, Layers, Calendar, SlidersHorizontal } from 'lucide-react';

export type MobileNavTab = 'home' | 'sections' | 'archive' | 'settings';

interface MobileBottomNavProps {
  activeTab: MobileNavTab;
  onSelectHome: () => void;
  onOpenSections: () => void;
  onOpenArchive: () => void;
  onOpenSettings: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectHome,
  onOpenSections,
  onOpenArchive,
  onOpenSettings,
}) => {
  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFAF2]/95 dark:bg-[#1D252E]/95 backdrop-blur-md border-t border-[#CBBBA7] dark:border-[#374450] pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(48,37,31,0.06)]"
      aria-label="Mobile Bottom Navigation"
    >
      <div className="grid grid-cols-4 h-14">
        {/* 1. Home */}
        <button
          type="button"
          onClick={onSelectHome}
          className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
            activeTab === 'home'
              ? 'text-[#A65C3B] dark:text-[#D48B6A] font-bold'
              : 'text-[#705F52] dark:text-[#C0B7AC] hover:text-ink dark:hover:text-[#EDF1F4]'
          }`}
          aria-label="Go to Home"
        >
          <Newspaper className="w-5 h-5" />
          <span className="text-[10px] font-sans font-medium uppercase tracking-wider">
            Home
          </span>
        </button>

        {/* 2. Sections */}
        <button
          type="button"
          onClick={onOpenSections}
          className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
            activeTab === 'sections'
              ? 'text-[#A65C3B] dark:text-[#D48B6A] font-bold'
              : 'text-[#705F52] dark:text-[#C0B7AC] hover:text-ink dark:hover:text-[#EDF1F4]'
          }`}
          aria-label="Open Sections Drawer"
        >
          <Layers className="w-5 h-5" />
          <span className="text-[10px] font-sans font-medium uppercase tracking-wider">
            Sections
          </span>
        </button>

        {/* 3. Archive */}
        <button
          type="button"
          onClick={onOpenArchive}
          className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
            activeTab === 'archive'
              ? 'text-[#A65C3B] dark:text-[#D48B6A] font-bold'
              : 'text-[#705F52] dark:text-[#C0B7AC] hover:text-ink dark:hover:text-[#EDF1F4]'
          }`}
          aria-label="Browse Past Editions Archive"
        >
          <Calendar className="w-5 h-5" />
          <span className="text-[10px] font-sans font-medium uppercase tracking-wider">
            Archive
          </span>
        </button>

        {/* 4. Settings */}
        <button
          type="button"
          onClick={onOpenSettings}
          className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
            activeTab === 'settings'
              ? 'text-[#A65C3B] dark:text-[#D48B6A] font-bold'
              : 'text-[#705F52] dark:text-[#C0B7AC] hover:text-ink dark:hover:text-[#EDF1F4]'
          }`}
          aria-label="Open Settings"
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span className="text-[10px] font-sans font-medium uppercase tracking-wider">
            Settings
          </span>
        </button>
      </div>
    </nav>
  );
};
