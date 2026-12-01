'use client';

import React from 'react';
import { Lightbulb, ExternalLink } from 'lucide-react';
import { DailyCuriosity as DailyCuriosityType } from '../types/newspaper';

interface DailyCuriosityProps {
  curiosity: DailyCuriosityType | null | undefined;
}

export const DailyCuriosity: React.FC<DailyCuriosityProps> = ({ curiosity }) => {
  if (!curiosity) return null;

  return (
    <section id="daily-curiosity" className="mb-8 scroll-mt-16 md:scroll-mt-6">
      {/* Editorial Rule Header */}
      <div className="border-t-2 border-b border-ink dark:border-[#374450] py-1.5 mb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-[#A65C3B]/10 dark:bg-[#D48B6A]/15 text-[#A65C3B] dark:text-[#D48B6A]">
              <Lightbulb className="w-3.5 h-3.5" />
            </span>
            <span className="text-[11px] font-sans font-bold uppercase tracking-widest text-[#A65C3B] dark:text-[#D48B6A]">
              DAILY CURIOSITY DISPATCH
            </span>
          </div>
          <span className="text-xs font-serif italic text-ink-light dark:text-[#B4BEC8]">
            One fascinating fact, every morning.
          </span>
        </div>
      </div>

      {/* Main Content Box */}
      <div className="bg-[#FFFAF2] dark:bg-[#1D252E] border border-[#CBBBA7] dark:border-[#374450] p-4 sm:p-5 relative rounded-lg sm:rounded shadow-none">
        <div className="max-w-4xl">
          {/* Category Tag & Date */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-[10px] sm:text-[11px] font-sans font-bold uppercase tracking-wider text-[#A65C3B] dark:text-[#D48B6A] bg-paper-tint dark:bg-[#182028] px-2 py-0.5 border border-[#CBBBA7]/60 dark:border-[#374450]">
              {curiosity.topic}
            </span>
            <span className="text-xs font-sans text-ink-muted dark:text-[#8E9BA7]">
              {curiosity.editionDate}
            </span>
          </div>

          {/* Fact Headline */}
          <h3 className="font-headline font-bold text-xl sm:text-2xl text-ink dark:text-[#EDF1F4] leading-snug mb-2">
            {curiosity.headline}
          </h3>

          {/* Explanation in classical serif typography */}
          <p className="font-serif text-[16px] sm:text-[17px] text-ink dark:text-[#EDF1F4] leading-[1.6] mb-3">
            {curiosity.explanation}
          </p>

          {/* Source Citation */}
          <div className="pt-2 border-t border-rule/60 dark:border-[#374450]/60 flex items-center justify-between text-xs font-sans text-ink-muted dark:text-[#8E9BA7]">
            <span className="italic font-serif text-[13px]">
              Verifiable Primary Source
            </span>
            <a
              href={curiosity.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#A65C3B] dark:text-[#D48B6A] hover:text-[#8D4B2E] dark:hover:text-[#E2A082] font-medium hover:underline underline-offset-2 transition-colors"
            >
              <span>View Citation</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
