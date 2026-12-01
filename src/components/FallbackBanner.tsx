import React from 'react';
import { Clock, Info } from 'lucide-react';

interface FallbackBannerProps {
  notice: string;
}

export function FallbackBanner({ notice }: FallbackBannerProps) {
  return (
    <aside
      aria-label="Publication Status"
      className="bg-[#E8DDCC] dark:bg-[#182028] border-b border-[#CBBBA7] dark:border-[#374450] py-2 px-4 text-xs font-sans text-ink dark:text-[#EDF1F4] flex items-center justify-center gap-2"
    >
      <Clock className="w-3.5 h-3.5 text-[#A65C3B] dark:text-[#D48B6A] flex-shrink-0" />
      <span>
        <strong className="font-semibold text-ink dark:text-[#EDF1F4]">Publication Notice:</strong>{' '}
        {notice}
      </span>
    </aside>
  );
}
