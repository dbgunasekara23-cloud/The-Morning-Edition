'use client';

import React from 'react';
import { FontSizeControl, ReaderFontSize } from './FontSizeControl';
import { PastEditionsSelector, EditionOption } from './PastEditionsSelector';
import { ThemeToggle } from './ThemeToggle';

interface MastheadProps {
  fontSize: ReaderFontSize;
  setFontSize: (size: ReaderFontSize) => void;
  editionDate: string;
  editionTime: string;
  volumeNumber: string;
  issueNumber: number;
  editorialNotice?: string;
  motto: string;
  // Recent editions browsing support
  currentDateStr?: string;
  todayDateStr?: string;
  editionOptions?: EditionOption[];
  onSelectDate?: (dateStr: string) => void;
  isLoadingEdition?: boolean;
}

export const Masthead: React.FC<MastheadProps> = ({
  fontSize,
  setFontSize,
  editionDate,
  editionTime,
  volumeNumber,
  issueNumber,
  editorialNotice,
  motto,
  currentDateStr,
  todayDateStr,
  editionOptions,
  onSelectDate,
  isLoadingEdition = false,
}) => {
  return (
    <header className="w-full bg-paper pt-3 sm:pt-4">
      {/* Top Folio / Metadata Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between py-1.5 border-b border-rule text-[10px] sm:text-[11px] font-sans text-ink-light tracking-wide uppercase gap-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3">
            <span>{volumeNumber} · No. {issueNumber}</span>
            <span className="text-rule">|</span>
            <span>Colombo, Sri Lanka</span>
            <span className="text-rule">|</span>
            <span className="text-ink font-semibold">{editionTime}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden md:inline text-ink-muted">Single-User Personal Edition</span>
            <span className="hidden md:inline text-rule">|</span>
            <span className="font-semibold text-ink">{editionDate}</span>
          </div>
        </div>

        {/* Editorial Sub-Folio Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between py-1.5 text-xs font-sans text-ink-light border-b border-rule-faint gap-1 text-center sm:text-left">
          <div className="text-[10px] sm:text-[11px] text-ink-muted tracking-wide uppercase">
            <span>{editorialNotice || 'Daily Publication Cycle · Verified Primary Sources Only'}</span>
          </div>
          <div className="italic font-serif text-[11px] sm:text-[12px] text-ink-muted">
            &ldquo;Veritas in Luce&rdquo; — Daily Curation for Thoughtful Minds
          </div>
        </div>

        {/* The Grand Masthead */}
        <div className="py-5 sm:py-8 text-center relative">
          <div className="inline-block relative">
            <h1 className="font-masthead text-4xl xs:text-5xl sm:text-7xl md:text-8xl lg:text-[6.25rem] text-ink select-none leading-none tracking-normal">
              The Morning Edition
            </h1>
          </div>
          <p className="mt-2.5 sm:mt-3 font-serif italic text-xs sm:text-sm md:text-base text-ink-light tracking-wider max-w-2xl mx-auto px-2">
            {motto}
          </p>
        </div>

        {/* Double Rule Header Boundary */}
        <div className="rule-double pt-1" />

        {/* Section Navigation & Reader Utility Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between py-2 border-b-2 border-ink gap-3">
          <nav className="w-full md:w-auto flex items-center justify-start md:justify-center overflow-x-auto no-scrollbar py-1 gap-x-3 sm:gap-x-5 text-[11px] sm:text-xs font-sans font-semibold tracking-wider uppercase text-ink whitespace-nowrap">
            <a href="#lead-story" className="hover:text-[#A65C3B] dark:hover:text-[#D48B6A] transition-colors py-0.5">
              The Lead
            </a>
            <span className="text-[#CBBBA7] dark:text-[#374450] hidden sm:inline">·</span>
            <a href="#ai-ml" className="hover:text-[#A65C3B] dark:hover:text-[#D48B6A] transition-colors py-0.5">
              AI & Machine Learning
            </a>
            <span className="text-[#CBBBA7] dark:text-[#374450] hidden sm:inline">·</span>
            <a href="#tech-software" className="hover:text-[#A65C3B] dark:hover:text-[#D48B6A] transition-colors py-0.5">
              Technology & Software
            </a>
            <span className="text-[#CBBBA7] dark:text-[#374450] hidden sm:inline">·</span>
            <a href="#world-news" className="hover:text-[#A65C3B] dark:hover:text-[#D48B6A] transition-colors py-0.5">
              World News
            </a>
            <span className="text-[#CBBBA7] dark:text-[#374450] hidden sm:inline">·</span>
            <a href="#good-news" className="hover:text-[#A65C3B] dark:hover:text-[#D48B6A] transition-colors py-0.5">
              Good News
            </a>
            <span className="text-[#CBBBA7] dark:text-[#374450] hidden sm:inline">·</span>
            <a href="#worth-learning" className="hover:text-[#A65C3B] dark:hover:text-[#D48B6A] transition-colors py-0.5">
              Worth Learning
            </a>
          </nav>

          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2 sm:gap-3 no-print">
            {editionOptions && editionOptions.length > 0 && onSelectDate && (
              <PastEditionsSelector
                currentDateStr={currentDateStr || ''}
                todayDateStr={todayDateStr || ''}
                options={editionOptions}
                onSelectDate={onSelectDate}
                isLoading={isLoadingEdition}
              />
            )}
            <FontSizeControl fontSize={fontSize} setFontSize={setFontSize} />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => window.print()}
              className="text-[11px] sm:text-xs uppercase font-sans tracking-wider border border-[#CBBBA7] dark:border-[#374450] px-2 sm:px-2.5 py-1 text-[#705F52] dark:text-[#C0B7AC] hover:text-ink dark:hover:text-[#EDF1F4] hover:border-ink dark:hover:border-[#EDF1F4] hover:bg-[#E8DDCC] dark:hover:bg-[#26313D] transition-colors bg-[#FFFAF2] dark:bg-[#1D252E] rounded-sm"
              title="Print Broad-Sheet Edition"
            >
              Print
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
