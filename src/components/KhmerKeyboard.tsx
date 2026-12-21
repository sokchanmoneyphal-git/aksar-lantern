import React from 'react';
import {
  FINGER_NAMES,
  FINGER_ZONE_COLORS,
  formatKeycapGlyph,
  KeyHint,
  NIDA_ROWS,
  NiDAKeyDef,
} from '../game/khmerKeyboard';

interface KhmerKeyboardProps {
  nextHint: KeyHint | null;
  pressedCode: string | null;
  errorCode: string | null;
  showFingerZones?: boolean;
  compact?: boolean;
  onVirtualKeyPress: (def: NiDAKeyDef, shift: boolean) => void;
}

export const KhmerKeyboard: React.FC<KhmerKeyboardProps> = ({
  nextHint,
  pressedCode,
  errorCode,
  showFingerZones = false,
  compact = false,
  onVirtualKeyPress,
}) => {
  const needsShift = Boolean(nextHint?.shift);

  return (
    <div
      className={`w-full max-w-[980px] mx-auto select-none rounded-xl border border-[#f2be63]/18 bg-[#0c1422]/90 shadow-[0_12px_36px_rgba(0,0,0,0.45)] ${
        compact ? 'px-1.5 sm:px-2.5 py-1.5 sm:py-2' : 'px-2 sm:px-3.5 py-2 sm:py-3'
      }`}
      aria-label="Standard Cambodian NiDA Khmer keyboard"
    >
      {/* Subtle top guide bar showing exact next key when active */}
      <div className="flex items-center justify-between gap-2 sm:gap-4 px-1 pb-1.5 text-[11px] sm:text-[12px] text-[#aeb8c9]">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 truncate">
          <span className="font-medium text-[#d8e0ec] whitespace-nowrap">NiDA</span>
          {nextHint && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#f2be63] font-semibold whitespace-nowrap">
                {formatKeycapGlyph(nextHint.displayChar)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-telemetry text-[#f7f2e8] whitespace-nowrap">
                {nextHint.shift ? `⇧${nextHint.label}` : nextHint.label}
              </span>
              {showFingerZones && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline">·</span>
                  <span className="hidden sm:inline text-[#aeb8c9] whitespace-nowrap">
                    {FINGER_NAMES[nextHint.finger]}
                  </span>
                </>
              )}
            </>
          )}
        </div>
        <div className="hidden sm:flex items-center gap-3 text-[11px] text-[#8d9ab0] whitespace-nowrap shrink-0">
          <span>Bottom = Base</span>
          <span aria-hidden="true">·</span>
          <span>Top-left = Shift</span>
        </div>
      </div>

      {/* Keyboard rows */}
      <div className="flex flex-col gap-1 sm:gap-1.5">
        {NIDA_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex items-stretch justify-center gap-[3px] sm:gap-1.5">
            {rowIndex === 3 && (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  if (nextHint && nextHint.shift) {
                    const matched = NIDA_ROWS.flat().find((k) => k.code === nextHint.code);
                    if (matched) onVirtualKeyPress(matched, true);
                  }
                }}
                className={`flex items-center justify-center rounded-lg border px-1.5 sm:px-2.5 text-[10px] sm:text-[11px] font-medium transition-all duration-100 whitespace-nowrap shrink-0 min-w-[34px] sm:min-w-[68px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63] ${
                  needsShift
                    ? 'bg-[#f2be63] text-[#101826] border-[#ffd98a] shadow-[0_0_16px_rgba(242,190,99,0.55)] font-semibold'
                    : 'bg-[#172336] text-[#9fb0c8] border-white/10 hover:bg-[#1e2d45]'
                } ${compact ? 'h-[36px] sm:h-[38px]' : 'h-[42px] sm:h-[46px]'}`}
                aria-label="Shift key"
              >
                <span className="sm:hidden">⇧</span>
                <span className="hidden sm:inline">Shift</span>
              </button>
            )}

            {row.map((keyDef) => {
              const isTarget = nextHint?.code === keyDef.code;
              const isPressed = pressedCode === keyDef.code;
              const isError = errorCode === keyDef.code;
              const isSpace = keyDef.code === 'Space';

              let bgStyle: React.CSSProperties | undefined;
              if (showFingerZones && !isTarget && !isError && !isSpace) {
                bgStyle = { backgroundColor: FINGER_ZONE_COLORS[keyDef.finger] };
              }

              return (
                <button
                  key={keyDef.code}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onVirtualKeyPress(keyDef, Boolean(isTarget && needsShift));
                  }}
                  style={bgStyle}
                  className={`relative flex flex-col justify-between rounded-md sm:rounded-lg border transition-transform duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63] ${
                    compact
                      ? 'h-[36px] sm:h-[38px] px-0.5 sm:px-1.5 py-0.5'
                      : 'h-[42px] sm:h-[46px] px-0.5 sm:px-2 py-0.5 sm:py-1'
                  } ${
                    isSpace
                      ? 'flex-[5] max-w-[360px] items-center justify-center'
                      : 'flex-1 min-w-0 max-w-[66px]'
                  } ${
                    isError
                      ? 'bg-[#e87654]/30 border-[#e87654] text-[#fff1eb] animate-error-nudge'
                      : isTarget
                      ? 'bg-[#f2be63]/28 border-[#ffd98a] text-[#fff8e7] shadow-[0_0_16px_rgba(242,190,99,0.45)] ring-1 ring-[#ffd98a]/70'
                      : 'bg-[#172336]/92 border-white/10 text-[#ebe6dc] hover:bg-[#22314b] hover:border-white/20 active:bg-[#2b3f61]'
                  } ${isPressed ? 'animate-key-pop bg-[#4cc99c]/32 border-[#4cc99c]' : ''}`}
                  aria-label={`${keyDef.label} key: ${keyDef.base}`}
                >
                  {isSpace ? (
                    <span className="text-[11px] sm:text-[12px] font-medium tracking-wider text-[#c7d1e0]">
                      Space
                    </span>
                  ) : (
                    <>
                      {/* Top row: Shift Khmer glyph & physical English label */}
                      <div className="flex w-full items-start justify-between leading-none">
                        <span
                          className={`text-[9px] sm:text-[11px] font-khmer leading-none ${
                            isTarget && needsShift
                              ? 'text-[#ffd98a] font-bold scale-110 origin-top-left'
                              : 'text-[#8e9cb2]'
                          }`}
                        >
                          {formatKeycapGlyph(keyDef.shift)}
                        </span>
                        <span className="hidden sm:inline font-telemetry text-[9px] leading-none text-[#6e7f98]">
                          {keyDef.label}
                        </span>
                      </div>

                      {/* Bottom row: Base Khmer glyph */}
                      <div className="flex w-full items-end justify-center leading-none pb-[1px] sm:pb-0.5">
                        <span
                          className={`${compact ? 'text-[13px] sm:text-[14px]' : 'text-[14px] sm:text-[16px]'} font-khmer leading-none ${
                            isTarget && !needsShift
                              ? 'text-[#ffd98a] font-bold'
                              : 'text-[#f7f2e8]'
                          }`}
                        >
                          {formatKeycapGlyph(keyDef.base)}
                        </span>
                      </div>
                    </>
                  )}
                </button>
              );
            })}

            {rowIndex === 3 && (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  if (nextHint && nextHint.shift) {
                    const matched = NIDA_ROWS.flat().find((k) => k.code === nextHint.code);
                    if (matched) onVirtualKeyPress(matched, true);
                  }
                }}
                className={`hidden sm:flex items-center justify-center rounded-lg border px-2.5 text-[11px] font-medium transition-all duration-100 whitespace-nowrap shrink-0 min-w-[68px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63] ${
                  needsShift
                    ? 'bg-[#f2be63] text-[#101826] border-[#ffd98a] shadow-[0_0_16px_rgba(242,190,99,0.55)] font-semibold'
                    : 'bg-[#172336] text-[#9fb0c8] border-white/10 hover:bg-[#1e2d45]'
                } ${compact ? 'h-[36px] sm:h-[38px]' : 'h-[42px] sm:h-[46px]'}`}
                aria-label="Shift key"
              >
                Shift
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
