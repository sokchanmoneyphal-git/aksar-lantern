import { BestScores, PlayerProfile } from './types';

const STORAGE_KEY = 'aksar_lantern_best_v1';
const ACTIVE_PLAYER_KEY = 'aksar_lantern_active_player_v1';
const PLAYER_REGISTRY_KEY = 'aksar_lantern_players_v1';
const OWNER_PIN_KEY = 'aksar_lantern_owner_pin_v1';
const DEFAULT_OWNER_PIN = '2026';

const DEFAULT_BEST: BestScores = {
  lanternHighScore: 0,
  sprintBestWpm: 0,
  sprintBestScore: 0,
  totalWordsMastered: 0,
};

export function normalizePlayerName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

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

// Collapse duplicate player records that share the same normalized name
export function deduplicatePlayers(list: PlayerProfile[]): PlayerProfile[] {
  const byName = new Map<string, PlayerProfile>();
  for (const item of list) {
    if (!item?.name) continue;
    const key = normalizePlayerName(item.name);
    const existing = byName.get(key);
    if (!existing) {
      byName.set(key, {
        ...item,
        name: item.name.trim().replace(/\s+/g, ' '),
        playCount: item.playCount && item.playCount > 0 ? item.playCount : 1,
        lastSeenAt: item.lastSeenAt ?? item.registeredAt,
      });
    } else {
      const mergedCount = (existing.playCount ?? 1) + (item.playCount ?? 1);
      const existingTime = new Date(existing.lastSeenAt ?? existing.registeredAt).getTime() || 0;
      const itemTime = new Date(item.lastSeenAt ?? item.registeredAt).getTime() || 0;
      const newer = itemTime >= existingTime ? item : existing;
      const older = itemTime >= existingTime ? existing : item;
      byName.set(key, {
        ...newer,
        id: older.id,
        name: newer.name.trim().replace(/\s+/g, ' '),
        registeredAt: older.registeredAt,
        lastSeenAt: newer.lastSeenAt ?? newer.registeredAt,
        playCount: mergedCount,
      });
    }
  }
  return Array.from(byName.values()).sort(
    (a, b) =>
      (new Date(b.lastSeenAt ?? b.registeredAt).getTime() || 0) -
      (new Date(a.lastSeenAt ?? a.registeredAt).getTime() || 0)
  );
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

export function loadPlayerRegistry(): PlayerProfile[] {
  try {
    const raw = window.localStorage.getItem(PLAYER_REGISTRY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const deduped = deduplicatePlayers(parsed as PlayerProfile[]);
    if (deduped.length !== parsed.length) {
      window.localStorage.setItem(PLAYER_REGISTRY_KEY, JSON.stringify(deduped));
    }
    return deduped;
  } catch {
    return [];
  }
}

export function saveActivePlayer(profile: PlayerProfile): PlayerProfile {
  const nowIso = new Date().toISOString();
  const cleanName = profile.name.trim().replace(/\s+/g, ' ');
  const normKey = normalizePlayerName(cleanName);

  try {
    const list = loadPlayerRegistry();
    const existing = list.find((p) => normalizePlayerName(p.name) === normKey);

    const savedProfile: PlayerProfile = existing
      ? {
          ...existing,
          name: cleanName,
          gender: profile.gender,
          location: profile.location,
          lastSeenAt: nowIso,
          playCount: (existing.playCount ?? 1) + 1,
        }
      : {
          ...profile,
          name: cleanName,
          registeredAt: nowIso,
          lastSeenAt: nowIso,
          playCount: 1,
        };

    const nextList = [
      savedProfile,
      ...list.filter((p) => normalizePlayerName(p.name) !== normKey),
    ].slice(0, 200);

    window.localStorage.setItem(ACTIVE_PLAYER_KEY, JSON.stringify(savedProfile));
    window.localStorage.setItem(PLAYER_REGISTRY_KEY, JSON.stringify(nextList));
    return savedProfile;
  } catch {
    return { ...profile, name: cleanName, lastSeenAt: nowIso, playCount: 1 };
  }
}

export function updatePlayerInRegistry(
  targetId: string,
  updates: Pick<PlayerProfile, 'name' | 'gender' | 'location'>
): PlayerProfile[] {
  const list = loadPlayerRegistry();
  const nextRaw = list.map((p) =>
    p.id === targetId
      ? {
          ...p,
          name: updates.name.trim().replace(/\s+/g, ' '),
          gender: updates.gender,
          location: updates.location.trim(),
          lastSeenAt: new Date().toISOString(),
        }
      : p
  );
  const deduped = deduplicatePlayers(nextRaw);
  try {
    window.localStorage.setItem(PLAYER_REGISTRY_KEY, JSON.stringify(deduped));
    const active = loadActivePlayer();
    if (active && active.id === targetId) {
      const updatedActive = deduped.find((p) => p.id === targetId);
      if (updatedActive) {
        window.localStorage.setItem(ACTIVE_PLAYER_KEY, JSON.stringify(updatedActive));
      }
    }
  } catch {
    // ignore
  }
  return deduped;
}

export function deletePlayerFromRegistry(targetId: string): PlayerProfile[] {
  const list = loadPlayerRegistry();
  const next = list.filter((p) => p.id !== targetId);
  try {
    window.localStorage.setItem(PLAYER_REGISTRY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function verifyOwnerPin(inputPin: string): boolean {
  try {
    const stored = window.localStorage.getItem(OWNER_PIN_KEY) ?? DEFAULT_OWNER_PIN;
    return inputPin.trim() === stored;
  } catch {
    return inputPin.trim() === DEFAULT_OWNER_PIN;
  }
}

export function updateOwnerPin(newPin: string): void {
  const trimmed = newPin.trim();
  if (trimmed.length < 4) return;
  try {
    window.localStorage.setItem(OWNER_PIN_KEY, trimmed);
  } catch {
    // ignore
  }
}
