export type GameView = 'PRESENTATION' | 'LANDING' | 'PLAYING' | 'VICTORY';

export type AuthMode = 'NONE' | 'GUEST' | 'USER';

export interface AuthState {
  mode: AuthMode;
  displayName: string;
  email?: string;
}

export interface GrantAllocation {
  app: number;
  marketing: number;
  partners: number;
}

export interface LevelConfig {
  id: number;
  shortTitle: string;
  label: string;
  durationSec: number;
  text: string;
  bg: string;
  bgAlt: string;
  bgFallback: string;
}

export interface LevelResult {
  levelId: number;
  shortTitle: string;
  completed: boolean;
  pointsEarned: number;
  secondsLeft: number;
  timedOut: boolean;
  detail: string;
}

export interface SavedProgress {
  bestScore: number;
  runsCompleted: number;
  lastScore: number | null;
  soundEnabled: boolean;
}
