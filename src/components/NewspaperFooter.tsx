import React from 'react';

export const NewspaperFooter: React.FC = () => {
  return (
    <footer className="w-full bg-paper pt-12 pb-16 mt-16 border-t-2 border-ink dark:border-[#EDF1F4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Decorative Colophon Row */}
        <div className="text-center pb-6 border-b border-rule dark:border-[#374450]">
          <h2 className="font-headline text-3xl sm:text-4xl font-bold uppercase tracking-tight text-ink dark:text-[#EDF1F4]">
            The Morning Edition
          </h2>
          <p className="font-serif italic text-sm text-ink-muted dark:text-[#8E9BA7] mt-1 max-w-xl mx-auto">
            Printed digitally every morning at 07:00 Asia/Colombo (UTC+05:30) for dedicated personal inquiry.
          </p>
        </div>

        {/* 3-Column Editorial Information */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8 border-b border-rule dark:border-[#374450] text-xs font-serif text-ink-light dark:text-[#B4BEC8] leading-relaxed">
          {/* Column 1: Editorial Policy */}
          <div>
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-ink dark:text-[#EDF1F4] mb-2">
              Editorial Policy
            </h3>
            <p className="mb-2">
              The Morning Edition synthesizes real, verifiable world dispatches, peer-reviewed computer science literature, and technological developments without clickbait, engagement manipulation, or unverified claims.
            </p>
            <p className="text-[11px] text-ink-muted dark:text-[#8E9BA7]">
              Source credibility, primary origin citations, and exact publication timestamps accompany every dispatch.
            </p>
          </div>

          {/* Column 2: Architecture & Cadence */}
          <div>
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-ink dark:text-[#EDF1F4] mb-2">
              Automated Publishing Cadence
            </h3>
            <ul className="space-y-1.5 font-sans text-xs">
              <li>• Ingestion cycle starts daily at <strong>06:15 Asia/Colombo</strong></li>
              <li>• Editorial edition locked and published at <strong>07:00 Asia/Colombo</strong></li>
              <li>• Redundant edition archiving & fallback retention enabled</li>
              <li>• Multi-source verification via Gemini editorial engine</li>
            </ul>
          </div>

          {/* Column 3: Colophon & Technical Foundation */}
          <div>
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-ink dark:text-[#EDF1F4] mb-2">
              Technical Colophon
            </h3>
            <p className="font-sans text-[11px] text-[#705F52] dark:text-[#8E9BA7] leading-relaxed">
              Typeset in <strong>Times New Roman</strong>, <strong>Playfair Display</strong>, and <strong>Inter</strong> on Warm Vintage Linen (#F5EFE5) and Dark Slate (#12171D). Engineered with Next.js, TypeScript, Tailwind CSS, Supabase, and Google Gemini.
            </p>
            <div className="mt-3 p-2 bg-[#E8DDCC] dark:bg-[#182028] border border-[#CBBBA7] dark:border-[#374450] rounded-sm text-[10px] font-sans text-ink dark:text-[#EDF1F4]">
              <span className="font-bold text-[#A65C3B] dark:text-[#D48B6A]">PUBLICATION STATUS:</span> Single-user digital broadsheet. Row-Level Security active.
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Masthead Sign-off */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] font-sans text-[#705F52] dark:text-[#8E9BA7] gap-2">
          <span>The Morning Edition · Single-User Private Edition · Asia/Colombo (UTC+05:30)</span>
          <div className="flex items-center gap-4">
            <a href="#top" className="hover:text-[#A65C3B] dark:hover:text-[#D48B6A] uppercase tracking-wider transition-colors">
              Top of Edition ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
