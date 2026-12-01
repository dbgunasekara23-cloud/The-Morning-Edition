'use client';

import React from 'react';
import { Calendar, ChevronDown, RotateCcw } from 'lucide-react';

export interface EditionOption {
  dateStr: string; // YYYY-MM-DD
  relativeLabel: string; // "Today", "Yesterday", "2 Days Ago"
  displayDate: string; // e.g. "Tue, Nov 17"
  isPublished: boolean;
}

interface PastEditionsSelectorProps {
  currentDateStr: string;
  todayDateStr: string;
  options: EditionOption[];
  onSelectDate: (dateStr: string) => void;
  isLoading?: boolean;
}

export const PastEditionsSelector: React.FC<PastEditionsSelectorProps> = ({
  currentDateStr,
  todayDateStr,
  options,
  onSelectDate,
  isLoading = false,
}) => {
  const isViewingPast = currentDateStr !== todayDateStr;

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <div className="relative inline-flex items-center">
        <label htmlFor="past-editions-select" className="sr-only">
          Select Broadsheet Edition
        </label>
        <span className="absolute left-2 pointer-events-none text-[#A65C3B] dark:text-[#D48B6A]">
          <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
        </span>
        <select
          id="past-editions-select"
          value={currentDateStr}
          onChange={(e) => onSelectDate(e.target.value)}
          disabled={isLoading || options.length === 0}
          className="appearance-none pl-6 sm:pl-7 pr-6 py-1 bg-[#FFFAF2] dark:bg-[#1D252E] border border-[#CBBBA7] dark:border-[#374450] hover:border-ink dark:hover:border-[#EDF1F4] text-[10px] sm:text-xs font-sans font-medium text-ink dark:text-[#EDF1F4] uppercase tracking-wider cursor-pointer focus:outline-none focus:border-[#A65C3B] dark:focus:border-[#D48B6A] disabled:opacity-50 transition-colors rounded-sm"
          title="Browse recent published editions (Asia/Colombo)"
        >
          {options.map((opt) => (
            <option
              key={opt.dateStr}
              value={opt.dateStr}
              disabled={!opt.isPublished}
              className={opt.isPublished ? 'text-ink dark:text-[#EDF1F4] bg-[#FFFAF2] dark:bg-[#1D252E]' : 'text-[#705F52] dark:text-[#9C9388] italic bg-[#FFFAF2] dark:bg-[#1D252E]'}
            >
              {opt.relativeLabel} ({opt.displayDate}){!opt.isPublished ? ' — Unavailable' : ''}
            </option>
          ))}
        </select>
        <ChevronDown className="w-3 h-3 text-ink-muted absolute right-1.5 pointer-events-none" />
      </div>

      {/* Quick Return to Today button if currently viewing a past edition */}
      {isViewingPast && (
        <button
          type="button"
          onClick={() => onSelectDate(todayDateStr)}
          disabled={isLoading || (options.length > 0 && !options.find((o) => o.dateStr === todayDateStr)?.isPublished)}
          className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-sans font-semibold uppercase tracking-wider text-[#A65C3B] dark:text-[#D48B6A] hover:text-[#8D4B2E] dark:hover:text-[#E2A68C] hover:underline underline-offset-2 transition-colors shrink-0 disabled:opacity-40 disabled:no-underline"
          title="Return to today's published edition"
        >
          <RotateCcw className="w-2.5 h-2.5" />
          <span className="hidden xs:inline">Today</span>
        </button>
      )}
    </div>
  );
};
