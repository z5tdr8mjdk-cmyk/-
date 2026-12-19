import {
  Trophy,
  RotateCcw,
  Home,
  CheckCircle2,
  Coins,
  Users,
  Compass,
  Presentation,
} from 'lucide-react';
import { AuthState, GrantAllocation, LevelResult, SavedProgress } from '../types/game';
import { ASSETS, GRANT_TARGET, GRANT_TIMEFRAME, GRANT_TOTAL_GEL } from '../data/levels';

interface VictoryScreenProps {
  auth: AuthState;
  totalScore: number;
  results: LevelResult[];
  allocation: GrantAllocation;
  progress: SavedProgress;
  onPlayAgain: () => void;
  onBackToLanding: () => void;
  onOpenPresentation: () => void;
}

export function VictoryScreen({
  auth,
  totalScore,
  results,
  allocation,
  progress,
  onPlayAgain,
  onBackToLanding,
  onOpenPresentation,
}: VictoryScreenProps) {
  const completedCount = results.filter((r) => r.completed).length;
  const totalSecondsRemaining = results.reduce((sum, r) => sum + r.secondsLeft, 0);
  const allocationTotal = allocation.app + allocation.marketing + allocation.partners;
  const isTargetGrant =
    allocation.app === GRANT_TARGET.app &&
    allocation.marketing === GRANT_TARGET.marketing &&
    allocation.partners === GRANT_TARGET.partners;

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="w-full border-b border-outline-variant bg-surface-container-low">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4 lg:px-12">
          <span className="font-headline text-xl font-bold text-primary">ჰაიკიდე</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenPresentation}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-outline-variant bg-surface-container-low px-4 py-2 text-sm font-semibold text-on-surface transition-colors hover:border-primary hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Presentation className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>პრეზენტაციაზე დაბრუნება</span>
            </button>
            <span className="hidden text-sm font-semibold text-on-surface-variant sm:inline">
              {auth.mode === 'NONE' ? 'სტუმარი ჟიური' : auth.displayName}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10 lg:px-12">
        {/* Hero Victory Banner */}
        <section className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-low">
          <div className="relative h-44 w-full overflow-hidden sm:h-52">
            <img
              src={ASSETS.hero}
              alt="კავკასიონის მწვერვალის პანორამა"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-on-surface/85 via-on-surface/40 to-transparent" />
            {/* Celebratory confetti burst */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {[
                { left: '8%', delay: '0s', color: 'bg-secondary' },
                { left: '18%', delay: '0.4s', color: 'bg-primary-container' },
                { left: '30%', delay: '0.8s', color: 'bg-surface' },
                { left: '42%', delay: '0.2s', color: 'bg-secondary' },
                { left: '54%', delay: '0.9s', color: 'bg-primary-container' },
                { left: '66%', delay: '0.5s', color: 'bg-surface' },
                { left: '78%', delay: '0.1s', color: 'bg-secondary' },
                { left: '89%', delay: '0.7s', color: 'bg-primary-container' },
              ].map((piece, idx) => (
                <span
                  key={idx}
                  className={`animate-confetti absolute top-0 h-2.5 w-1.5 rounded-sm ${piece.color}`}
                  style={{ left: piece.left, animationDelay: piece.delay }}
                />
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-primary-container">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                  <span>პრეზენტაცია დასრულდა · 7/7 ტური</span>
                </div>
                <h1 className="mt-1 font-headline text-3xl font-bold text-surface sm:text-4xl">
                  გამარჯვება მწვერვალზე!
                </h1>
              </div>

              <div className="rounded-lg bg-primary-container px-5 py-3 text-on-primary-container">
                <p className="text-xs font-semibold">ჯამური ქულა</p>
                <p className="font-mono text-3xl font-bold tabular-nums">{totalScore} ქ</p>
              </div>
            </div>
          </div>

          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 gap-4 border-t border-outline-variant p-6 sm:grid-cols-4">
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">საუკეთესო ქულა</p>
              <p className="mt-1 font-mono text-xl font-bold text-primary tabular-nums">
                {Math.max(progress.bestScore, totalScore)} ქ
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">შესრულებული ტურები</p>
              <p className="mt-1 font-mono text-xl font-bold text-on-surface tabular-nums">
                {completedCount} / 7
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">დაზოგილი დრო</p>
              <p className="mt-1 font-mono text-xl font-bold text-secondary tabular-nums">
                {totalSecondsRemaining}წმ
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">მიზანი ({GRANT_TIMEFRAME})</p>
              <p className="mt-1 font-mono text-xl font-bold text-primary tabular-nums">1 000</p>
            </div>
          </div>
        </section>

        {/* 15,000 GEL Grant Formula & Allocation */}
        <section className="mt-6 rounded-xl border border-outline-variant bg-surface-container-low p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-primary" aria-hidden="true" />
              <h2 className="font-headline text-xl font-bold text-on-surface">
                გრანტის ფორმულა და განაწილება
              </h2>
            </div>
            <span className="font-mono text-sm font-semibold text-primary tabular-nums">
              {allocationTotal.toLocaleString()} / {GRANT_TOTAL_GEL.toLocaleString()} GEL{' '}
              {isTargetGrant ? '· ზუსტი გეგმა' : ''}
            </span>
          </div>

          <p className="mt-3 rounded-lg bg-primary-container/60 px-4 py-3 text-sm font-semibold text-on-primary-container">
            ვითხოვთ 15 000 ლარს → დავხარჯავთ აპზე (7 000), მარკეტინგზე (5 000) და
            პარტნიორებზე (3 000) → {GRANT_TIMEFRAME} მივიღებთ 1 000 მომხმარებელს.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: 'აპის განვითარება', value: allocation.app, target: GRANT_TARGET.app },
              { label: 'მარკეტინგი', value: allocation.marketing, target: GRANT_TARGET.marketing },
              { label: 'პარტნიორები', value: allocation.partners, target: GRANT_TARGET.partners },
            ].map((item) => {
              const pct = Math.min(100, (item.value / GRANT_TOTAL_GEL) * 100);
              return (
                <div
                  key={item.label}
                  className="rounded-lg border border-outline-variant bg-surface p-4"
                >
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span className="text-on-surface">{item.label}</span>
                    <span className="font-mono text-primary tabular-nums">
                      {item.value.toLocaleString()} GEL
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-surface-container-high">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-on-surface-variant">
                    გეგმა: {item.target.toLocaleString()} GEL
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Per-Level Trail Recap */}
        <section className="mt-6 rounded-xl border border-outline-variant bg-surface-container-low p-6">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-secondary" aria-hidden="true" />
            <h2 className="font-headline text-xl font-bold text-on-surface">7 ტურის შეჯამება</h2>
          </div>

          <div className="mt-4 divide-y divide-outline-variant">
            {results.map((res) => (
              <div
                key={res.levelId}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                    0{res.levelId}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-on-surface">{res.shortTitle}</p>
                    <p className="text-xs text-on-surface-variant">{res.detail}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  {res.completed && (
                    <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                  )}
                  <span className="font-mono font-semibold text-primary tabular-nums">
                    +{res.pointsEarned} ქ
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Final Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-on-surface-variant">
            <Users className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>ჰაიკიდე — იარე უშიშრად — ყველა ბილიკი ერთ აპში</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenPresentation}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-md border border-primary/40 bg-primary-container px-5 py-2.5 text-sm font-semibold text-on-primary-container transition-colors hover:bg-primary hover:text-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Presentation className="h-4 w-4" aria-hidden="true" />
              <span>პრეზენტაციაზე დაბრუნება</span>
            </button>

            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-md border border-outline-variant bg-surface-container-low px-5 py-2.5 text-sm font-semibold text-on-surface transition-colors hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>მთავარი გვერდი</span>
            </button>

            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-secondary px-6 py-2.5 text-sm font-semibold text-on-secondary transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>თავიდან თამაში</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
