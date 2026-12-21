import React from 'react';

interface KhmerInscriptionProps {
  align?: 'left' | 'right' | 'center';
  className?: string;
}

/**
 * Refined, frameless gold-engraved Khmer inscription ("សិលាចារឹក") resting quietly
 * along the bottom edge of the screen so the twilight sky and Angkor Wat silhouette
 * remain completely serene and unobstructed.
 */
export const KhmerInscription: React.FC<KhmerInscriptionProps> = ({
  align = 'right',
  className = '',
}) => {
  const alignClasses =
    align === 'right'
      ? 'items-end text-right'
      : align === 'center'
      ? 'items-center text-center'
      : 'items-start text-left';

  const ruleGradient =
    align === 'right'
      ? 'bg-gradient-to-l from-[#f2be63]/60 via-[#f2be63]/28 to-transparent'
      : align === 'center'
      ? 'bg-gradient-to-r from-transparent via-[#f2be63]/55 to-transparent'
      : 'bg-gradient-to-r from-[#f2be63]/60 via-[#f2be63]/28 to-transparent';

  const justifyClasses =
    align === 'right'
      ? 'justify-end'
      : align === 'center'
      ? 'justify-center'
      : 'justify-start';

  return (
    <figure
      className={`flex flex-col gap-0.5 select-none ${alignClasses} ${className}`}
      style={{ textShadow: '0 2px 14px rgba(4, 9, 18, 0.95), 0 1px 3px rgba(0, 0, 0, 0.9)' }}
    >
      <div aria-hidden="true" className={`mb-0.5 h-px w-36 sm:w-48 ${ruleGradient}`} />
      <blockquote className="font-moul text-[11.5px] sm:text-[13px] leading-[1.6] text-[#f7e8c8]">
        «បើមិនចេះ ត្រូវសួរគេ កុំមានៈយកគ្រាន់បើ»
      </blockquote>
      <figcaption
        className={`flex flex-wrap items-center gap-x-1.5 text-[10.5px] sm:text-[11px] font-khmer text-[#d8b878] ${justifyClasses}`}
      >
        <span>សម្ដេចព្រះមហាសុមេធាធិបតី ជួន ណាត</span>
        <span aria-hidden="true" className="text-[#f2be63]/45">·</span>
        <span className="tabular-nums">១៨៨៣ – ១៩៦៩</span>
      </figcaption>
    </figure>
  );
};
