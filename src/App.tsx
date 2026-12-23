import { useCallback, useEffect, useRef, useState } from 'react';
import { LEVELS } from './data/levels';
import {
  AuthState,
  GameView,
  GrantAllocation,
  LevelResult,
  SavedProgress,
} from './types/game';
import { loadProgress, saveProgress } from './utils/storage';
import {
  playAltChoiceSound,
  playApplauseAndOvationSound,
  playBestChoiceSound,
  playComboSound,
  playFireworkSound,
  playJumpSound,
  playNextLevelSound,
  playTimeoutSound,
  playTimerTickSound,
  playVictorySound,
} from './utils/audio';
import { PresentationView } from './components/PresentationView';
import { LandingPage } from './components/LandingPage';
import { LoginModal } from './components/LoginModal';
import { GameHud } from './components/GameHud';
import { CanvasGameStage } from './components/CanvasGameStage';
import { VictoryScreen } from './components/VictoryScreen';

const INITIAL_ALLOCATION: GrantAllocation = {
  app: 5000,
  marketing: 4000,
  partners: 2000,
};

export default function App() {
  const [view, setView] = useState<GameView>('PRESENTATION');
  const [auth, setAuth] = useState<AuthState>({ mode: 'NONE', displayName: '' });
  const [loginOpen, setLoginOpen] = useState(false);

  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());

  // Core game loop state
  const [levelIndex, setLevelIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [levelPoints, setLevelPoints] = useState(0);
  const [levelCompleted, setLevelCompleted] = useState(false);
  const [levelDetail, setLevelDetail] = useState('');
  const [timeLeft, setTimeLeft] = useState(LEVELS[0].durationSec);
  const [isPaused, setIsPaused] = useState(false);
  const [scorePulse, setScorePulse] = useState(false);
  const [lastPointsDelta, setLastPointsDelta] = useState<{ amount: number; id: number } | null>(
    null
  );
  const deltaIdRef = useRef(0);

  const [grantAllocation, setGrantAllocation] = useState<GrantAllocation>(INITIAL_ALLOCATION);
  const [results, setResults] = useState<LevelResult[]>([]);

  const currentLevel = LEVELS[levelIndex];

  const handleAwardPoints = useCallback(
    (
      amount: number,
      soundType: 'best' | 'alt' | 'step' | 'jump' | 'combo' | 'firework' | 'ovation' = 'step',
      comboLevel = 1
    ) => {
      if (progress.soundEnabled) {
        if (soundType === 'best') playBestChoiceSound();
        else if (soundType === 'alt') playAltChoiceSound();
        else if (soundType === 'jump') playJumpSound();
        else if (soundType === 'combo') playComboSound(comboLevel);
        else if (soundType === 'firework') playFireworkSound();
        else if (soundType === 'ovation') playApplauseAndOvationSound(2.5);
        else playNextLevelSound();
      }
      if (amount <= 0) return;
      setScore((prev) => prev + amount);
      setLevelPoints((prev) => prev + amount);
      deltaIdRef.current += 1;
      setLastPointsDelta({ amount, id: deltaIdRef.current });
      setScorePulse(false);
      requestAnimationFrame(() => setScorePulse(true));
    },
    [progress.soundEnabled]
  );

  const handleUpdateLevelState = useCallback((completed: boolean, detail: string) => {
    setLevelCompleted(completed);
    setLevelDetail(detail);
  }, []);

  const resetForLevel = useCallback((idx: number) => {
    const lvl = LEVELS[idx];
    setTimeLeft(lvl.durationSec);
    setLevelPoints(0);
    setLevelCompleted(false);
    setLevelDetail('');
    setIsPaused(false);
    setLastPointsDelta(null);
    if (lvl.id === 7) {
      setGrantAllocation(INITIAL_ALLOCATION);
    }
  }, []);

  const startGame = useCallback(
    (startIdx = 0) => {
      if (auth.mode === 'NONE') {
        setAuth({ mode: 'GUEST', displayName: 'სტუმარი ჟიური' });
      }
      setScore(0);
      setResults([]);
      setGrantAllocation(INITIAL_ALLOCATION);
      setLevelIndex(startIdx);
      resetForLevel(startIdx);
      setView('PLAYING');
      if (progress.soundEnabled) playNextLevelSound();
    },
    [auth.mode, progress.soundEnabled, resetForLevel]
  );

  const handleEnterGuestMode = useCallback(() => {
    setAuth({ mode: 'GUEST', displayName: 'სტუმარი ჟიური' });
    if (progress.soundEnabled) playNextLevelSound();
  }, [progress.soundEnabled]);

  const handleToggleSound = useCallback(() => {
    setProgress((prev) => {
      const updated = { ...prev, soundEnabled: !prev.soundEnabled };
      saveProgress(updated);
      return updated;
    });
  }, []);

  // Countdown timer tick
  useEffect(() => {
    if (view !== 'PLAYING' || isPaused || timeLeft <= 0) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = Math.max(0, prev - 1);
        if (next <= 5 && next > 0 && progress.soundEnabled) {
          playTimerTickSound();
        }
        if (next === 0 && progress.soundEnabled) {
          playTimeoutSound();
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [view, isPaused, timeLeft, progress.soundEnabled]);

  // Clear floating points badge in HUD
  useEffect(() => {
    if (!lastPointsDelta) return;
    const t = window.setTimeout(() => setLastPointsDelta(null), 1000);
    return () => window.clearTimeout(t);
  }, [lastPointsDelta]);

  const handleJumpToLevel = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= LEVELS.length) return;
      setLevelIndex(idx);
      resetForLevel(idx);
      if (progress.soundEnabled) playNextLevelSound();
    },
    [progress.soundEnabled, resetForLevel]
  );

  const handleNextLevel = useCallback(() => {
    const levelRecord: LevelResult = {
      levelId: currentLevel.id,
      shortTitle: currentLevel.shortTitle,
      completed: levelCompleted,
      pointsEarned: levelPoints,
      secondsLeft: timeLeft,
      timedOut: timeLeft === 0,
      detail:
        levelDetail ||
        (levelCompleted ? 'ტური წარმატებით დასრულდა' : `${currentLevel.shortTitle} — გავლილია`),
    };

    const nextResults = [
      ...results.filter((r) => r.levelId !== currentLevel.id),
      levelRecord,
    ].sort((a, b) => a.levelId - b.levelId);
    setResults(nextResults);

    if (levelIndex < LEVELS.length - 1) {
      const nextIdx = levelIndex + 1;
      setLevelIndex(nextIdx);
      resetForLevel(nextIdx);
      if (progress.soundEnabled) playNextLevelSound();
    } else {
      setProgress((prev) => {
        const updated: SavedProgress = {
          ...prev,
          bestScore: Math.max(prev.bestScore, score),
          runsCompleted: prev.runsCompleted + 1,
          lastScore: score,
        };
        saveProgress(updated);
        return updated;
      });
      setView('VICTORY');
      if (progress.soundEnabled) playVictorySound();
    }
  }, [
    currentLevel.id,
    currentLevel.shortTitle,
    levelCompleted,
    levelPoints,
    timeLeft,
    levelDetail,
    results,
    levelIndex,
    resetForLevel,
    progress.soundEnabled,
    score,
  ]);

  // Keyboard shortcuts: P pauses/resumes timer, Enter advances to next level
  // (Space & Arrows/WASD are reserved for the 2D canvas game!)
  useEffect(() => {
    if (view !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'KeyP') {
        e.preventDefault();
        setIsPaused((prev) => !prev);
      } else if (e.code === 'Enter') {
        e.preventDefault();
        handleNextLevel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, handleNextLevel]);

  return (
    <>
      {view === 'PRESENTATION' && (
        <PresentationView
          onOpenSite={() => setView('LANDING')}
          onStartGame={() => startGame(0)}
        />
      )}

      {view === 'LANDING' && (
        <LandingPage
          auth={auth}
          progress={progress}
          onOpenPresentation={() => setView('PRESENTATION')}
          onStartGame={startGame}
          onEnterGuestMode={handleEnterGuestMode}
          onOpenLogin={() => setLoginOpen(true)}
        />
      )}

      {view === 'PLAYING' && (
        <div className="min-h-screen flex flex-col bg-surface text-on-surface">
          <GameHud
            level={currentLevel}
            score={score}
            lastPointsDelta={lastPointsDelta}
            timeLeft={timeLeft}
            isPaused={isPaused}
            soundEnabled={progress.soundEnabled}
            scorePulse={scorePulse}
            onBackToLanding={() => setView('LANDING')}
            onOpenPresentation={() => setView('PRESENTATION')}
            onTogglePause={() => setIsPaused((prev) => !prev)}
            onToggleSound={handleToggleSound}
          />
          <CanvasGameStage
            level={currentLevel}
            levelIndex={levelIndex}
            totalLevels={LEVELS.length}
            timeLeft={timeLeft}
            isPaused={isPaused}
            onAwardPoints={handleAwardPoints}
            onUpdateLevelState={handleUpdateLevelState}
            onAllocationChange={setGrantAllocation}
            onJumpToLevel={handleJumpToLevel}
            onNextLevel={handleNextLevel}
            grantAllocation={grantAllocation}
          />
        </div>
      )}

      {view === 'VICTORY' && (
        <VictoryScreen
          auth={auth}
          totalScore={score}
          results={results}
          allocation={grantAllocation}
          progress={progress}
          onPlayAgain={() => startGame(0)}
          onBackToLanding={() => setView('LANDING')}
          onOpenPresentation={() => setView('PRESENTATION')}
        />
      )}

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onAuth={(nextAuth) => setAuth(nextAuth)}
      />
    </>
  );
}
