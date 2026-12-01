'use client';

import React from 'react';
import Image from 'next/image';
import { Article } from '../types/newspaper';
import { BookOpen, ExternalLink, Clock } from 'lucide-react';

interface EducationalFeatureProps {
  article: Article;
  onReadMore: (article: Article) => void;
}

export const EducationalFeature: React.FC<EducationalFeatureProps> = ({
  article,
  onReadMore,
}) => {
  return (
    <section id="worth-learning" className="my-6 pt-1 scroll-mt-16 md:scroll-mt-6">
      {/* Framed Editorial Box Container */}
      <div className="border-2 border-ink dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] p-4 sm:p-6 relative rounded-lg sm:rounded shadow-none">
        {/* Top Header Badge */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b-2 border-ink dark:border-[#EDF1F4] pb-2 mb-4 gap-2">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-ink dark:bg-[#EDF1F4] text-white dark:text-[#12171D]">
              <BookOpen className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-[#A65C3B] dark:text-[#D48B6A] block">
                  DAILY INTELLECTUAL FEATURE · SECTION F
                </span>
                {article.isDemonstration && (
                  <span className="text-[9px] font-sans font-semibold uppercase tracking-wider text-ink-muted dark:text-[#8E9BA7] bg-paper-tint dark:bg-[#182028] border border-rule dark:border-[#374450] px-1.5 py-0.2">
                    Demonstration
                  </span>
                )}
              </div>
              <h2 className="font-headline text-2xl sm:text-3xl font-black text-ink dark:text-[#EDF1F4] uppercase tracking-tight">
                One Thing Worth Learning
              </h2>
            </div>
          </div>
          <div className="text-xs font-sans text-ink-muted dark:text-[#8E9BA7] flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-ink-light dark:text-[#B4BEC8]" />
            <span>{article.readingTimeMinutes} min curriculum</span>
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <span className="text-xs font-sans font-bold tracking-widest uppercase text-[#A65C3B] dark:text-[#D48B6A] block mb-1">
              {article.kicker}
            </span>
            <h3
              onClick={() => onReadMore(article)}
              className="font-headline text-2xl sm:text-3xl font-bold text-ink dark:text-[#EDF1F4] leading-tight mb-3 hover:text-[#A65C3B] dark:hover:text-[#D48B6A] cursor-pointer transition-colors"
            >
              {article.editorialHeadline || article.headline}
            </h3>

            <p className="font-serif text-ink dark:text-[#EDF1F4] text-[16px] sm:text-[17px] leading-[1.65] mb-4">
              {article.summary}
            </p>

            {/* Why It Matters */}
            <div className="bg-[#E8DDCC] dark:bg-[#182028] border-l-4 border-l-[#A65C3B] dark:border-l-[#D48B6A] p-3.5 sm:p-4 mb-4 border-t border-r border-b border-[#CBBBA7] dark:border-[#374450] rounded-r">
              <h4 className="font-sans font-bold text-xs uppercase tracking-widest text-[#A65C3B] dark:text-[#D48B6A] mb-1">
                Foundational Principle
              </h4>
              <p className="font-serif text-[15px] sm:text-[16px] text-ink dark:text-[#EDF1F4] leading-[1.6]">
                {article.whyItMatters}
              </p>
            </div>
          </div>

          {/* Educational Highlights & Diagram/Image */}
          <div className="lg:col-span-5 bg-[#E8DDCC] dark:bg-[#182028] border border-[#CBBBA7] dark:border-[#374450] p-4 rounded">
            <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-[#A65C3B] dark:text-[#D48B6A] border-b border-[#CBBBA7] dark:border-[#374450] pb-1.5 mb-2.5">
              Core Takeaways for Engineers & Thinkers
            </h4>

            {article.educationalTakeaways && article.educationalTakeaways.length > 0 && (
              <ul className="space-y-2.5 font-serif text-[14px] sm:text-[15px] text-ink dark:text-[#EDF1F4] leading-[1.55]">
                {article.educationalTakeaways.map((takeaway, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-sans font-bold text-[#A65C3B] dark:text-[#D48B6A] mt-0.5 text-xs">
                      {idx + 1}.
                    </span>
                    <span>{takeaway}</span>
                  </li>
                ))}
              </ul>
            )}

            {article.imageUrl && (
              <div className="mt-4 pt-3 border-t border-[#CBBBA7] dark:border-[#374450]">
                <div className="relative aspect-[16/9] w-full border border-[#CBBBA7] dark:border-[#374450] rounded overflow-hidden bg-paper-tint dark:bg-[#182028]">
                  <Image
                    src={article.imageUrl}
                    alt={article.imageCaption || article.headline}
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, 420px"
                    className="object-cover transition-all duration-300"
                  />
                </div>
                {article.imageCaption && (
                  <p className="font-serif italic text-[11px] text-ink-muted dark:text-[#8E9BA7] mt-1">
                    {article.imageCaption}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Feature Box Colophon */}
        <div className="mt-4 pt-3 border-t border-rule dark:border-[#374450] flex flex-wrap items-center justify-between text-xs font-sans text-ink-muted dark:text-[#8E9BA7] gap-2">
          <div>
            <span>Curated by: <strong className="text-ink dark:text-[#EDF1F4]">{article.publisher}</strong></span>
            {article.author && <span className="ml-2">({article.author})</span>}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onReadMore(article)}
              className="inline-flex items-center gap-1 text-ink dark:text-[#EDF1F4] font-semibold uppercase tracking-wider hover:text-ink-light dark:hover:text-[#B4BEC8] transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Full Lesson
            </button>
            <span>·</span>
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-ink-light dark:text-[#B4BEC8] hover:text-ink dark:hover:text-[#EDF1F4] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Primary Reference
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
