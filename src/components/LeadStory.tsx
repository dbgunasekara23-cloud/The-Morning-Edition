'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Article } from '../types/newspaper';
import { ExternalLink, Clock, BookOpen } from 'lucide-react';

interface LeadStoryProps {
  article: Article;
  onReadMore: (article: Article) => void;
}

export const LeadStory: React.FC<LeadStoryProps> = ({ article, onReadMore }) => {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(article.imageUrl && !imgError);

  const formattedTime = new Date(article.originalPublishedAt).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Colombo',
  });

  return (
    <article id="lead-story" className="mb-6 pb-4 border-b-2 border-ink dark:border-[#374450] scroll-mt-16 md:scroll-mt-6">
      {/* Top Section Kicker Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-sans font-bold tracking-widest uppercase text-[#A65C3B] dark:text-[#D48B6A] bg-[#FFFAF2] dark:bg-[#1D252E] px-2 py-0.5 border border-[#CBBBA7] dark:border-[#374450]">
            {article.kicker || 'FRONT PAGE · LEAD DISPATCH'}
          </span>
          {article.isDemonstration && (
            <span className="text-[10px] font-sans font-semibold uppercase tracking-wider text-ink-muted dark:text-[#8E9BA7] bg-paper-tint dark:bg-[#182028] border border-rule dark:border-[#374450] px-1.5 py-0.2">
              Demonstration Content
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs font-sans text-ink-muted dark:text-[#8E9BA7]">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-ink-light dark:text-[#B4BEC8]" />
            {article.readingTimeMinutes} min read
          </span>
          <span>·</span>
          <span>{formattedTime} Asia/Colombo</span>
        </div>
      </div>

      {/* Main Front-Page Headline */}
      <h1
        onClick={() => onReadMore(article)}
        className="font-headline text-3xl sm:text-4xl md:text-5xl lg:text-[48px] font-black text-ink dark:text-[#EDF1F4] hover:text-[#A65C3B] dark:hover:text-[#D48B6A] leading-[1.08] tracking-tight mb-2.5 cursor-pointer transition-colors"
      >
        {article.editorialHeadline || article.headline}
      </h1>

      {/* Sub-headline / Original Deck */}
      {article.editorialHeadline && article.headline !== article.editorialHeadline && (
        <h2 className="font-serif italic text-base sm:text-lg text-ink-light dark:text-[#B4BEC8] mb-4 leading-snug">
          {article.headline}
        </h2>
      )}

      {/* Hero Layout: Image-Supported vs. Text-First Editorial */}
      {showImage && article.imageUrl ? (
        /* LAYOUT WITH FEATURED PHOTOGRAPHY */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Large Lead Image */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full rounded-md overflow-hidden border border-[#CBBBA7] dark:border-[#374450] bg-paper-tint dark:bg-[#182028]">
              <Image
                src={article.imageUrl}
                alt={article.imageCaption || article.headline}
                fill
                priority
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 58vw, 750px"
                className="object-cover transition-all duration-500"
                onError={() => setImgError(true)}
              />
            </div>
            {/* Caption & Image Credit */}
            <div className="mt-1.5 flex flex-col sm:flex-row justify-between text-[11px] font-sans text-ink-muted dark:text-[#8E9BA7] border-b border-rule/60 dark:border-[#374450]/60 pb-1.5">
              <p className="font-serif italic text-ink-light dark:text-[#B4BEC8] sm:max-w-md">
                {article.imageCaption || article.headline}
              </p>
              {article.imageCredit && (
                <span className="mt-1 sm:mt-0 uppercase tracking-wider text-[10px] text-ink-muted dark:text-[#8E9BA7] shrink-0 sm:ml-4">
                  Credit: {article.imageCredit}
                </span>
              )}
            </div>
          </div>

          {/* Right Narrative Column */}
          <div className="lg:col-span-5 flex flex-col justify-start">
            <div>
              {/* Summary with Drop Cap */}
              <div className="font-serif text-ink dark:text-[#EDF1F4] text-[17px] sm:text-[18px] leading-[1.65] editorial-drop-cap mb-3.5">
                {article.summary}
              </div>

              {/* Why It Matters Callout Block */}
              {article.whyItMatters && (
                <div className="bg-paper-tint dark:bg-[#182028] border-l-2 border-l-[#A65C3B] dark:border-l-[#D48B6A] p-3.5 mb-3.5 border-t border-r border-b border-rule dark:border-[#374450] rounded-r">
                  <h4 className="font-sans font-bold text-xs uppercase tracking-widest text-[#A65C3B] dark:text-[#D48B6A] mb-1">
                    Why It Matters
                  </h4>
                  <p className="font-serif text-[15px] sm:text-[16px] text-ink dark:text-[#EDF1F4] leading-[1.55]">
                    {article.whyItMatters}
                  </p>
                </div>
              )}
            </div>

            {/* Action & Publisher Attribution Bar */}
            <div className="pt-2.5 border-t border-rule dark:border-[#374450] flex flex-wrap items-center justify-between gap-2.5 text-xs font-sans">
              <div>
                <span className="text-ink-muted dark:text-[#8E9BA7] text-[10px] uppercase tracking-wider block">Publisher</span>
                <span className="font-semibold text-ink dark:text-[#EDF1F4]">{article.publisher}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onReadMore(article)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-ink dark:bg-[#EDF1F4] text-white dark:text-[#12171D] hover:bg-[#A65C3B] dark:hover:bg-white transition-colors text-xs font-semibold uppercase tracking-wider"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Read Story
                </button>
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-ink-light dark:text-[#B4BEC8] border border-rule dark:border-[#374450] hover:text-ink dark:hover:text-[#EDF1F4] hover:border-ink transition-colors text-xs font-semibold uppercase tracking-wider"
                >
                  <ExternalLink className="w-3 h-3" />
                  Source
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ELEGANT TEXT-FIRST EDITORIAL LAYOUT (WHEN NO IMAGE EXISTS) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Editorial Text with Drop Cap */}
          <div className="lg:col-span-7">
            <div className="font-serif text-ink dark:text-[#EDF1F4] text-[18px] sm:text-[19px] leading-[1.65] editorial-drop-cap mb-3.5">
              {article.summary}
            </div>

            {article.keyQuotes && article.keyQuotes.length > 0 && (
              <blockquote className="border-t border-b border-rule dark:border-[#374450] py-2.5 my-3.5 font-serif italic text-base text-ink-light dark:text-[#B4BEC8] leading-relaxed">
                &ldquo;{article.keyQuotes[0]}&rdquo;
              </blockquote>
            )}

            <div className="flex items-center gap-2.5 pt-3 border-t border-rule/60 dark:border-[#374450]/60">
              <button
                type="button"
                onClick={() => onReadMore(article)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-ink dark:bg-[#EDF1F4] text-white dark:text-[#12171D] hover:bg-[#A65C3B] dark:hover:bg-white transition-colors text-xs font-semibold uppercase tracking-wider"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Read Complete Dispatch
              </button>
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-ink-light dark:text-[#B4BEC8] border border-rule dark:border-[#374450] hover:text-ink dark:hover:text-[#EDF1F4] hover:border-ink transition-colors text-xs font-semibold uppercase tracking-wider"
              >
                <ExternalLink className="w-3 h-3" />
                View Original Source
              </a>
            </div>
          </div>

          {/* Right Column: Why It Matters & Verifiable Citation */}
          <div className="lg:col-span-5 lg:border-l lg:border-rule dark:lg:border-[#374450] lg:pl-6 space-y-3">
            {article.whyItMatters && (
              <div className="bg-paper-tint dark:bg-[#182028] border-l-2 border-l-[#A65C3B] dark:border-l-[#D48B6A] p-3.5 border-t border-r border-b border-rule dark:border-[#374450] rounded-r">
                <h4 className="font-sans font-bold text-xs uppercase tracking-widest text-[#A65C3B] dark:text-[#D48B6A] mb-1">
                  Why It Matters
                </h4>
                <p className="font-serif text-[15px] sm:text-[16px] text-ink dark:text-[#EDF1F4] leading-[1.55]">
                  {article.whyItMatters}
                </p>
              </div>
            )}

            <div className="p-3 border border-rule dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] flex items-center justify-between text-xs font-sans rounded">
              <div>
                <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-ink-muted dark:text-[#8E9BA7] block">
                  Verifiable Origin
                </span>
                <span className="font-serif font-bold text-ink dark:text-[#EDF1F4]">
                  {article.publisher}
                </span>
              </div>
              <span className="font-mono text-[11px] text-ink-light dark:text-[#B4BEC8]">
                {article.publisherDomain}
              </span>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};
