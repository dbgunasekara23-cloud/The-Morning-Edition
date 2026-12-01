'use client';

import React from 'react';

export const DemonstrationBanner: React.FC = () => {
  return (
    <aside aria-label="Demonstration notice" className="bg-[#E8DDCC] dark:bg-[#182028] border-b border-[#CBBBA7] dark:border-[#374450] px-4 py-2 text-xs font-sans text-ink-light dark:text-[#C0B7AC]">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-[#A65C3B] dark:bg-[#D48B6A] rounded-full animate-pulse" />
          <span className="font-semibold tracking-wider uppercase text-ink dark:text-[#EDF1F4]">
            Phase 1 Demonstration Edition
          </span>
          <span className="text-[#CBBBA7] dark:text-[#374450]">|</span>
          <span className="text-[#705F52] dark:text-[#C0B7AC]">
            Mock editorial stories for UI & typography verification. Real news pipeline connects in Phase 2.
          </span>
        </div>
        <div className="flex items-center gap-4 text-[#705F52] dark:text-[#9C9388] text-[11px]">
          <span>Publication Schedule: <strong className="text-ink dark:text-[#EDF1F4]">07:00 Asia/Colombo (UTC+05:30)</strong></span>
          <span className="hidden sm:inline text-[#CBBBA7] dark:text-[#374450]">·</span>
          <span className="hidden sm:inline">Format: <strong className="text-ink dark:text-[#EDF1F4]">Traditional Broadsheet</strong></span>
        </div>
      </div>
    </aside>
  );
};
