'use client';

import React, { useEffect } from 'react';
import { X, ChevronRight, BookOpen, Lightbulb, Compass } from 'lucide-react';

interface SectionLink {
  id: string;
  code: string;
  title: string;
  description: string;
  icon?: React.ReactNode;
}

const SECTIONS: SectionLink[] = [
  {
    id: 'lead-story',
    code: 'SECTION A',
    title: 'The Lead Story',
    description: 'Front Page Broad-Sheet Dispatch',
  },
  {
    id: 'ai-ml',
    code: 'SECTION B',
    title: 'AI & Machine Learning',
    description: 'Frontier Architectures & Algorithmic Scalability',
  },
  {
    id: 'tech-software',
    code: 'SECTION C',
    title: 'Technology & Software',
    description: 'Systems Craft, Infrastructure & Database Engineering',
  },
  {
    id: 'world-news',
    code: 'SECTION D',
    title: 'World News',
    description: 'Global Infrastructure & International Reports',
  },
  {
    id: 'good-news',
    code: 'SECTION E',
    title: 'Good News & Human Progress',
    description: 'Constructive Milestones & Planetary Restoration',
  },
  {
    id: 'daily-curiosity',
    code: 'FEATURE',
    title: 'The Daily Curiosity',
    description: 'One Fascinating Verified Fact Every Morning',
    icon: <Lightbulb className="w-4 h-4 text-[#A65C3B] dark:text-[#D48B6A]" />,
  },
  {
    id: 'worth-learning',
    code: 'SECTION F',
    title: 'One Thing Worth Learning',
    description: 'Foundational Knowledge & Engineering Principles',
    icon: <BookOpen className="w-4 h-4 text-[#A65C3B] dark:text-[#D48B6A]" />,
  },
];

interface MobileSectionsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileSectionsDrawer: React.FC<MobileSectionsDrawerProps> = ({
  isOpen,
  onClose,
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

  const handleSelectSection = (targetId: string) => {
    onClose();
    setTimeout(() => {
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-start md:hidden transition-opacity"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Editorial Sections Navigation"
    >
      <div
        className="w-[85%] max-w-sm h-full bg-[#F5EFE5] dark:bg-[#12171D] border-r border-[#CBBBA7] dark:border-[#374450] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-[#CBBBA7] dark:border-[#374450] bg-[#FFFAF2] dark:bg-[#1D252E] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#A65C3B] dark:text-[#D48B6A]" />
            <h2 className="font-headline font-bold text-lg text-ink dark:text-[#EDF1F4]">
              Editorial Sections
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-ink-light dark:text-[#B4BEC8] hover:text-ink dark:hover:text-[#EDF1F4] border border-[#CBBBA7] dark:border-[#374450] rounded"
            aria-label="Close sections drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sections List */}
        <div className="flex-1 overflow-y-auto py-2 divide-y divide-[#CBBBA7]/60 dark:divide-[#374450]/60">
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleSelectSection(sec.id)}
              className="w-full text-left p-3.5 hover:bg-[#FFFAF2] dark:hover:bg-[#1D252E] transition-colors flex items-center justify-between group"
            >
              <div className="min-w-0 pr-2">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[9px] font-sans font-bold uppercase tracking-widest text-[#A65C3B] dark:text-[#D48B6A] bg-paper-tint dark:bg-[#182028] px-1.5 py-0.2 border border-[#CBBBA7]/60 dark:border-[#374450]">
                    {sec.code}
                  </span>
                  {sec.icon}
                </div>
                <h3 className="font-headline font-bold text-[15px] text-ink dark:text-[#EDF1F4] group-hover:text-[#A65C3B] dark:group-hover:text-[#D48B6A] transition-colors leading-snug">
                  {sec.title}
                </h3>
                <p className="font-serif italic text-xs text-ink-muted dark:text-[#8E9BA7] truncate mt-0.5">
                  {sec.description}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-ink-muted dark:text-[#8E9BA7] group-hover:text-ink dark:group-hover:text-[#EDF1F4] shrink-0" />
            </button>
          ))}
        </div>

        {/* Drawer Footer */}
        <div className="p-3 border-t border-[#CBBBA7] dark:border-[#374450] bg-paper-tint dark:bg-[#182028] text-center text-[10px] font-sans text-ink-muted dark:text-[#8E9BA7] uppercase tracking-wider">
          The Morning Edition · Veritas in Luce
        </div>
      </div>
    </div>
  );
};
