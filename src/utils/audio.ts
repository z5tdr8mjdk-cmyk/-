let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.08,
  delay = 0,
  freqEnd?: number
): void {
  try {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Audio feedback is non-critical
  }
}

export function playBestChoiceSound(): void {
  playTone(523.25, 0.14, 'triangle', 0.08, 0);
  playTone(659.25, 0.16, 'triangle', 0.08, 0.06);
  playTone(783.99, 0.22, 'sine', 0.08, 0.12);
}

export function playAltChoiceSound(): void {
  playTone(260, 0.16, 'sawtooth', 0.045, 0, 180);
  playTone(190, 0.2, 'triangle', 0.055, 0.08, 130);
}

export function playNextLevelSound(): void {
  playTone(440, 0.09, 'sine', 0.05, 0, 520);
}

export function playJumpSound(): void {
  playTone(220, 0.14, 'triangle', 0.06, 0, 480);
}

export function playComboSound(combo: number): void {
  const base = 440 * Math.pow(1.08, Math.min(8, combo));
  playTone(base, 0.12, 'sine', 0.06, 0, base * 1.18);
}

export function playFireworkSound(): void {
  playTone(320, 0.18, 'triangle', 0.05, 0, 920);
  playTone(680, 0.28, 'sine', 0.055, 0.16, 280);
}

export function playTimerTickSound(): void {
  playTone(880, 0.06, 'sine', 0.035, 0);
}

export function playTimeoutSound(): void {
  playTone(220, 0.25, 'triangle', 0.06, 0);
  playTone(196, 0.3, 'triangle', 0.05, 0.14);
}

export function playVictorySound(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    playTone(n, 0.34, 'triangle', 0.075, i * 0.09);
  });
}
