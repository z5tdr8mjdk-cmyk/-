import { useState } from 'react';
import {
  ArrowRight,
  Compass,
  MapPin,
  Tent,
  Award,
  AlertTriangle,
  Play,
  User,
  Zap,
  Mountain,
} from 'lucide-react';
import {
  ASSETS,
  GRANT_TIMEFRAME,
  LEVELS,
  PRODUCT_PILLARS,
  SPONSORS,
  TOTAL_GAME_SECONDS,
} from '../data/levels';
import { AuthState, SavedProgress } from '../types/game';

interface LandingPageProps {
  auth: AuthState;
  progress: SavedProgress;
  onOpenPresentation: () => void;
  onStartGame: (startLevelIndex?: number) => void;
  onEnterGuestMode: () => void;
  onOpenLogin: () => void;
}

export function LandingPage({
  auth,
  progress,
  onOpenPresentation,
  onStartGame,
  onEnterGuestMode,
  onOpenLogin,
}: LandingPageProps) {
  const [heroError, setHeroError] = useState(false);
  const [founderError, setFounderError] = useState(false);

  const minutes = Math.floor(TOTAL_GAME_SECONDS / 60);
  const seconds = TOTAL_GAME_SECONDS % 60;
  const totalTimeLabel = `${minutes}წთ ${String(seconds).padStart(2, '0')}წმ`;

  const renderPillarIcon = (id: string) => {
    switch (id) {
      case 'maps':
        return <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />;
      case 'gear':
        return <Tent className="h-5 w-5 text-primary" aria-hidden="true" />;
      default:
        return <Award className="h-5 w-5 text-primary" aria-hidden="true" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Clean 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 w-full border-b border-outline-variant bg-surface-container-low/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4 lg:px-12">
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 font-headline text-xl font-bold tracking-tight text-primary"
          >
            ჰაიკიდე
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-on-surface-variant">
            <button
              type="button"
              onClick={onOpenPresentation}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-primary"
            >
              პრეზენტაცია
            </button>
            <a
              href="#problem"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-primary"
            >
              პრობლემა
            </a>
            <a
              href="#product"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-primary"
            >
              პროდუქტი
            </a>
            <a
              href="#levels"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-primary"
            >
              ტურები
            </a>
          </nav>

          <button
            type="button"
            onClick={onOpenLogin}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-outline-variant bg-surface-container-low px-4 py-2 text-sm font-semibold text-on-surface transition-colors hover:border-primary hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <User className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>{auth.mode === 'NONE' ? 'შესვლა' : auth.displayName}</span>
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="mx-auto max-w-7xl px-6 py-12 lg:px-12 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Left Copy & CTAs */}
            <div className="flex flex-col justify-center gap-6 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-on-surface-variant">
                <span className="text-primary">გრანტი: 15 000 GEL</span>
                <span aria-hidden="true">·</span>
                <span>საქართველო</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{totalTimeLabel}</span>
              </div>

              <h1 className="font-headline text-4xl font-bold leading-[1.15] tracking-tight text-on-surface text-balance sm:text-5xl">
                იარე უშიშრად — ყველა ბილიკი ერთ აპში
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-on-surface-variant sm:text-lg">
                ჰაიკიდე აერთიანებს საქართველოს ოფლაინ რუკებს, აღჭურვილობის ქირაობას და
                რეიტინგიან გიდებს. გაიარეთ 7-ტურიანი თამაში 3 წუთზე ნაკლებ დროში.
              </p>

              {/* Auth Status Hint when signed in */}
              {auth.mode !== 'NONE' && (
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>
                    აქტიურია: {auth.displayName}
                    {auth.mode === 'GUEST' ? ' (სტუმრის რეჟიმი)' : ''}
                  </span>
                </div>
              )}

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onStartGame(0)}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-secondary px-7 py-3 text-base font-semibold text-on-secondary transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-[0.99]"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>თამაშის დაწყება</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onEnterGuestMode}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary px-6 py-3 text-base font-semibold text-on-primary transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.99]"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>{auth.mode === 'GUEST' ? 'სტუმარი მზადაა' : 'სტუმრის რეჟიმი'}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenPresentation}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-outline-variant bg-surface-container-low px-5 py-3 text-sm font-semibold text-on-surface transition-colors hover:border-primary hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>პრეზენტაციაზე დაბრუნება</span>
                </button>
              </div>

              {/* Clean unboxed metrics line */}
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-outline-variant pt-5 text-sm">
                <div>
                  <span className="font-mono text-lg font-semibold text-primary tabular-nums">
                    3/3
                  </span>
                  <span className="ml-2 text-on-surface-variant">ინტერვიუმ დაადასტურა</span>
                </div>
                <div>
                  <span className="font-mono text-lg font-semibold text-primary tabular-nums">
                    1 000
                  </span>
                  <span className="ml-2 text-on-surface-variant">მოლაშქრე {GRANT_TIMEFRAME}</span>
                </div>
                {progress.bestScore > 0 && (
                  <div>
                    <span className="font-mono text-lg font-semibold text-secondary tabular-nums">
                      {progress.bestScore}
                    </span>
                    <span className="ml-2 text-on-surface-variant">საუკეთესო ქულა</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Visual Showcase */}
            <div className="relative min-h-[280px] overflow-hidden rounded-xl border border-outline-variant bg-surface-container-low lg:col-span-6">
              {!heroError ? (
                <img
                  src={ASSETS.hero}
                  alt="კავკასიონის მთების პანორამული ილუსტრაცია"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br from-primary/20 via-secondary/20 to-surface-container p-8 text-center">
                  <Mountain className="h-12 w-12 text-primary" aria-hidden="true" />
                  <p className="mt-3 font-headline text-lg font-bold text-on-surface">
                    საქართველოს კავკასიონი
                  </p>
                </div>
              )}

              {/* Subtle bottom gradient + Grant badge overlay */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-on-surface/80 via-on-surface/35 to-transparent p-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-surface/90">მოთხოვნილი გრანტი</p>
                    <p className="font-headline text-2xl font-bold text-surface tabular-nums">
                      15 000 GEL
                    </p>
                  </div>
                  <p className="text-right text-xs font-medium text-surface/90">
                    7 ტური · <span className="font-mono tabular-nums">{totalTimeLabel}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem & Research Section */}
        <section id="problem" className="border-t border-outline-variant bg-surface-container-low">
          <div className="mx-auto max-w-7xl px-6 py-14 lg:px-12">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="flex items-center gap-2 text-sm font-semibold text-warning">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  <span>პრობლემა</span>
                </div>
                <h2 className="mt-2 font-headline text-3xl font-bold tracking-tight text-on-surface text-balance">
                  არაზუსტი რუკების გამო მოლაშქრეები მთაში გზას კარგავენ
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-on-surface-variant">
                  3-დან 3 რეალურ ინტერვიუში მოლაშქრეებმა აღნიშნეს, რომ ინტერნეტის გათიშვისას
                  მარშრუტები გაუგებარია და არსებული რუკები არაზუსტია.
                </p>
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-outline-variant bg-surface p-4 lg:col-span-4">
                <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-outline-variant bg-surface-container-low">
                  {!founderError ? (
                    <img
                      src={ASSETS.founder}
                      alt="ჰაიკიდეს მოლაშქრე პერსონაჟი"
                      referrerPolicy="no-referrer"
                      onError={() => setFounderError(true)}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Compass className="h-8 w-8 text-primary" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-primary tabular-nums">3 / 3</p>
                  <p className="text-sm font-semibold text-on-surface">დადასტურებული კვლევა</p>
                  <p className="mt-0.5 text-xs text-on-surface-variant">
                    მარშრუტის არევა მთავარი პრობლემაა ქართულ ბილიკებზე.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Product Pillars */}
        <section id="product" className="mx-auto max-w-7xl px-6 py-14 lg:px-12">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-primary">გადაწყვეტა</p>
            <h2 className="mt-1 font-headline text-3xl font-bold tracking-tight text-on-surface">
              სამი მთავარი სვეტი ერთ აპში
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PRODUCT_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary-container">
                  {renderPillarIcon(pillar.id)}
                </div>
                <div className="pt-1">
                  <p className="text-xs font-semibold text-on-surface-variant">{pillar.subtitle}</p>
                  <h3 className="mt-0.5 font-headline text-xl font-bold text-on-surface">
                    {pillar.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 7-Level Interactive Trail Preview */}
        <section id="levels" className="border-t border-outline-variant bg-surface-container-low">
          <div className="mx-auto max-w-7xl px-6 py-14 lg:px-12">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-semibold text-primary">ინტერაქციული თამაში</p>
                <h2 className="mt-1 font-headline text-3xl font-bold tracking-tight text-on-surface">
                  7 ტური —{' '}
                  <span className="font-mono tabular-nums">{totalTimeLabel}</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onStartGame(0)}
                className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-secondary px-5 py-2.5 text-sm font-semibold text-on-secondary transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
              >
                <span>7-ვე ტურის დაწყება</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
              {LEVELS.map((level, index) => (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => onStartGame(index)}
                  className="group flex flex-col justify-between gap-4 rounded-lg border border-outline-variant bg-surface p-4 text-left transition-colors hover:border-primary hover:bg-primary-container/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                      0{level.id}
                    </span>
                    <span className="font-mono text-xs font-semibold text-on-surface-variant tabular-nums">
                      {level.durationSec}წმ
                    </span>
                  </div>
                  <div>
                    <p className="font-headline text-sm font-bold text-on-surface group-hover:text-primary">
                      {level.shortTitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer with Neutral Sponsor Slots */}
      <footer id="sponsors" className="border-t border-outline-variant bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="font-headline text-lg font-bold text-primary">ჰაიკიდე</p>
              <p className="mt-1 text-sm text-on-surface-variant">
                იარე უშიშრად — ყველა ბილიკი ერთ აპში · გრანტი: 15 000 GEL ({GRANT_TIMEFRAME} 1 000 მომხმარებელი)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="mr-1 text-xs font-semibold text-on-surface-variant">
                სპონსორის სლოტები:
              </span>
              {SPONSORS.map((sponsor) => (
                <div
                  key={sponsor.id}
                  className="flex items-center gap-2 rounded-md border border-dashed border-outline-variant bg-surface-container-low px-3.5 py-2"
                >
                  <Zap className="h-4 w-4 text-secondary" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold leading-none text-on-surface">{sponsor.name}</p>
                    <p className="mt-0.5 text-[11px] leading-none text-on-surface-variant">
                      {sponsor.tagline}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
