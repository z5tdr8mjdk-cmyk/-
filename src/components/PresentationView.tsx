import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Clock, CheckCircle2 } from 'lucide-react';
import { PITCH_SLIDES } from '../data/levels';

interface PresentationViewProps {
  onOpenSite: () => void;
  onStartGame: () => void;
}

export function PresentationView({ onOpenSite, onStartGame }: PresentationViewProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const slide = PITCH_SLIDES[slideIdx];
  const isLast = slideIdx === PITCH_SLIDES.length - 1;

  // 40-second presentation pace timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSec((prev) => (prev < 40 ? prev + 1 : 40));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight' || e.code === 'Space') {
        e.preventDefault();
        if (slideIdx < PITCH_SLIDES.length - 1) setSlideIdx((i) => i + 1);
        else onOpenSite();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setSlideIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slideIdx, onOpenSite]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Top 3-zone Bar */}
      <header className="w-full border-b border-outline-variant bg-surface-container-low">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4 lg:px-12">
          <span className="font-headline text-xl font-bold tracking-tight text-primary whitespace-nowrap shrink-0">
            ჰაიკიდე
          </span>

          <div className="flex items-center gap-4 text-sm font-semibold text-on-surface-variant">
            <span className="hidden sm:inline font-mono tabular-nums text-primary">
              სლაიდი {slideIdx + 1}/4
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Clock className="h-4 w-4 text-secondary" aria-hidden="true" />
              {elapsedSec}წმ / 40წმ
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSite}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-secondary px-4 py-2 text-sm font-semibold text-on-secondary transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
          >
            <span>საიტის გახსნა</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main Slide Frame */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 py-8 lg:px-12">
        <section
          key={slide.id}
          className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low lg:grid-cols-12 animate-stage-enter"
        >
          {/* Copy Side */}
          <div className="flex flex-col justify-center gap-6 p-8 sm:p-10 lg:col-span-6 lg:p-12">
            <p className="font-mono text-xs font-semibold text-primary tabular-nums">{slide.tag}</p>

            <h1 className="font-headline text-3xl font-bold leading-tight tracking-tight text-on-surface text-balance sm:text-4xl">
              {slide.title}
            </h1>

            <p className="max-w-lg text-lg leading-relaxed text-on-surface-variant">
              {slide.body}
            </p>

            {/* Slide 4: Concrete Before -> After Improvements */}
            {'improvements' in slide && slide.improvements && (
              <div className="flex flex-col gap-2.5 pt-1">
                {slide.improvements.map((imp, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap items-center gap-2 rounded-lg border border-outline-variant bg-surface px-4 py-2.5 text-sm"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="text-on-surface-variant line-through">{imp.before}</span>
                    <span aria-hidden="true" className="text-secondary font-bold">
                      →
                    </span>
                    <span className="font-semibold text-primary">{imp.after}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Slide 4 prominent CTA buttons */}
            {isLast && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onOpenSite}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-secondary px-7 py-3 text-base font-semibold text-on-secondary transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                >
                  <span>საიტის გახსნა</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onStartGame}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-md border border-outline-variant bg-surface px-5 py-3 text-sm font-semibold text-on-surface transition-colors hover:border-primary hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>პირდაპირ თამაში</span>
                </button>
              </div>
            )}
          </div>

          {/* Visual Side */}
          <div className="relative min-h-[260px] bg-surface-container lg:col-span-6 lg:min-h-[420px]">
            <img
              src={slide.image}
              alt={slide.imageAlt}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </section>

        {/* Bottom Controls */}
        <div className="mt-6 flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={slideIdx === 0}
            onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-outline-variant bg-surface-container-low px-4 py-2 text-sm font-semibold text-on-surface transition-colors hover:bg-surface-container disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>წინა</span>
          </button>

          {/* Clickable progress indicators */}
          <div className="flex items-center gap-2">
            {PITCH_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`სლაიდი ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all duration-200 ${
                  idx === slideIdx ? 'w-8 bg-secondary' : 'w-2.5 bg-outline-variant hover:bg-primary'
                }`}
              />
            ))}
          </div>

          {!isLast ? (
            <button
              type="button"
              onClick={() => setSlideIdx((i) => Math.min(PITCH_SLIDES.length - 1, i + 1))}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-primary px-5 py-2 text-sm font-semibold text-on-primary transition-opacity hover:opacity-95"
            >
              <span>შემდეგი</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenSite}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-secondary px-5 py-2 text-sm font-semibold text-on-secondary transition-opacity hover:opacity-90"
            >
              <span>საიტის გახსნა</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
