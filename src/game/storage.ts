import { BestScores, PlayerProfile } from './types';

const STORAGE_KEY = 'aksar_lantern_best_v1';
const ACTIVE_PLAYER_KEY = 'aksar_lantern_active_player_v1';
const PLAYER_REGISTRY_KEY = 'aksar_lantern_players_v1';

const DEFAULT_BEST: BestScores = {
  lanternHighScore: 0,
  sprintBestWpm: 0,
  sprintBestScore: 0,
  totalWordsMastered: 0,
};

export function loadBestScores(): BestScores {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_BEST };
    const parsed = JSON.parse(raw) as Partial<BestScores>;
    return {
      lanternHighScore: typeof parsed.lanternHighScore === 'number' ? parsed.lanternHighScore : 0,
      sprintBestWpm: typeof parsed.sprintBestWpm === 'number' ? parsed.sprintBestWpm : 0,
      sprintBestScore: typeof parsed.sprintBestScore === 'number' ? parsed.sprintBestScore : 0,
      totalWordsMastered: typeof parsed.totalWordsMastered === 'number' ? parsed.totalWordsMastered : 0,
    };
  } catch {
    return { ...DEFAULT_BEST };
  }
}

export function saveBestScores(next: BestScores): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActivePlayer(): PlayerProfile | null {
  try {
    const raw = window.localStorage.getItem(ACTIVE_PLAYER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    if (!parsed.name || !parsed.gender || !parsed.location) return null;
    return parsed as PlayerProfile;
  } catch {
    return null;
  }
}

export function saveActivePlayer(profile: PlayerProfile): void {
  try {
    window.localStorage.setItem(ACTIVE_PLAYER_KEY, JSON.stringify(profile));
    const list = loadPlayerRegistry();
    const updated = [profile, ...list.filter((p) => p.id !== profile.id)].slice(0, 100);
    window.localStorage.setItem(PLAYER_REGISTRY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}

export function loadPlayerRegistry(): PlayerProfile[] {
  try {
    const raw = window.localStorage.getItem(PLAYER_REGISTRY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PlayerProfile[]) : [];
  } catch {
    return [];
  }
}
