import React from 'react';

interface CreatorCreditFooterProps {
  compact?: boolean;
}

export const CreatorCreditFooter: React.FC<CreatorCreditFooterProps> = ({ compact = false }) => {
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border border-[#f2be63]/16 bg-[#0b1320]/74 ${
        compact ? 'px-3 py-2' : 'px-4 py-2.5'
      } max-w-[680px]`}
    >
      <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-lg bg-white/95 p-1 shadow-[0_2px_10px_rgba(0,0,0,0.28)]">
        <img
          src="/assets/aistudio/image_97bef8b6.png"
          alt="វិទ្យាស្ថានជាតិពហុបច្ចេកទេសកម្ពុជា (NPIC)"
          className="h-full w-full object-contain"
        />
      </div>
      <div className="flex flex-col leading-snug text-left">
        <span className="text-[11.5px] sm:text-[12.5px] font-khmer text-[#f7f2e8]">
          អ្នករៀបចំសរសេរកូដរៀបចំកម្មវិធីនេះឡើងដោយ ៖{' '}
          <strong className="font-semibold text-[#ffd98a]">និស្សិតឈ្មោះ ផល សុខចាន់មុន្នី</strong>
        </span>
        <span className="text-[10.5px] sm:text-[11.5px] font-khmer text-[#b9c5d6]">
          ជាសិស្ស IT Programming នៅវិទ្យាស្ថានពហុបច្ចេកទេសជាតិកម្ពុជា (NPIC)
        </span>
      </div>
    </div>
  );
};
