import React from 'react';

interface SectionHeaderProps {
  id?: string;
  sectionCode: string;
  title: string;
  articleCount?: number;
  subtitle?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  id,
  sectionCode,
  title,
  articleCount,
  subtitle,
}) => {
  return (
    <div id={id} className="pt-2 pb-1 mb-3.5">
      {/* Top Heavy Rule */}
      <div className="border-t-2 border-ink dark:border-[#EDF1F4] pt-1" />
      <div className="border-t border-rule dark:border-[#374450] pt-1.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
        <div>
          <span className="text-[11px] font-sans font-bold uppercase tracking-widest text-[#A65C3B] dark:text-[#D48B6A] mr-3">
            {sectionCode}
          </span>
          <h2 className="inline font-headline text-2xl sm:text-3xl font-bold text-ink dark:text-[#EDF1F4] uppercase tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="font-serif italic text-xs sm:text-sm text-ink-muted dark:text-[#8E9BA7] mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        {articleCount !== undefined && (
          <div className="text-[11px] font-sans text-ink-muted dark:text-[#8E9BA7] uppercase tracking-wider">
            {articleCount} {articleCount === 1 ? 'Dispatch' : 'Dispatches'}
          </div>
        )}
      </div>
      {/* Bottom Thin Rule */}
      <div className="border-b border-rule dark:border-[#374450] mt-1.5" />
    </div>
  );
};
