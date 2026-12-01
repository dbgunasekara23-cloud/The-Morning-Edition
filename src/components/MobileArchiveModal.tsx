'use client';

import React, { useEffect } from 'react';
import { Calendar, X, Check, RotateCcw, AlertCircle, Loader2 } from 'lucide-react';
import { EditionOption } from './PastEditionsSelector';

interface MobileArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDateStr: string;
  todayDateStr: string;
  options: EditionOption[];
  onSelectDate: (dateStr: string) => void;
  isLoading?: boolean;
}

export const MobileArchiveModal: React.FC<MobileArchiveModalProps> = ({
  isOpen,
  onClose,
  currentDateStr,
  todayDateStr,
  options,
  onSelectDate,
  isLoading = false,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChoose = (dateStr: string) => {
    onSelectDate(dateStr);
    onClose();
  };

  const isViewingPast = currentDateStr !== todayDateStr;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 md:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Past Editions Archive"
    >
      <div
        className="w-full max-w-md bg-[#FFFAF2] dark:bg-[#12171D] border-t sm:border border-[#CBBBA7] dark:border-[#374450] shadow-2xl rounded-t-xl sm:rounded flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] flex items-center justify-between rounded-t-xl sm:rounded-t">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#A65C3B] dark:text-[#D48B6A]" />
            <div>
              <h2 className="font-headline font-bold text-lg text-ink dark:text-[#EDF1F4] leading-tight">
                Past Editions Archive
              </h2>
              <span className="text-[10px] font-sans text-ink-muted dark:text-[#8E9BA7] uppercase tracking-wider block">
                Asia/Colombo Standard Time (UTC+05:30)
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-ink-light dark:text-[#B4BEC8] hover:text-ink dark:hover:text-[#EDF1F4] border border-[#CBBBA7] dark:border-[#374450] rounded"
            aria-label="Close archive panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notice */}
        <div className="px-4 py-2.5 bg-paper-tint dark:bg-[#182028] border-b border-[#CBBBA7]/60 dark:border-[#374450]/60 text-xs font-serif italic text-ink-light dark:text-[#B4BEC8]">
          Browse verified published broadsheet editions from today and the previous two days.
        </div>

        {/* Options List */}
        <div className="p-4 space-y-3 overflow-y-auto">
          {isLoading ? (
            <div className="py-8 text-center flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-[#A65C3B] dark:text-[#D48B6A]" />
              <span className="text-xs font-serif italic text-ink-muted dark:text-[#8E9BA7]">
                Retrieving published edition records...
              </span>
            </div>
          ) : (
            options.map((opt) => {
              const isSelected = opt.dateStr === currentDateStr;
              const isToday = opt.dateStr === todayDateStr;

              return (
                <button
                  key={opt.dateStr}
                  type="button"
                  disabled={!opt.isPublished || isSelected}
                  onClick={() => handleChoose(opt.dateStr)}
                  className={`w-full p-3.5 border text-left transition-colors flex items-center justify-between rounded-lg sm:rounded ${
                    isSelected
                      ? 'border-[#A65C3B] dark:border-[#D48B6A] bg-[#FFFAF2] dark:bg-[#1D252E] shadow-sm ring-1 ring-[#A65C3B]/20'
                      : opt.isPublished
                      ? 'border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] hover:border-ink/60'
                      : 'border-[#CBBBA7]/50 dark:border-[#374450]/50 bg-paper-tint/50 dark:bg-[#182028]/50 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-sans font-bold text-xs uppercase tracking-wider text-[#A65C3B] dark:text-[#D48B6A]">
                        {opt.relativeLabel}
                      </span>
                      {isToday && (
                        <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-ink bg-paper-tint dark:bg-[#182028] px-1.5 py-0.2 border border-rule dark:border-[#374450]">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="font-serif font-bold text-base text-ink dark:text-[#EDF1F4]">
                      {opt.displayDate}
                    </div>
                    <div className="font-mono text-[10px] text-ink-muted dark:text-[#8E9BA7] mt-0.5">
                      {opt.dateStr}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-[#A65C3B] dark:text-[#D48B6A] bg-[#A65C3B]/10 dark:bg-[#D48B6A]/10 px-2 py-1 rounded">
                        <Check className="w-3.5 h-3.5" />
                        Viewing
                      </span>
                    ) : opt.isPublished ? (
                      <span className="text-xs font-sans font-medium text-ink-light dark:text-[#B4BEC8] underline underline-offset-2">
                        Load Edition →
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-sans text-ink-muted dark:text-[#8E9BA7] italic">
                        <AlertCircle className="w-3 h-3" />
                        Unpublished
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-3.5 border-t border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] flex items-center justify-between gap-2">
          {isViewingPast ? (
            <button
              type="button"
              onClick={() => handleChoose(todayDateStr)}
              className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold uppercase tracking-wider text-[#A65C3B] dark:text-[#D48B6A] hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Return to Today&apos;s Edition
            </button>
          ) : (
            <span className="text-xs font-sans text-ink-muted dark:text-[#8E9BA7]">
              Showing today&apos;s published edition
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 bg-paper-tint dark:bg-[#182028] border border-rule dark:border-[#374450] text-xs font-sans font-medium text-ink dark:text-[#EDF1F4]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
