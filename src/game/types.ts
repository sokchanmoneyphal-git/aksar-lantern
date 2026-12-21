export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type GameMode = 'lantern' | 'sprint' | 'practice';

export type DifficultyTier = 'beginner' | 'intermediate' | 'master';

export type PracticeLessonId =
  | 'home_row'
  | 'top_row'
  | 'bottom_row'
  | 'vowels'
  | 'subscripts'
  | 'words';

export interface KhmerWordEntry {
  id: string;
  km: string;
  rom: string;
  en: string;
  tier: DifficultyTier;
  category: string;
}

export interface PracticeLesson {
  id: PracticeLessonId;
  titleEn: string;
  titleKm: string;
  hint: string;
  items: KhmerWordEntry[];
}

export interface HudSnapshot {
  score: number;
  lives: number;
  maxLives: number;
  wave: number;
  combo: number;
  maxCombo: number;
  wordsCompleted: number;
  correctChars: number;
  totalKeystrokes: number;
  accuracy: number;
  wpm: number;
  cpm: number;
  timeRemaining: number; // seconds for sprint
  elapsedSeconds: number;
  lockedTarget: {
    km: string;
    typedIndex: number;
    nextChar: string;
    rom: string;
    en: string;
  } | null;
}

export interface BestScores {
  lanternHighScore: number;
  sprintBestWpm: number;
  sprintBestScore: number;
  totalWordsMastered: number;
}

export interface GameSummary {
  mode: GameMode;
  difficulty: DifficultyTier;
  lessonId: PracticeLessonId;
  score: number;
  wpm: number;
  cpm: number;
  accuracy: number;
  wordsCompleted: number;
  maxCombo: number;
  waveReached: number;
  isNewBest: boolean;
  elapsedSeconds: number;
  endReason: 'complete' | 'lives' | 'manual';
  missedWords: KhmerWordEntry[];
}

export type PlayerGender = 'ប្រុស' | 'ស្រី' | 'ផ្សេងៗ';

export interface PlayerProfile {
  id: string;
  name: string;
  gender: PlayerGender;
  location: string;
  registeredAt: string;
  lastSeenAt?: string;
  playCount?: number;
}

