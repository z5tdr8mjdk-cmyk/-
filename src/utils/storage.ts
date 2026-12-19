import { SavedProgress } from '../types/game';

const STORAGE_KEY = 'haikide_pitch_game_v2';

const DEFAULT_PROGRESS: SavedProgress = {
  bestScore: 0,
  runsCompleted: 0,
  lastScore: null,
  soundEnabled: true,
};

export function loadProgress(): SavedProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      runsCompleted: typeof parsed.runsCompleted === 'number' ? parsed.runsCompleted : 0,
      lastScore: typeof parsed.lastScore === 'number' ? parsed.lastScore : null,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: SavedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
