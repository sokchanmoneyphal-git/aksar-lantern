import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  BookOpen,
  Languages,
  Home,
  Flame,
  Heart,
  Users,
  X,
} from 'lucide-react';
import { AmbientIntroAudio } from './components/AmbientIntroAudio';
import { CreatorCreditFooter } from './components/CreatorCreditFooter';
import { KhmerKeyboard } from './components/KhmerKeyboard';
import { KhmerTitleLockup } from './components/KhmerTitleLockup';
import { LanternCanvas, LanternCanvasHandle } from './components/LanternCanvas';
import { PlayerRegistrationGate } from './components/PlayerRegistrationGate';
import { SprintPracticeView } from './components/SprintPracticeView';
import {
  getNextKeyHint,
  mapPhysicalEventToKhmer,
  matchTypedInput,
  NiDAKeyDef,
} from './game/khmerKeyboard';
import {
  getLessonById,
  getWordsForDifficulty,
  shuffleWords,
} from './game/khmerWords';
import { soundEngine } from './game/sound';
import {
  loadActivePlayer,
  loadBestScores,
  loadPlayerRegistry,
  saveActivePlayer,
  saveBestScores,
} from './game/storage';
import {
  BestScores,
  DifficultyTier,
  GameMode,
  GameState,
  GameSummary,
  HudSnapshot,
  KhmerWordEntry,
  PlayerProfile,
  PracticeLessonId,
} from './game/types';

const TWILIGHT_BACKDROP = '/src/assets/images/khmer_twilight_backdrop_1797853211351.jpg';
const DAWN_BACKDROP = '/src/assets/images/khmer_dawn_temple_1797853212633.jpg';

const SPRINT_DURATION = 60;

const INITIAL_HUD: HudSnapshot = {
  score: 0,
  lives: 5,
  maxLives: 5,
  wave: 1,
  combo: 0,
  maxCombo: 0,
  wordsCompleted: 0,
  correctChars: 0,
  totalKeystrokes: 0,
  accuracy: 100,
  wpm: 0,
  cpm: 0,
  timeRemaining: SPRINT_DURATION,
  elapsedSeconds: 0,
  lockedTarget: null,
};

function isKhmerChar(str: string): boolean {
  if (!str || str.length !== 1) return false;
  const code = str.charCodeAt(0);
  return code >= 0x1780 && code <= 0x17ff;
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [mode, setMode] = useState<GameMode>('lantern');
  const [difficulty, setDifficulty] = useState<DifficultyTier>('beginner');
  const [lessonId, setLessonId] = useState<PracticeLessonId>('home_row');

  const [showKeyboard, setShowKeyboard] = useState(true);
  const [showMeanings, setShowMeanings] = useState(true);
  const [autoMapQwerty, setAutoMapQwerty] = useState(true);
  const [muted, setMuted] = useState(false);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [bestScores, setBestScores] = useState<BestScores>(() => loadBestScores());
  const [summary, setSummary] = useState<GameSummary | null>(null);

  // Mandatory player registration (Name, Gender, Location ONLY — no Telegram/Gmail/phone)
  const [playerProfile, setPlayerProfile] = useState<PlayerProfile | null>(() => loadActivePlayer());
  const [editingProfile, setEditingProfile] = useState(false);
  const [playerRegistry, setPlayerRegistry] = useState<PlayerProfile[]>(() => loadPlayerRegistry());
  const [showRegistryModal, setShowRegistryModal] = useState(false);

  // Keyboard visual feedback state
  const [pressedCode, setPressedCode] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const pressedTimerRef = useRef<number | null>(null);
  const errorTimerRef = useRef<number | null>(null);

  // Lantern locked word tracking for keyboard highlight
  const [lanternTarget, setLanternTarget] = useState<{
    km: string;
    typedIndex: number;
    rom: string;
    en: string;
  } | null>(null);

  // Sprint & Practice queue state
  const [wordQueue, setWordQueue] = useState<KhmerWordEntry[]>([]);
  const [wordIndex, setWordIndex] = useState(0);
  const [typedIndex, setTypedIndex] = useState(0);
  const [sprintErrorFlash, setSprintErrorFlash] = useState(false);
  const [wordAnimKey, setWordAnimKey] = useState(1);

  const sprintStatsRef = useRef({
    score: 0,
    combo: 0,
    maxCombo: 0,
    wordsCompleted: 0,
    correctChars: 0,
    totalKeystrokes: 0,
    elapsedSeconds: 0,
    timeRemaining: SPRINT_DURATION,
    missedWords: [] as KhmerWordEntry[],
  });

  const canvasRef = useRef<LanternCanvasHandle | null>(null);
  const keyboardContainerRef = useRef<HTMLDivElement | null>(null);
  const [kbHeight, setKbHeight] = useState(250);

  // Measure keyboard height so Lantern waterline stays cleanly above it
  useEffect(() => {
    const updateHeight = () => {
      if (!showKeyboard || gameState === 'TITLE_MENU') {
        setKbHeight(0);
        return;
      }
      const el = keyboardContainerRef.current;
      if (el) {
        setKbHeight(el.getBoundingClientRect().height + 16);
      } else {
        setKbHeight(250);
      }
    };
    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [showKeyboard, gameState, mode]);

  const clearFeedbackTimers = () => {
    if (pressedTimerRef.current) {
      window.clearTimeout(pressedTimerRef.current);
      pressedTimerRef.current = null;
    }
    if (errorTimerRef.current) {
      window.clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearFeedbackTimers();
  }, []);

  const flashKey = useCallback((code: string | null, isError: boolean) => {
    if (!code) return;
    if (isError) {
      setErrorCode(code);
      if (errorTimerRef.current) window.clearTimeout(errorTimerRef.current);
      errorTimerRef.current = window.setTimeout(() => setErrorCode(null), 190);
    } else {
      setPressedCode(code);
      if (pressedTimerRef.current) window.clearTimeout(pressedTimerRef.current);
      pressedTimerRef.current = window.setTimeout(() => setPressedCode(null), 140);
    }
  }, []);

  const finishGame = useCallback(
    (
      endReason: 'complete' | 'lives' | 'manual',
      missedWords: KhmerWordEntry[] = []
    ) => {
      const s =
        mode === 'lantern'
          ? canvasRef.current?.getStats() ?? {
              score: hud.score,
              wave: hud.wave,
              combo: hud.combo,
              maxCombo: hud.maxCombo,
              wordsCompleted: hud.wordsCompleted,
              correctChars: hud.correctChars,
              totalKeystrokes: hud.totalKeystrokes,
              elapsedSeconds: hud.elapsedSeconds,
            }
          : {
              ...sprintStatsRef.current,
              wave: 1,
            };

      const mins = Math.max(s.elapsedSeconds / 60, 0.05);
      const wpm = Math.round(s.correctChars / 5 / mins);
      const cpm = Math.round(s.correctChars / mins);
      const accuracy =
        s.totalKeystrokes > 0 ? Math.round((s.correctChars / s.totalKeystrokes) * 100) : 100;

      const prev = loadBestScores();
      let isNewBest = false;
      const nextBest: BestScores = {
        ...prev,
        totalWordsMastered: prev.totalWordsMastered + s.wordsCompleted,
      };

      if (mode === 'lantern' && s.score > prev.lanternHighScore) {
        nextBest.lanternHighScore = s.score;
        isNewBest = s.score > 0;
      }
      if (mode === 'sprint') {
        if (wpm > prev.sprintBestWpm) {
          nextBest.sprintBestWpm = wpm;
          isNewBest = wpm > 0;
        }
        if (s.score > prev.sprintBestScore) {
          nextBest.sprintBestScore = s.score;
        }
      }

      saveBestScores(nextBest);
      setBestScores(nextBest);

      setSummary({
        mode,
        difficulty,
        lessonId,
        score: s.score,
        wpm,
        cpm,
        accuracy,
        wordsCompleted: s.wordsCompleted,
        maxCombo: s.maxCombo,
        waveReached: 'wave' in s ? s.wave : 1,
        isNewBest,
        elapsedSeconds: Math.round(s.elapsedSeconds),
        endReason,
        missedWords,
      });

      soundEngine.playGong();
      setGameState('GAME_OVER');
    },
    [difficulty, hud, lessonId, mode]
  );

  // Start or restart current game mode
  const startGame = useCallback(
    (overrideMode?: GameMode, overrideLesson?: PracticeLessonId) => {
      soundEngine.unlock();
      const targetMode = overrideMode ?? mode;
      const targetLesson = overrideLesson ?? lessonId;
      if (overrideMode) setMode(overrideMode);
      if (overrideLesson) setLessonId(overrideLesson);

      setSummary(null);
      setPressedCode(null);
      setErrorCode(null);
      setSprintErrorFlash(false);

      if (targetMode === 'lantern') {
        setHud({ ...INITIAL_HUD });
        setGameState('PLAYING');
        // Defer reset until canvas ref has updated state
        window.requestAnimationFrame(() => {
          canvasRef.current?.resetGame();
        });
      } else if (targetMode === 'sprint') {
        const pool = shuffleWords(getWordsForDifficulty(difficulty, 2));
        setWordQueue(pool);
        setWordIndex(0);
        setTypedIndex(0);
        setWordAnimKey((k) => k + 1);
        sprintStatsRef.current = {
          score: 0,
          combo: 0,
          maxCombo: 0,
          wordsCompleted: 0,
          correctChars: 0,
          totalKeystrokes: 0,
          elapsedSeconds: 0,
          timeRemaining: SPRINT_DURATION,
          missedWords: [],
        };
        setHud({ ...INITIAL_HUD, timeRemaining: SPRINT_DURATION });
        setGameState('PLAYING');
      } else {
        const lesson = getLessonById(targetLesson);
        setWordQueue(lesson.items);
        setWordIndex(0);
        setTypedIndex(0);
        setWordAnimKey((k) => k + 1);
        sprintStatsRef.current = {
          score: 0,
          combo: 0,
          maxCombo: 0,
          wordsCompleted: 0,
          correctChars: 0,
          totalKeystrokes: 0,
          elapsedSeconds: 0,
          timeRemaining: 0,
          missedWords: [],
        };
        setHud({ ...INITIAL_HUD, timeRemaining: 0 });
        setGameState('PLAYING');
      }
    },
    [difficulty, lessonId, mode]
  );

  // Timer loop for Temple Sprint & Key Practice elapsed time
  useEffect(() => {
    if (gameState !== 'PLAYING' || mode === 'lantern') return;

    const interval = window.setInterval(() => {
      const st = sprintStatsRef.current;
      st.elapsedSeconds += 0.2;
      if (mode === 'sprint') {
        st.timeRemaining = Math.max(0, SPRINT_DURATION - st.elapsedSeconds);
      }

      const mins = Math.max(st.elapsedSeconds / 60, 0.05);
      const wpm = st.elapsedSeconds > 1.2 ? Math.round(st.correctChars / 5 / mins) : 0;
      const cpm = st.elapsedSeconds > 1.2 ? Math.round(st.correctChars / mins) : 0;
      const accuracy =
        st.totalKeystrokes > 0 ? Math.round((st.correctChars / st.totalKeystrokes) * 100) : 100;

      setHud({
        ...INITIAL_HUD,
        score: st.score,
        combo: st.combo,
        maxCombo: st.maxCombo,
        wordsCompleted: st.wordsCompleted,
        correctChars: st.correctChars,
        totalKeystrokes: st.totalKeystrokes,
        accuracy,
        wpm,
        cpm,
        elapsedSeconds: st.elapsedSeconds,
        timeRemaining: Math.ceil(st.timeRemaining),
      });

      if (mode === 'sprint' && st.timeRemaining <= 0) {
        window.clearInterval(interval);
        finishGame('complete', st.missedWords);
      }
    }, 200);

    return () => window.clearInterval(interval);
  }, [finishGame, gameState, mode]);

  const currentWord = useMemo(() => {
    return wordQueue[wordIndex] ?? null;
  }, [wordIndex, wordQueue]);

  // Process Khmer input character/sequence across all modes
  const processInput = useCallback(
    (seq: string, physicalCode: string | null) => {
      if (gameState !== 'PLAYING' || !seq) return;
      soundEngine.unlock();

      if (mode === 'lantern') {
        const res = canvasRef.current?.handleInputSequence(seq);
        if (!res) return;
        flashKey(physicalCode, res.error);
        return;
      }

      // Temple Sprint or Key Practice
      if (!currentWord) return;
      const st = sprintStatsRef.current;
      st.totalKeystrokes += 1;

      const consumed = matchTypedInput(currentWord.km, typedIndex, seq);
      if (consumed > 0) {
        const nextTyped = typedIndex + consumed;
        st.correctChars += consumed;
        flashKey(physicalCode, false);
        setSprintErrorFlash(false);

        if (nextTyped >= currentWord.km.length) {
          st.wordsCompleted += 1;
          st.combo += 1;
          st.maxCombo = Math.max(st.maxCombo, st.combo);
          const mult = Math.min(1 + Math.floor((st.combo - 1) / 3), 5);
          st.score += currentWord.km.length * 25 * mult;
          soundEngine.playWordComplete(st.combo);

          const nextIdx = wordIndex + 1;
          if (mode === 'practice' && nextIdx >= wordQueue.length) {
            finishGame('complete', []);
            return;
          }
          if (mode === 'sprint' && nextIdx >= wordQueue.length) {
            const reshuffled = shuffleWords(getWordsForDifficulty(difficulty, 2));
            setWordQueue(reshuffled);
            setWordIndex(0);
          } else {
            setWordIndex(nextIdx);
          }
          setTypedIndex(0);
          setWordAnimKey((k) => k + 1);
        } else {
          setTypedIndex(nextTyped);
          soundEngine.playKeyHit(nextTyped);
        }
      } else {
        st.combo = 0;
        setSprintErrorFlash(true);
        flashKey(physicalCode, true);
        soundEngine.playKeyError();
        window.setTimeout(() => setSprintErrorFlash(false), 180);
      }

      const mins = Math.max(st.elapsedSeconds / 60, 0.05);
      setHud((prev) => ({
        ...prev,
        score: st.score,
        combo: st.combo,
        maxCombo: st.maxCombo,
        wordsCompleted: st.wordsCompleted,
        correctChars: st.correctChars,
        totalKeystrokes: st.totalKeystrokes,
        accuracy:
          st.totalKeystrokes > 0 ? Math.round((st.correctChars / st.totalKeystrokes) * 100) : 100,
        wpm: st.elapsedSeconds > 1.2 ? Math.round(st.correctChars / 5 / mins) : prev.wpm,
        cpm: st.elapsedSeconds > 1.2 ? Math.round(st.correctChars / mins) : prev.cpm,
      }));
    },
    [currentWord, difficulty, finishGame, flashKey, gameState, mode, typedIndex, wordIndex, wordQueue.length]
  );

  // Global keyboard input handler (supports native OS Khmer IME AND direct English QWERTY -> NiDA)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (!playerProfile || editingProfile || showRegistryModal) return;
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'SELECT' || activeTag === 'TEXTAREA') {
        return;
      }

      if (e.key === 'Escape') {
        if (gameState === 'PLAYING') {
          e.preventDefault();
          setGameState('PAUSED');
        } else if (gameState === 'PAUSED') {
          e.preventDefault();
          setGameState('PLAYING');
        }
        return;
      }

      if (gameState === 'TITLE_MENU') {
        if (e.key === 'Enter' || e.key === ' ') {
          if (activeTag !== 'BUTTON') {
            e.preventDefault();
            startGame();
          }
        }
        return;
      }

      if (gameState === 'GAME_OVER') {
        if (e.key === 'Enter') {
          e.preventDefault();
          startGame();
        }
        return;
      }

      if (gameState !== 'PLAYING') return;

      // Cycle target lantern with Tab
      if (e.key === 'Tab' && mode === 'lantern') {
        e.preventDefault();
        canvasRef.current?.cycleTarget();
        return;
      }

      // Ignore pure modifier / navigation keys
      if (
        e.key === 'Shift' ||
        e.key === 'CapsLock' ||
        e.key === 'Backspace' ||
        e.key === 'Enter' ||
        e.key.startsWith('Arrow') ||
        e.key.startsWith('F') && e.key.length > 1
      ) {
        return;
      }

      // 1. Native Khmer Unicode input from OS keyboard
      if (isKhmerChar(e.key)) {
        e.preventDefault();
        processInput(e.key, e.code);
        return;
      }

      // 2. Auto-mapped physical English QWERTY -> Standard NiDA Khmer
      if (autoMapQwerty) {
        const mapped = mapPhysicalEventToKhmer(e);
        if (mapped) {
          e.preventDefault();
          processInput(mapped, e.code);
        }
      }
    };

    const onBlur = () => {
      setPressedCode(null);
      setErrorCode(null);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onBlur);
    };
  }, [autoMapQwerty, editingProfile, gameState, mode, playerProfile, processInput, showRegistryModal, startGame]);

  const handleVirtualKeyPress = useCallback(
    (def: NiDAKeyDef, shift: boolean) => {
      const seq = shift ? def.shift : def.base;
      processInput(seq, def.code);
    },
    [processInput]
  );

  const handleToggleMute = () => {
    const next = soundEngine.toggleMute();
    setMuted(next);
  };

  // Compute next key hint for virtual keyboard
  const nextHint = useMemo(() => {
    if (gameState !== 'PLAYING') return null;
    if (mode === 'lantern') {
      if (!lanternTarget) return null;
      return getNextKeyHint(lanternTarget.km, lanternTarget.typedIndex);
    }
    if (!currentWord) return null;
    return getNextKeyHint(currentWord.km, typedIndex);
  }, [currentWord, gameState, lanternTarget, mode, typedIndex]);

  const handleLanternGameOver = useCallback(
    (missedWords: KhmerWordEntry[]) => {
      finishGame('lives', missedWords);
    },
    [finishGame]
  );

  const handleProfileSubmit = useCallback((profile: PlayerProfile) => {
    saveActivePlayer(profile);
    setPlayerProfile(profile);
    setPlayerRegistry(loadPlayerRegistry());
    setEditingProfile(false);
    soundEngine.unlock();
  }, []);

  const showRegistrationGate = !playerProfile || editingProfile;

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#0d1522] text-[#f7f2e8]">
      {/* Isolated 60fps Canvas backdrop & Lantern Fall simulation */}
      <LanternCanvas
        ref={canvasRef}
        gameState={!showRegistrationGate && mode === 'lantern' ? gameState : 'TITLE_MENU'}
        difficulty={difficulty}
        showMeanings={showMeanings}
        keyboardReservePx={mode === 'lantern' && showKeyboard ? kbHeight : 0}
        backdropSrc={TWILIGHT_BACKDROP}
        onHudUpdate={setHud}
        onGameOver={handleLanternGameOver}
        onLockedTargetChange={setLanternTarget}
      />

      {/* Completely invisible looping Champey Siem Reap intro audio (no UI, no title, no play button) */}
      <AmbientIntroAudio muted={muted} />

      {/* ==================== MANDATORY PLAYER REGISTRATION GATE ==================== */}
      {showRegistrationGate && (
        <PlayerRegistrationGate
          initialProfile={editingProfile ? playerProfile : null}
          onCancel={editingProfile ? () => setEditingProfile(false) : undefined}
          onSubmit={handleProfileSubmit}
        />
      )}

      {/* ==================== TITLE SCREEN ==================== */}
      {!showRegistrationGate && gameState === 'TITLE_MENU' && (
        <div className="relative z-20 flex h-full w-full flex-col justify-between overflow-y-auto no-scrollbar safe-pt safe-pb safe-px px-5 py-6 sm:px-14 sm:py-10">
          {/* Calm top bar: registered player greeting on left, subtle records & mute on right */}
          <div className="flex w-full items-center justify-between gap-3 text-xs text-[#c7d1e0] min-h-[44px]">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
              <span className="font-khmer text-xs sm:text-sm text-[#fff6df] truncate">
                សួស្តី, <strong className="font-semibold text-[#ffd98a]">{playerProfile.name}</strong>
              </span>
              <span aria-hidden="true" className="text-[#5e6e86]">·</span>
              <span className="font-khmer text-[#b7c3d4] truncate">{playerProfile.gender}</span>
              <span aria-hidden="true" className="text-[#5e6e86]">·</span>
              <span className="font-khmer text-[#b7c3d4] truncate">{playerProfile.location}</span>
              <button
                type="button"
                onClick={() => setEditingProfile(true)}
                className="ml-1 text-[11px] font-khmer text-[#f2be63] underline decoration-[#f2be63]/40 underline-offset-4 hover:text-[#ffd98a] whitespace-nowrap cursor-pointer"
              >
                ប្តូរអ្នកលេង
              </button>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {bestScores.lanternHighScore > 0 && (
                <div className="hidden md:flex items-center gap-1.5">
                  <span className="text-[#96a4ba]">Best</span>
                  <span className="font-telemetry font-semibold text-[#f2be63]">
                    {bestScores.lanternHighScore.toLocaleString()}
                  </span>
                </div>
              )}
              {bestScores.sprintBestWpm > 0 && (
                <div className="hidden md:flex items-center gap-1.5">
                  <span className="text-[#96a4ba]">Sprint</span>
                  <span className="font-telemetry font-semibold text-[#f2be63]">
                    {bestScores.sprintBestWpm} WPM
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setPlayerRegistry(loadPlayerRegistry());
                  setShowRegistryModal(true);
                }}
                aria-label="View registered players list"
                title="បញ្ជីអ្នកចុះឈ្មោះ"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/12 bg-[#0d1624]/60 px-2.5 text-xs font-khmer text-[#d6deea] hover:border-[#f2be63]/50 hover:text-[#f2be63] transition-colors cursor-pointer"
              >
                <Users className="h-3.5 w-3.5" />
                <span className="hidden sm:inline font-telemetry">{playerRegistry.length}</span>
              </button>
              <button
                type="button"
                onClick={handleToggleMute}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-[#0d1624]/60 text-[#d6deea] hover:border-[#f2be63]/50 hover:text-[#f2be63] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63]"
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                title={muted ? 'បើកសំឡេង' : 'បិទសំឡេង'}
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Left negative-space hero lockup beside Angkor twilight horizon */}
          <div className="flex max-w-[540px] flex-col items-start gap-6 sm:gap-7 my-auto py-4">
            <KhmerTitleLockup />

            {/* Mode selector */}
            <div className="flex flex-col gap-3 w-full">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#f2be63]/20 bg-[#0b1320]/78 p-1 w-fit max-w-full">
                {(
                  [
                    { id: 'lantern', label: 'Lantern Fall' },
                    { id: 'sprint', label: 'Temple Sprint' },
                    { id: 'practice', label: 'Key Practice' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    className={`rounded-lg px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63] ${
                      mode === item.id
                        ? 'bg-[#f2be63] text-[#101826] font-semibold'
                        : 'text-[#c9d2e0] hover:text-white hover:bg-white/8'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Difficulty selector (for Lantern & Sprint) */}
              {mode !== 'practice' ? (
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-[#98a6bc]">Level</span>
                  <div className="flex items-center gap-3">
                    {(['beginner', 'intermediate', 'master'] as const).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setDifficulty(tier)}
                        className={`pb-0.5 border-b-2 text-sm capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63] ${
                          difficulty === tier
                            ? 'border-[#f2be63] text-[#fff6df] font-semibold'
                            : 'border-transparent text-[#9aa8be] hover:text-[#e1e7f0]'
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-[#c7d1e0]">
                  <span>Untimed guided drills covering Home Row, Vowels, and Subscripts</span>
                </div>
              )}
            </div>

            {/* Single primary Start CTA */}
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => startGame()}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-[#f2be63] px-7 py-3.5 text-[15px] font-semibold text-[#101826] shadow-[0_10px_30px_rgba(242,190,99,0.28)] hover:bg-[#ffd480] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fff2cf] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1522]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start Game</span>
              </button>
            </div>
          </div>

          {/* Bottom row: Creator credit with NPIC logo + concise controls hint */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-2">
            <CreatorCreditFooter compact />
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#a5b2c6] shrink-0">
              <span>Phone, Windows & Mac</span>
              <span aria-hidden="true">·</span>
              <span>Tab Switch</span>
              <span aria-hidden="true">·</span>
              <span>Esc Pause</span>
            </div>
          </div>
        </div>
      )}

      {/* ==================== REGISTERED PLAYERS LIST MODAL ==================== */}
      {showRegistryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060b14]/70 px-4">
          <div className="w-full max-w-md rounded-2xl border border-[#f2be63]/28 bg-[#0f1929] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.65)]">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div>
                <h3 className="font-moul text-lg text-[#f7e8c8]">បញ្ជីអ្នកចុះឈ្មោះ</h3>
                <p className="text-xs text-[#9aa8be] font-khmer mt-0.5">
                  សរុប {playerRegistry.length} នាក់ (ឈ្មោះ · ភេទ · ទីតាំង)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRegistryModal(false)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-[#cfd8e6] hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 max-h-[300px] overflow-y-auto divide-y divide-white/[0.07]">
              {playerRegistry.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#9aa8be] font-khmer">
                  មិនទាន់មានអ្នកចុះឈ្មោះនៅឡើយទេ
                </p>
              ) : (
                playerRegistry.map((p, idx) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm font-khmer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-telemetry text-xs text-[#f2be63] w-5 shrink-0">
                        {idx + 1}.
                      </span>
                      <span className="text-[#fff6df] font-medium truncate">{p.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#aeb8c9] shrink-0">
                      <span>{p.gender}</span>
                      <span aria-hidden="true">·</span>
                      <span className="max-w-[130px] truncate">{p.location}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== ACTIVE PLAY HUD & ARENA ==================== */}
      {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
        <div className="relative z-20 flex h-full w-full flex-col justify-between safe-pt safe-pb pointer-events-none">
          {/* Unobtrusive Top Perimeter Status Bar */}
          <header className="flex w-full items-center justify-between gap-2 sm:gap-4 px-2.5 sm:px-5 py-2 sm:py-3">
            {/* Left cluster: numeric game telemetry */}
            <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-5 gap-y-1 rounded-xl border border-[#f2be63]/16 bg-[#0c1422]/80 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm">
              <div className="flex items-baseline gap-1">
                <span className="text-[10px] sm:text-[11px] text-[#9aa8be]">Score</span>
                <span className="font-telemetry font-semibold text-[#fff7e6]">
                  {hud.score.toLocaleString()}
                </span>
              </div>

              {mode === 'lantern' && (
                <>
                  <div className="flex items-center gap-0.5 sm:gap-1" aria-label={`Lives: ${hud.lives} of ${hud.maxLives}`}>
                    {Array.from({ length: hud.maxLives }).map((_, i) => (
                      <Heart
                        key={i}
                        className={`h-3 w-3 sm:h-3.5 sm:w-3.5 transition-transform ${
                          i < hud.lives
                            ? 'fill-[#e87654] text-[#e87654]'
                            : 'text-[#425066]'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="hidden sm:flex items-baseline gap-1">
                    <span className="text-[11px] text-[#9aa8be]">Wave</span>
                    <span className="font-telemetry font-semibold text-[#f2be63]">
                      {hud.wave}
                    </span>
                  </div>
                </>
              )}

              {mode === 'sprint' && (
                <div className="flex items-baseline gap-1">
                  <span className="text-[10px] sm:text-[11px] text-[#9aa8be]">Time</span>
                  <span
                    className={`font-telemetry font-semibold ${
                      hud.timeRemaining <= 10 ? 'text-[#e87654]' : 'text-[#f2be63]'
                    }`}
                  >
                    {hud.timeRemaining}s
                  </span>
                </div>
              )}

              <div className="hidden sm:flex items-baseline gap-1.5">
                <span className="text-[11px] text-[#9aa8be]">WPM</span>
                <span className="font-telemetry font-semibold text-[#f7f2e8]">{hud.wpm}</span>
              </div>

              <div className="hidden md:flex items-baseline gap-1.5">
                <span className="text-[11px] text-[#9aa8be]">Acc</span>
                <span className="font-telemetry font-semibold text-[#4cc99c]">
                  {hud.accuracy}%
                </span>
              </div>

              {hud.combo > 1 && (
                <div className="flex items-center gap-0.5 text-[#ffd98a] font-telemetry font-semibold">
                  <Flame className="h-3.5 w-3.5 fill-[#f2be63] text-[#f2be63]" />
                  <span>{hud.combo}</span>
                </div>
              )}
            </div>

            {/* Right cluster: compact interactive utility controls */}
            <div className="flex items-center gap-1 sm:gap-1.5 pointer-events-auto">
              <button
                type="button"
                onClick={() => setAutoMapQwerty((v) => !v)}
                title={
                  autoMapQwerty
                    ? 'English QWERTY maps directly to Khmer NiDA keys'
                    : 'Expecting OS Khmer Unicode keyboard'
                }
                className={`inline-flex h-9 items-center gap-1 rounded-lg border px-2 sm:px-2.5 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63] ${
                  autoMapQwerty
                    ? 'border-[#f2be63]/45 bg-[#f2be63]/16 text-[#ffd98a]'
                    : 'border-white/14 bg-[#0c1422]/78 text-[#b5c0d1] hover:text-white'
                }`}
              >
                <Languages className="h-3.5 w-3.5" />
                <span className="hidden md:inline">
                  {autoMapQwerty ? 'Auto NiDA' : 'OS Khmer'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowMeanings((v) => !v)}
                aria-label="Toggle English meanings"
                title="Toggle English meanings"
                className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63] ${
                  showMeanings
                    ? 'border-[#f2be63]/45 bg-[#f2be63]/16 text-[#ffd98a]'
                    : 'border-white/14 bg-[#0c1422]/78 text-[#9aa8be] hover:text-white'
                }`}
              >
                <BookOpen className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setShowKeyboard((v) => !v)}
                aria-label="Toggle virtual Khmer keyboard"
                title="Toggle virtual Khmer keyboard"
                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63] ${
                  showKeyboard
                    ? 'border-[#f2be63]/45 bg-[#f2be63]/16 text-[#ffd98a]'
                    : 'border-white/14 bg-[#0c1422]/78 text-[#9aa8be] hover:text-white'
                }`}
              >
                <Keyboard className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/14 bg-[#0c1422]/78 text-[#d6deea] hover:border-[#f2be63]/50 hover:text-[#f2be63] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63]"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() =>
                  setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'))
                }
                aria-label="Pause game"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/14 bg-[#0c1422]/78 text-[#d6deea] hover:border-[#f2be63]/50 hover:text-[#f2be63] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63]"
              >
                <Pause className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Center playfield for Temple Sprint or Key Practice */}
          {mode !== 'lantern' && currentWord ? (
            <SprintPracticeView
              mode={mode}
              currentWord={currentWord}
              upcomingWords={wordQueue.slice(wordIndex + 1, wordIndex + 4)}
              typedIndex={typedIndex}
              errorFlash={sprintErrorFlash}
              showMeanings={showMeanings}
              lessonId={lessonId}
              lessonProgressIndex={wordIndex}
              lessonTotal={wordQueue.length}
              wordKey={wordAnimKey}
              onSelectLesson={(id) => startGame('practice', id)}
            />
          ) : (
            <div className="flex-1" />
          )}

          {/* Optional Bottom Virtual NiDA Khmer Keyboard */}
          {showKeyboard && (
            <div
              ref={keyboardContainerRef}
              className="w-full px-1.5 sm:px-3 pb-1.5 sm:pb-3 pointer-events-auto"
            >
              <KhmerKeyboard
                nextHint={nextHint}
                pressedCode={pressedCode}
                errorCode={errorCode}
                showFingerZones={mode === 'practice'}
                compact={mode === 'lantern'}
                onVirtualKeyPress={handleVirtualKeyPress}
              />
            </div>
          )}
        </div>
      )}

      {/* ==================== PAUSE MODAL ==================== */}
      {gameState === 'PAUSED' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060b14]/65 px-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#f2be63]/28 bg-[#0f1929] p-7 shadow-[0_24px_64px_rgba(0,0,0,0.65)]">
            <h2 className="font-moul text-xl text-[#f7e8c8]">ផ្អាក</h2>
            <p className="mt-1 text-sm text-[#aeb8c9]">Game paused</p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setGameState('PLAYING')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#f2be63] px-4 py-2.5 text-sm font-semibold text-[#101826] hover:bg-[#ffd480] transition-colors cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Resume</span>
              </button>
              <button
                type="button"
                onClick={() => startGame()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/14 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-[#f7f2e8] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Restart</span>
              </button>
              {mode === 'practice' && (
                <button
                  type="button"
                  onClick={() => finishGame('manual', [])}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/14 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-[#f7f2e8] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <span>End Session</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setGameState('TITLE_MENU')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-[#aeb8c9] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                <Home className="h-4 w-4" />
                <span>Main Menu</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== GAME OVER / DAWN RESULTS SCREEN ==================== */}
      {gameState === 'GAME_OVER' && summary && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          {/* Illustrated Angkor golden dawn background */}
          <img
            src={DAWN_BACKDROP}
            alt="Angkor temple at dawn"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0b1320]/62" />

          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#f2be63]/32 bg-[#0d1624]/92 p-7 shadow-[0_28px_80px_rgba(0,0,0,0.7)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-moul text-2xl text-[#f7e8c8]">
                  {summary.endReason === 'complete' ? 'អបអរសាទរ' : 'ចប់ល្បែង'}
                </h2>
                <div className="mt-1 flex items-center gap-2 text-sm text-[#c7d1e0]">
                  <span>
                    {summary.mode === 'lantern'
                      ? 'Lantern Fall'
                      : summary.mode === 'sprint'
                      ? 'Temple Sprint'
                      : 'Key Practice'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{summary.difficulty}</span>
                  {summary.isNewBest && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#f2be63]">New Best</span>
                    </>
                  )}
                </div>
                {playerProfile && (
                  <div className="mt-1 text-xs font-khmer text-[#aeb8c9]">
                    អ្នកលេង ៖ <span className="text-[#f7e8c8]">{playerProfile.name}</span> · {playerProfile.gender} · {playerProfile.location}
                  </div>
                )}
              </div>
              <div className="text-right">
                <div className="text-[11px] text-[#9aa8be]">Score</div>
                <div className="font-telemetry text-3xl font-semibold text-[#f2be63]">
                  {summary.score.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Clean unboxed metrics row */}
            <div className="mt-6 grid grid-cols-4 gap-3 border-y border-white/10 py-4 text-center">
              <div>
                <div className="text-[11px] text-[#9aa8be]">WPM</div>
                <div className="mt-0.5 font-telemetry text-xl font-semibold text-[#fff7e6]">
                  {summary.wpm}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9aa8be]">Accuracy</div>
                <div className="mt-0.5 font-telemetry text-xl font-semibold text-[#4cc99c]">
                  {summary.accuracy}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9aa8be]">Words</div>
                <div className="mt-0.5 font-telemetry text-xl font-semibold text-[#fff7e6]">
                  {summary.wordsCompleted}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9aa8be]">Max Streak</div>
                <div className="mt-0.5 font-telemetry text-xl font-semibold text-[#f2be63]">
                  {summary.maxCombo}
                </div>
              </div>
            </div>

            {/* Missed words review if any */}
            {summary.missedWords.length > 0 && (
              <div className="mt-4">
                <div className="text-xs text-[#9aa8be] mb-2">Words to practice</div>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                  {summary.missedWords.slice(0, 6).map((w, i) => (
                    <span key={`${w.id}-${i}`} className="text-[#ebe6dc]">
                      <span className="font-khmer font-semibold text-[#f7e8c8]">{w.km}</span>{' '}
                      <span className="text-xs text-[#9aa8be]">({w.en})</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => startGame()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#f2be63] px-5 py-3 text-sm font-semibold text-[#101826] hover:bg-[#ffd480] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={() => setGameState('TITLE_MENU')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/14 bg-white/[0.04] px-5 py-3 text-sm font-medium text-[#e5ebf5] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Home className="h-4 w-4" />
                <span>Menu</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
