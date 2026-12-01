'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Article } from '../types/newspaper';
import { ExternalLink, Clock, ChevronDown, ChevronUp, BookOpen } from 'lucide-react';

export interface ArticleCardProps {
  article: Article;
  onReadMore: (article: Article) => void;
  variant?: 'featured' | 'standard' | 'compact' | 'horizontal' | 'brief';
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  onReadMore,
  variant = 'standard',
}) => {
  const [showWhyItMatters, setShowWhyItMatters] = useState(false);
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(article.imageUrl && !imgError);

  const formattedTime = new Date(article.originalPublishedAt).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Colombo',
  });

  // 1. Compact Text-Only News Brief Variant
  if (variant === 'brief') {
    return (
      <article className="border-b border-rule dark:border-[#374450] pb-3.5 mb-3.5 last:border-b-0 last:pb-0 last:mb-0 group">
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-sans mb-1 gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[#A65C3B] dark:text-[#D48B6A] font-bold uppercase tracking-wider">
              {article.kicker || article.category}
            </span>
            {article.isDemonstration && (
              <span className="text-[9px] font-sans font-semibold uppercase tracking-wider text-ink-muted dark:text-[#8E9BA7] bg-paper-tint dark:bg-[#182028] border border-rule dark:border-[#374450] px-1 py-0.2">
                Demo
              </span>
            )}
          </div>
          <span className="text-ink-muted dark:text-[#8E9BA7] flex items-center gap-1 text-[10px]">
            <Clock className="w-3 h-3 text-ink-muted dark:text-[#8E9BA7]" />
            {article.readingTimeMinutes}m
          </span>
        </div>

        <h4
          onClick={() => onReadMore(article)}
          className="font-headline font-bold text-base sm:text-[17px] text-ink dark:text-[#EDF1F4] hover:text-[#A65C3B] dark:hover:text-[#D48B6A] cursor-pointer transition-colors leading-snug mb-1.5"
        >
          {article.editorialHeadline || article.headline}
        </h4>

        <p className="font-serif text-sm text-ink-light dark:text-[#B4BEC8] leading-relaxed line-clamp-2 mb-2">
          {article.summary}
        </p>

        <div className="flex items-center justify-between text-[11px] font-sans text-ink-muted dark:text-[#8E9BA7]">
          <span className="truncate mr-2 font-medium text-ink dark:text-[#EDF1F4]">
            {article.publisher}
          </span>
          <button
            type="button"
            onClick={() => onReadMore(article)}
            className="text-ink-light dark:text-[#B4BEC8] hover:text-[#A65C3B] dark:hover:text-[#D48B6A] hover:underline underline-offset-2 font-medium transition-colors shrink-0"
          >
            Read dispatch →
          </button>
        </div>
      </article>
    );
  }

  // 2. Horizontal Row Story Variant
  if (variant === 'horizontal') {
    return (
      <article className="bg-[#FFFAF2] dark:bg-[#1D252E] p-3 sm:p-4 border border-[#CBBBA7] dark:border-[#374450] hover:border-[#A65C3B]/60 dark:hover:border-[#D48B6A]/60 rounded-lg sm:rounded transition-colors group mb-3 last:mb-0 shadow-none">
        <div className="flex flex-row gap-3 sm:gap-4 items-start">
          <div className="flex-1 order-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between text-[10px] sm:text-[11px] font-sans mb-1 gap-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[#A65C3B] dark:text-[#D48B6A] font-bold uppercase tracking-wider">
                  {article.kicker || article.category}
                </span>
                {article.isDemonstration && (
                  <span className="text-[9px] font-sans font-semibold uppercase tracking-wider text-ink-muted dark:text-[#8E9BA7] bg-paper-tint dark:bg-[#182028] border border-rule dark:border-[#374450] px-1 py-0.2">
                    Demo
                  </span>
                )}
              </div>
              <span className="text-ink-muted dark:text-[#8E9BA7] flex items-center gap-1 text-[10px] sm:text-[11px]">
                <Clock className="w-3 h-3 text-ink-muted dark:text-[#8E9BA7]" />
                {article.readingTimeMinutes}m · {formattedTime}
              </span>
            </div>

            <h3
              onClick={() => onReadMore(article)}
              className="font-headline font-bold text-base sm:text-lg text-ink dark:text-[#EDF1F4] hover:text-[#A65C3B] dark:hover:text-[#D48B6A] cursor-pointer transition-colors leading-snug mb-1"
            >
              {article.editorialHeadline || article.headline}
            </h3>

            <p className="font-serif text-[14px] sm:text-[16px] text-ink dark:text-[#EDF1F4] leading-[1.55] sm:leading-[1.6] line-clamp-2 sm:line-clamp-3 mb-2">
              {article.summary}
            </p>

            <div className="pt-1.5 border-t border-rule/60 dark:border-[#374450]/60 flex items-center justify-between text-[11px] font-sans text-ink-muted dark:text-[#8E9BA7]">
              <span className="font-medium text-ink dark:text-[#EDF1F4] truncate mr-2 text-[10px] sm:text-[11px]">
                {article.publisher}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onReadMore(article)}
                  className="hover:text-ink dark:hover:text-[#EDF1F4] transition-colors text-ink-light dark:text-[#B4BEC8] flex items-center gap-1 font-medium"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>Read</span>
                </button>
                <span>·</span>
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink dark:hover:text-[#EDF1F4] transition-colors text-ink-light dark:text-[#B4BEC8] flex items-center gap-1"
                >
                  <span>Source</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>
          </div>

          {showImage && article.imageUrl && (
            <div className="w-20 h-20 xs:w-24 xs:h-24 sm:w-36 md:w-44 shrink-0 order-2">
              <div className="relative aspect-square sm:aspect-[4/3] w-full h-full rounded-md overflow-hidden border border-[#CBBBA7] dark:border-[#374450] bg-paper-tint dark:bg-[#182028]">
                <Image
                  src={article.imageUrl}
                  alt={article.headline}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 96px, 180px"
                  className="object-cover transition-all duration-300 group-hover:scale-[1.02]"
                  onError={() => setImgError(true)}
                />
              </div>
              {article.imageCredit && (
                <span className="hidden sm:block text-[9px] font-sans text-ink-muted dark:text-[#8E9BA7] mt-0.5 uppercase tracking-wider text-right truncate">
                  {article.imageCredit}
                </span>
              )}
            </div>
          )}
        </div>
      </article>
    );
  }

  // 3. Featured / Standard / Compact Vertical Card Variant
  return (
    <article className="flex flex-col bg-[#FFFAF2] dark:bg-[#1D252E] p-3.5 sm:p-4 border border-[#CBBBA7] dark:border-[#374450] hover:border-[#A65C3B]/60 dark:hover:border-[#D48B6A]/60 rounded-lg sm:rounded transition-colors group">
      <div>
        {/* Optional Image */}
        {showImage && article.imageUrl && variant !== 'compact' && (
          <div className="mb-2.5">
            <div className="relative aspect-[16/9] w-full rounded-md overflow-hidden border border-[#CBBBA7] dark:border-[#374450] bg-paper-tint dark:bg-[#182028]">
              <Image
                src={article.imageUrl}
                alt={article.headline}
                fill
                loading="lazy"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"
                className="object-cover transition-all duration-300 group-hover:scale-[1.02]"
                onError={() => setImgError(true)}
              />
            </div>
            {article.imageCredit && (
              <span className="block text-[10px] font-sans text-ink-muted dark:text-[#8E9BA7] mt-0.5 uppercase tracking-wider text-right">
                {article.imageCredit}
              </span>
            )}
          </div>
        )}

        {/* Kicker & Reading Time */}
        <div className="flex flex-wrap items-center justify-between text-[11px] font-sans mb-1 gap-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[#A65C3B] dark:text-[#D48B6A] font-bold uppercase tracking-wider">
              {article.kicker || article.category}
            </span>
            {article.isDemonstration && (
              <span className="text-[9px] font-sans font-semibold uppercase tracking-wider text-ink-muted dark:text-[#8E9BA7] bg-paper-tint dark:bg-[#182028] border border-rule dark:border-[#374450] px-1 py-0.2">
                Demo
              </span>
            )}
          </div>
          <span className="text-ink-muted dark:text-[#8E9BA7] flex items-center gap-1 text-[10px] sm:text-[11px]">
            <Clock className="w-3 h-3 text-ink-muted dark:text-[#8E9BA7]" />
            {article.readingTimeMinutes}m · {formattedTime}
          </span>
        </div>

        {/* Headline */}
        <h3
          onClick={() => onReadMore(article)}
          className={`font-headline font-bold text-ink dark:text-[#EDF1F4] hover:text-[#A65C3B] dark:hover:text-[#D48B6A] cursor-pointer transition-colors leading-snug mb-1.5 ${
            variant === 'featured' ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
          }`}
        >
          {article.editorialHeadline || article.headline}
        </h3>

        {/* Short Article Preview */}
        <p
          className={`font-serif text-ink dark:text-[#EDF1F4] leading-[1.6] mb-2.5 ${
            variant === 'featured'
              ? 'text-[16px] sm:text-[17px] line-clamp-4'
              : 'text-[15px] sm:text-[16px] line-clamp-3'
          }`}
        >
          {article.summary}
        </p>

        {/* Why It Matters Drawer / Segment */}
        {article.whyItMatters && (
          <div className="mb-2">
            <button
              type="button"
              onClick={() => setShowWhyItMatters(!showWhyItMatters)}
              className="flex items-center gap-1 text-[11px] font-sans font-semibold uppercase tracking-wider text-[#A65C3B] dark:text-[#D48B6A] hover:text-[#8D4B2E] dark:hover:text-[#E2A082] transition-colors"
            >
              <span>Why It Matters</span>
              {showWhyItMatters ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>
            {showWhyItMatters && (
              <div className="mt-1 p-2.5 bg-paper-tint dark:bg-[#182028] border-l-2 border-l-[#A65C3B] dark:border-l-[#D48B6A] border-t border-r border-b border-rule dark:border-[#374450] text-[14px] sm:text-[15px] font-serif text-ink dark:text-[#EDF1F4] leading-[1.55] rounded-r">
                {article.whyItMatters}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Meta & Direct Source Citation */}
      <div className="pt-2 mt-2 border-t border-rule-faint dark:border-[#374450] flex items-center justify-between text-[11px] font-sans text-ink-muted dark:text-[#8E9BA7]">
        <div className="truncate mr-2">
          <span className="font-medium text-ink dark:text-[#EDF1F4]">{article.publisher}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onReadMore(article)}
            className="hover:text-ink dark:hover:text-[#EDF1F4] transition-colors text-ink-light dark:text-[#B4BEC8] flex items-center gap-1"
            title="Read in Newspaper Reader View"
          >
            <BookOpen className="w-3 h-3" />
            <span>Read</span>
          </button>
          <span>·</span>
          <a
            href={article.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink dark:hover:text-[#EDF1F4] transition-colors text-ink-light dark:text-[#B4BEC8] flex items-center gap-1"
            title={`Open primary source: ${article.sourceUrl}`}
          >
            <span>Source</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>
    </article>
  );
};
