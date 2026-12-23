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

let cachedNoiseBuffer: AudioBuffer | null = null;

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.14);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

/** Synthesizes warm, realistic applause (staggered stereo hand-claps) + cheering ovation swell. */
export function playApplauseAndOvationSound(durationSec = 2.6): void {
  try {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noise = getNoiseBuffer(ctx);

    // 1. Staggered individual hand-claps rising in energy then fading out
    const clapCount = Math.round(durationSec * 16);
    for (let i = 0; i < clapCount; i++) {
      const progress = i / clapCount;
      const offset = progress * durationSec + (Math.random() - 0.5) * 0.06;
      const t = Math.max(now, now + offset);
      // Bell-shaped envelope so crowd swells joyfully then tapers off
      const envelope = Math.sin(Math.min(1, progress) * Math.PI);
      const peakGain = (0.045 + Math.random() * 0.05) * (0.45 + 0.7 * envelope);

      const src = ctx.createBufferSource();
      src.buffer = noise;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950 + Math.random() * 1450, t);
      filter.Q.setValueAtTime(1.4 + Math.random() * 1.4, t);

      const gain = ctx.createGain();
      const clapDur = 0.045 + Math.random() * 0.05;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peakGain, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + clapDur);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(Math.random() * 1.4 - 0.7, t);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(panner);
        panner.connect(ctx.destination);
      } else {
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
      }

      src.start(t);
      src.stop(t + clapDur + 0.02);
    }

    // 2. Warm crowd cheer ("ვუუუ / ურაა!") filtered noise bed
    const cheerLen = Math.floor(ctx.sampleRate * durationSec);
    const cheerBuf = ctx.createBuffer(1, cheerLen, ctx.sampleRate);
    const cd = cheerBuf.getChannelData(0);
    for (let i = 0; i < cheerLen; i++) {
      cd[i] = Math.random() * 2 - 1;
    }
    const cheerSrc = ctx.createBufferSource();
    cheerSrc.buffer = cheerBuf;
    const cheerFilter = ctx.createBiquadFilter();
    cheerFilter.type = 'bandpass';
    cheerFilter.frequency.setValueAtTime(560, now);
    cheerFilter.frequency.linearRampToValueAtTime(860, now + durationSec * 0.35);
    cheerFilter.frequency.linearRampToValueAtTime(620, now + durationSec);
    cheerFilter.Q.setValueAtTime(2.1, now);

    const cheerGain = ctx.createGain();
    cheerGain.gain.setValueAtTime(0.0001, now);
    cheerGain.gain.linearRampToValueAtTime(0.042, now + durationSec * 0.2);
    cheerGain.gain.setValueAtTime(0.036, now + durationSec * 0.6);
    cheerGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    cheerSrc.connect(cheerFilter);
    cheerFilter.connect(cheerGain);
    cheerGain.connect(ctx.destination);
    cheerSrc.start(now);
    cheerSrc.stop(now + durationSec + 0.05);

    // 3. Celebratory upward whoops / fanfare chime
    playTone(523.25, 0.26, 'triangle', 0.065, 0.02);
    playTone(659.25, 0.28, 'triangle', 0.065, 0.1);
    playTone(783.99, 0.34, 'triangle', 0.07, 0.18);
    playTone(1046.5, 0.48, 'sine', 0.075, 0.28);
  } catch {
    // Audio feedback is non-critical
  }
}

export function playVictorySound(): void {
  playApplauseAndOvationSound(2.8);
}
