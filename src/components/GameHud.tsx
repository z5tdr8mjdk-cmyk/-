import { ArrowLeft, Trophy, Pause, Play, Volume2, VolumeX, Compass, Presentation } from 'lucide-react';
import { LevelConfig } from '../types/game';

interface GameHudProps {
  level: LevelConfig;
  score: number;
  lastPointsDelta: { amount: number; id: number } | null;
  timeLeft: number;
  isPaused: boolean;
  soundEnabled: boolean;
  scorePulse: boolean;
  onBackToLanding: () => void;
  onOpenPresentation: () => void;
  onTogglePause: () => void;
  onToggleSound: () => void;
}

export function GameHud({
  level,
  score,
  lastPointsDelta,
  timeLeft,
  isPaused,
  soundEnabled,
  scorePulse,
  onBackToLanding,
  onOpenPresentation,
  onTogglePause,
  onToggleSound,
}: GameHudProps) {
  const pct = Math.max(0, Math.min(100, (timeLeft / level.durationSec) * 100));
  const isUrgent = timeLeft <= 5 && timeLeft > 0;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-outline-variant bg-surface-container-low">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-12">
        {/* Left: Back + Presentation + Current Level */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToLanding}
            aria-label="დაბრუნება მთავარ გვერდზე"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface-container-low text-on-surface transition-colors hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenPresentation}
            aria-label="პრეზენტაციაზე დაბრუნება"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-outline-variant bg-surface-container-low px-2.5 text-xs font-semibold text-on-surface transition-colors hover:border-primary hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-3"
          >
            <Presentation className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="hidden md:inline">პრეზენტაცია</span>
          </button>

          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
            <span className="whitespace-nowrap font-headline text-sm font-bold text-on-surface tabular-nums sm:text-base">
              {level.id}/7 — {level.shortTitle}
            </span>
          </div>
        </div>

        {/* Center: Visual Countdown Timer */}
        <div className="order-3 flex w-full max-w-md flex-1 flex-col gap-1 sm:order-2 sm:w-auto sm:min-w-[200px]">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-on-surface-variant">
              {isPaused ? 'დაპაუზებულია' : 'ტაიმერი'}
            </span>
            <span
              className={`font-mono text-sm font-semibold tabular-nums ${
                timeLeft === 0
                  ? 'text-error'
                  : isUrgent
                    ? 'text-warning'
                    : 'text-primary'
              }`}
            >
              {timeLeft}წმ
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full border border-outline-variant bg-surface-container">
            <div
              className={`h-full rounded-full transition-all duration-300 ease-linear ${
                timeLeft === 0 ? 'bg-error' : isUrgent ? 'bg-warning' : 'bg-secondary'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Right: Utility icons + Score Tracker */}
        <div className="order-2 flex items-center gap-2 sm:order-3">
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={isPaused ? 'გაგრძელება' : 'პაუზა'}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface-container-low text-on-surface transition-colors hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {isPaused ? (
              <Play className="h-4 w-4 text-primary" aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'ხმის გამორთვა' : 'ხმის ჩართვა'}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface-container-low text-on-surface transition-colors hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-primary" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
            )}
          </button>

          <div className="relative">
            <div
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-container px-4 py-2 text-sm font-semibold text-on-primary-container tabular-nums ${
                scorePulse ? 'animate-score-pop' : ''
              }`}
            >
              <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>ქულა: {score}</span>
            </div>

            {lastPointsDelta && lastPointsDelta.amount > 0 && (
              <span
                key={lastPointsDelta.id}
                className="pointer-events-none absolute -bottom-5 right-2 font-mono text-xs font-semibold text-primary tabular-nums"
              >
                +{lastPointsDelta.amount}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
