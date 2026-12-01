'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import { Article } from '../types/newspaper';
import { ReaderFontSize } from './FontSizeControl';
import { X, ExternalLink, Clock, BookOpen, Bookmark, Share2 } from 'lucide-react';

interface ArticleModalProps {
  article: Article | null;
  onClose: () => void;
  fontSize: ReaderFontSize;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({
  article,
  onClose,
  fontSize,
}) => {
  const [imgError, setImgError] = React.useState(false);
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const showImage = Boolean(article?.imageUrl && !imgError);

  // Reset scroll position and image error state when article changes
  useEffect(() => {
    setImgError(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [article]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!article) return null;

  const fontSizeClass =
    fontSize === 'editorial'
      ? 'reader-size-editorial'
      : fontSize === 'large'
      ? 'reader-size-large'
      : 'reader-size-normal';

  const formattedDate = new Date(article.originalPublishedAt).toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Colombo',
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-start sm:items-center justify-center p-0 sm:p-4 md:p-6 backdrop-blur-[2px] overflow-hidden"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFAF2] dark:bg-[#1D252E] text-ink dark:text-[#EDF1F4] w-full max-w-3xl h-full sm:h-auto sm:max-h-[92vh] border-0 sm:border border-ink dark:border-[#374450] shadow-2xl relative flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Masthead Bar */}
        <div className="shrink-0 border-b border-rule dark:border-[#374450] px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between bg-paper-tint dark:bg-[#182028] z-10">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="text-[10px] sm:text-[11px] font-sans font-bold uppercase tracking-wider text-[#A65C3B] dark:text-[#D48B6A]">
              {article.category.toUpperCase()} · DISPATCH VIEW
            </span>
            {article.isDemonstration && (
              <span className="text-[9px] sm:text-[10px] font-sans font-semibold uppercase tracking-wider text-ink-muted dark:text-[#8E9BA7] bg-white dark:bg-[#1D252E] border border-rule dark:border-[#374450] px-1.5 py-0.5">
                Demonstration · Synthetic Content
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-paper-dark dark:hover:bg-[#242E38] border border-rule dark:border-[#374450] transition-colors text-ink dark:text-[#EDF1F4] min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0 ml-2 rounded-[2px]"
            aria-label="Close reader"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Reader Article Body */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto px-4 sm:px-8 md:px-10 py-5 sm:py-8 bg-[#FFFAF2] dark:bg-[#1D252E]"
        >
          {/* Kicker */}
          {article.kicker && (
            <span className="text-xs font-sans font-bold tracking-widest uppercase text-[#A65C3B] dark:text-[#D48B6A] block mb-2">
              {article.kicker}
            </span>
          )}

          {/* Headline */}
          <h1 className="font-headline text-2xl sm:text-4xl md:text-5xl font-black text-ink dark:text-[#EDF1F4] leading-tight mb-4">
            {article.editorialHeadline || article.headline}
          </h1>

          {/* Subhead if available */}
          {article.editorialHeadline && article.headline !== article.editorialHeadline && (
            <h2 className="font-serif italic text-base sm:text-lg text-ink-light dark:text-[#B4BEC8] mb-5">
              {article.headline}
            </h2>
          )}

          {/* Metadata Byline */}
          <div className="border-t border-b border-rule dark:border-[#374450] py-2 mb-6 flex flex-wrap items-center justify-between text-xs font-sans text-ink-muted dark:text-[#8E9BA7] gap-2">
            <div>
              <span>Publisher: <strong className="text-ink dark:text-[#EDF1F4]">{article.publisher}</strong></span>
              {article.author && <span className="ml-2">· By {article.author}</span>}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-ink-light dark:text-[#B4BEC8]" />
              <span>{article.readingTimeMinutes} min read</span>
              <span>·</span>
              <span>{formattedDate} (Asia/Colombo)</span>
            </div>
          </div>

          {/* Article Image if present */}
          {showImage && article.imageUrl && (
            <div className="mb-6">
              <div className="relative aspect-[16/9] w-full rounded-md overflow-hidden border border-rule dark:border-[#374450] bg-paper-tint dark:bg-[#182028]">
                <Image
                  src={article.imageUrl}
                  alt={article.imageCaption || article.headline}
                  fill
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-cover"
                  onError={() => setImgError(true)}
                />
              </div>
              {article.imageCaption && (
                <p className="font-serif italic text-xs text-ink-muted dark:text-[#8E9BA7] mt-2">
                  {article.imageCaption}
                </p>
              )}
              {article.imageCredit && (
                <span className="text-[10px] font-sans uppercase text-ink-muted dark:text-[#8E9BA7] block mt-0.5">
                  Credit: {article.imageCredit}
                </span>
              )}
            </div>
          )}

          {/* Core Article Text with adjustable font size */}
          <div className={`font-serif text-ink dark:text-[#EDF1F4] space-y-4 ${fontSizeClass}`}>
            <p className="editorial-drop-cap">
              {article.summary}
            </p>
          </div>

          {/* Why It Matters Callout */}
          <div className="my-6 p-4 sm:p-5 bg-paper-tint dark:bg-[#182028] border-l-4 border-l-[#A65C3B] dark:border-l-[#D48B6A] border-t border-r border-b border-rule dark:border-[#374450] rounded-r">
            <h4 className="font-sans font-bold text-xs uppercase tracking-widest text-[#A65C3B] dark:text-[#D48B6A] mb-1.5">
              Why It Matters
            </h4>
            <p className="font-serif text-[16px] sm:text-[17px] text-ink dark:text-[#EDF1F4] leading-[1.65]">
              {article.whyItMatters}
            </p>
          </div>

          {/* Educational takeaways if present */}
          {article.educationalTakeaways && article.educationalTakeaways.length > 0 && (
            <div className="my-6 p-4 sm:p-5 bg-paper-tint dark:bg-[#182028] border border-rule dark:border-[#374450] rounded">
              <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-[#A65C3B] dark:text-[#D48B6A] border-b border-rule dark:border-[#374450] pb-2 mb-3">
                Key Educational Takeaways
              </h4>
              <ul className="space-y-2.5 font-serif text-[16px] sm:text-[17px] text-ink dark:text-[#EDF1F4] leading-[1.65]">
                {article.educationalTakeaways.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-bold text-[#A65C3B] dark:text-[#D48B6A] mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Verifiable Source Link Box */}
          <div className="mt-8 pt-4 border-t-2 border-ink dark:border-[#EDF1F4] flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs font-sans gap-3">
            <div>
              <span className="text-ink-muted dark:text-[#8E9BA7] block text-[11px] uppercase tracking-wider">Verifiable Origin</span>
              <span className="font-semibold text-ink dark:text-[#EDF1F4]">{article.publisher}</span>
              <span className="text-ink-muted dark:text-[#8E9BA7] ml-1 font-mono text-[11px]">({article.publisherDomain})</span>
            </div>

            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ink dark:bg-[#EDF1F4] text-white dark:text-[#12171D] hover:bg-[#A65C3B] dark:hover:bg-white transition-colors font-semibold uppercase tracking-wider text-xs"
            >
              <span>Visit Original Source</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Modal Bottom Bar */}
        <div className="shrink-0 border-t border-rule dark:border-[#374450] px-4 sm:px-6 py-2.5 bg-paper-tint dark:bg-[#182028] flex items-center justify-between text-xs font-sans text-ink-muted dark:text-[#8E9BA7] pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
          <span className="truncate pr-2">The Morning Edition · Dispatch Reader</span>
          <button
            type="button"
            onClick={onClose}
            className="hover:text-ink dark:hover:text-[#EDF1F4] uppercase tracking-wider font-semibold transition-colors shrink-0"
          >
            Close Reader (Esc)
          </button>
        </div>
      </div>
    </div>
  );
};
