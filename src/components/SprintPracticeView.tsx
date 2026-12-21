import React from 'react';
import {
  formatKhmerGlyph,
  getNextKeyHint,
  KHMER_MARK_NAMES,
} from '../game/khmerKeyboard';
import { PRACTICE_LESSONS } from '../game/khmerWords';
import { GameMode, KhmerWordEntry, PracticeLessonId } from '../game/types';
import { ChuonNathTribute } from './ChuonNathTribute';

interface SprintPracticeViewProps {
  mode: GameMode;
  currentWord: KhmerWordEntry;
  upcomingWords: KhmerWordEntry[];
  typedIndex: number;
  errorFlash: boolean;
  showMeanings: boolean;
  lessonId: PracticeLessonId;
  lessonProgressIndex: number;
  lessonTotal: number;
  wordKey: number;
  onSelectLesson: (id: PracticeLessonId) => void;
}

export const SprintPracticeView: React.FC<SprintPracticeViewProps> = ({
  mode,
  currentWord,
  upcomingWords,
  typedIndex,
  errorFlash,
  showMeanings,
  lessonId,
  lessonProgressIndex,
  lessonTotal,
  wordKey,
  onSelectLesson,
}) => {
  const hint = getNextKeyHint(currentWord.km, typedIndex);
  const nextChar = currentWord.km[typedIndex] ?? '';
  const markName = KHMER_MARK_NAMES[nextChar];

  // For clean visual feedback, split into typed prefix & remaining suffix
  // Note: Khmer shaping requires rendering the full word together so subscript ligatures shape properly.
  // We show a crisp full-word display + an interactive code-point progress strip right underneath!
  const codePoints = Array.from(currentWord.km);

  return (
    <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-3 sm:px-6 pt-2 sm:pt-4 pb-2 sm:pb-4 pointer-events-none overflow-y-auto no-scrollbar">
      {/* Respectful portrait & engraved Khmer inscription placed above the typing stage */}
      <ChuonNathTribute variant="compact" className="mb-3 sm:mb-4 w-full max-w-[540px]" />

      {/* Lesson selector strip for Key Practice mode */}
      {mode === 'practice' && (
        <div className="mb-3 sm:mb-5 flex max-w-full flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar rounded-xl border border-[#f2be63]/20 bg-[#0d1624]/82 p-1 pointer-events-auto">
          {PRACTICE_LESSONS.map((lesson) => {
            const active = lesson.id === lessonId;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onSelectLesson(lesson.id)}
                className={`rounded-lg px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63] ${
                  active
                    ? 'bg-[#f2be63] text-[#101826] font-semibold'
                    : 'text-[#c2ccda] hover:text-white hover:bg-white/8'
                }`}
              >
                {lesson.titleEn}
              </button>
            );
          })}
        </div>
      )}

      {/* Subtle upcoming word queue (Temple Sprint) */}
      {mode === 'sprint' && upcomingWords.length > 0 && (
        <div className="mb-3 sm:mb-4 flex items-center gap-4 sm:gap-5 text-base sm:text-lg font-khmer text-[#b6c0d0]/70">
          {upcomingWords.slice(0, 3).map((w, idx) => (
            <span
              key={`${w.id}-${idx}`}
              className="whitespace-nowrap"
              style={{ opacity: Math.max(0.28, 0.72 - idx * 0.2) }}
            >
              {w.km}
            </span>
          ))}
        </div>
      )}

      {/* Focal active word stage */}
      <div
        key={wordKey}
        className={`flex w-full max-w-[680px] flex-col items-center justify-center rounded-2xl border px-5 sm:px-10 py-5 sm:py-7 min-w-0 sm:min-w-[440px] animate-word-enter transition-colors duration-150 ${
          errorFlash
            ? 'bg-[#2a191a]/90 border-[#e87654]/80 animate-error-nudge'
            : 'bg-[#0c1523]/84 border-[#f2be63]/28 shadow-[0_24px_64px_rgba(0,0,0,0.45)]'
        }`}
      >
        {/* Quiet metadata line */}
        <div className="mb-2 flex items-center gap-2 text-xs text-[#aeb8c9]">
          <span>{currentWord.category}</span>
          {mode === 'practice' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-telemetry text-[#f2be63]">
                {lessonProgressIndex + 1} / {lessonTotal}
              </span>
            </>
          )}
        </div>

        {/* Large properly-shaped Khmer target word */}
        <div
          className="font-khmer font-semibold leading-[1.55] tracking-normal text-[#fff8eb] text-center"
          style={{
            fontSize: codePoints.length > 8 ? 'clamp(2.2rem, 4vw, 3.2rem)' : 'clamp(2.9rem, 5.2vw, 4.4rem)',
            textShadow: '0 4px 24px rgba(0,0,0,0.5)',
          }}
        >
          {currentWord.km}
        </div>

        {/* Optional pronunciation & English gloss */}
        {showMeanings && (
          <div className="mt-1 flex items-center gap-2.5 text-sm">
            <span className="text-[#f2be63] font-medium">{currentWord.rom}</span>
            <span aria-hidden="true" className="text-[#69788f]">·</span>
            <span className="text-[#d6dde8]">{currentWord.en}</span>
          </div>
        )}

        {/* Exact Unicode typing sequence strip (critical for learning Khmer coeng & vowel order!) */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
          {codePoints.map((ch, idx) => {
            const done = idx < typedIndex;
            const current = idx === typedIndex;
            return (
              <div
                key={`${idx}-${ch}`}
                className={`flex flex-col items-center justify-center rounded-lg border min-w-[38px] px-2 py-1.5 transition-all duration-120 ${
                  done
                    ? 'bg-[#4cc99c]/22 border-[#4cc99c]/65 text-[#7cf0c5]'
                    : current
                    ? errorFlash
                      ? 'bg-[#e87654]/28 border-[#e87654] text-[#ffe8df] scale-105'
                      : 'bg-[#f2be63]/22 border-[#ffd98a] text-[#fff6df] scale-105 shadow-[0_0_16px_rgba(242,190,99,0.3)]'
                    : 'bg-white/[0.04] border-white/10 text-[#9aa7bc]'
                }`}
              >
                <span className="font-khmer text-base leading-none font-semibold">
                  {formatKhmerGlyph(ch).replace(' (ជើង)', '')}
                </span>
              </div>
            );
          })}
        </div>

        {/* Concise next-key action hint */}
        {hint && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#c7d0df]">
            <span>Press</span>
            <span className="font-telemetry font-semibold text-[#101826] bg-[#f2be63] rounded px-1.5 py-0.5 leading-none">
              {hint.shift ? `Shift + ${hint.label}` : hint.label}
            </span>
            <span className="text-[#f7f2e8] font-khmer">
              ({formatKhmerGlyph(nextChar)})
            </span>
            {markName && (
              <>
                <span aria-hidden="true" className="text-[#69788f]">·</span>
                <span className="text-[#aeb8c9]">{markName}</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
