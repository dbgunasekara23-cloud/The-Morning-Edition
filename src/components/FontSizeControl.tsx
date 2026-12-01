'use client';

import React from 'react';

export type ReaderFontSize = 'normal' | 'large' | 'editorial';

interface FontSizeControlProps {
  fontSize: ReaderFontSize;
  setFontSize: (size: ReaderFontSize) => void;
}

export const FontSizeControl: React.FC<FontSizeControlProps> = ({ fontSize, setFontSize }) => {
  return (
    <div className="flex items-center space-x-1 border border-[#CBBBA7] dark:border-[#374450] px-2 py-1 bg-[#FFFAF2] dark:bg-[#1D252E] text-xs rounded-sm">
      <span className="text-[#705F52] dark:text-[#9C9388] text-[10px] uppercase font-semibold mr-1.5 tracking-wider">Type:</span>
      <button
        type="button"
        onClick={() => setFontSize('normal')}
        className={`px-1.5 py-0.5 text-xs rounded-sm transition-colors ${
          fontSize === 'normal'
            ? 'bg-[#A65C3B] dark:bg-[#D48B6A] text-white dark:text-[#12171D] font-semibold'
            : 'text-[#705F52] dark:text-[#C0B7AC] hover:text-ink dark:hover:text-[#EDF1F4] hover:bg-[#E8DDCC] dark:hover:bg-[#26313D]'
        }`}
        title="Standard Size"
      >
        A
      </button>
      <button
        type="button"
        onClick={() => setFontSize('large')}
        className={`px-1.5 py-0.5 text-sm rounded-sm transition-colors ${
          fontSize === 'large'
            ? 'bg-[#A65C3B] dark:bg-[#D48B6A] text-white dark:text-[#12171D] font-semibold'
            : 'text-[#705F52] dark:text-[#C0B7AC] hover:text-ink dark:hover:text-[#EDF1F4] hover:bg-[#E8DDCC] dark:hover:bg-[#26313D]'
        }`}
        title="Large Size"
      >
        A+
      </button>
      <button
        type="button"
        onClick={() => setFontSize('editorial')}
        className={`px-1.5 py-0.5 text-base rounded-sm transition-colors ${
          fontSize === 'editorial'
            ? 'bg-[#A65C3B] dark:bg-[#D48B6A] text-white dark:text-[#12171D] font-semibold'
            : 'text-[#705F52] dark:text-[#C0B7AC] hover:text-ink dark:hover:text-[#EDF1F4] hover:bg-[#E8DDCC] dark:hover:bg-[#26313D]'
        }`}
        title="Editorial Size"
      >
        A++
      </button>
    </div>
  );
};
