import React, { useState } from 'react';

const CHUON_NATH_PORTRAIT = '/src/assets/images/chuon_nath_portrait_1797858884893.jpg';

interface ChuonNathTributeProps {
  variant?: 'topbar' | 'compact';
  className?: string;
}

/**
 * Respectful memorial plaque featuring the portrait and gold-engraved
 * Khmer inscription honoring Samdech Preah Maha Sumedhadhipati Chuon Nath (1883–1969).
 * Displayed thoughtfully in the active typing screens without blocking Angkor Wat.
 */
export const ChuonNathTribute: React.FC<ChuonNathTributeProps> = ({
  variant = 'compact',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (variant === 'topbar') {
    return (
      <div
        className={`flex items-center gap-2.5 rounded-xl border border-[#f2be63]/28 bg-[#0c1422]/82 px-3 py-1.5 backdrop-blur-md shadow-[0_6px_18px_rgba(0,0,0,0.35)] ${className}`}
      >
        <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-[#f2be63]/65 bg-gradient-to-b from-[#2c2216] to-[#0f1623]">
          {!imgFailed ? (
            <img
              src={CHUON_NATH_PORTRAIT}
              alt="រូបសម្ដេចព្រះមហាសុមេធាធិបតី ជួន ណាត"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-moul text-xs text-[#f2be63]">
              ជ
            </div>
          )}
        </div>

        <div className="flex flex-col leading-tight min-w-0">
          <span className="font-moul text-[11px] text-[#f7e8c8] whitespace-nowrap">
            សម្ដេចព្រះមហាសុមេធាធិបតី ជួន ណាត
          </span>
          <span className="font-khmer text-[10.5px] text-[#ffd98a]/90 whitespace-nowrap">
            «បើមិនចេះ ត្រូវសួរគេ កុំមានៈយកគ្រាន់បើ»
          </span>
        </div>
      </div>
    );
  }

  return (
    <figure
      className={`relative overflow-hidden rounded-xl border border-[#f2be63]/30 bg-[#0b1320]/82 backdrop-blur-md px-3.5 py-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.42)] ${className}`}
    >
      <div className="flex items-center justify-center gap-3">
        <div className="h-14 w-12 sm:h-16 sm:w-14 shrink-0 overflow-hidden rounded-t-full rounded-b-md border border-[#f2be63]/65 bg-gradient-to-b from-[#2c2216] to-[#0f1623] p-[2px]">
          <div className="h-full w-full overflow-hidden rounded-t-full rounded-b-[4px]">
            {!imgFailed ? (
              <img
                src={CHUON_NATH_PORTRAIT}
                alt="រូបសម្ដេចព្រះមហាសុមេធាធិបតី ជួន ណាត"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-moul text-base text-[#f2be63]">
                ជ
              </div>
            )}
          </div>
        </div>

        <figcaption className="flex min-w-0 flex-col gap-0.5 text-left">
          <div className="font-moul text-[11.5px] sm:text-[13px] text-[#f7e8c8] leading-[1.45]">
            សម្ដេចព្រះមហាសុមេធាធិបតី ជួន ណាត
          </div>
          <div className="flex flex-wrap items-center gap-x-1.5 text-[10px] sm:text-[10.5px] font-khmer text-[#d8b878]">
            <span className="tabular-nums">១៨៨៣ – ១៩៦៩</span>
            <span aria-hidden="true" className="text-[#f2be63]/45">·</span>
            <span>បិតាអក្សរសាស្ត្រខ្មែរ</span>
          </div>
          <blockquote className="font-moul text-[10.5px] sm:text-[11.5px] text-[#ffd98a] leading-[1.55]">
            «បើមិនចេះ ត្រូវសួរគេ កុំមានៈយកគ្រាន់បើ»
          </blockquote>
        </figcaption>
      </div>
    </figure>
  );
};
