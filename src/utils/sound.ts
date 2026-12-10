let audioCtx: AudioContext | null = null;
let soundEnabledFlag = true;

export function setSoundEnabled(enabled: boolean): void {
  soundEnabledFlag = enabled;
}

export function isSoundEnabled(): boolean {
  return soundEnabledFlag;
}

function getAudioContext(): AudioContext | null {
  if (!soundEnabledFlag || typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  startFreq: number,
  endFreq: number,
  durationSec: number,
  gainPeak: number,
  type: OscillatorType = 'triangle',
  delaySec = 0,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + durationSec,
      );
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  } catch {
    // Ignore audio playback errors in headless/restricted environments
  }
}

export function playClickSound(): void {
  playTone(620, 340, 0.026, 0.055, 'triangle');
}

export function playSelectSound(): void {
  playTone(430, 620, 0.048, 0.068, 'sine');
}

export function playSuccessSound(): void {
  playTone(523.25, 523.25, 0.085, 0.075, 'sine', 0);
  playTone(659.25, 659.25, 0.13, 0.08, 'sine', 0.068);
}

export function playErrorSound(): void {
  playTone(220, 150, 0.11, 0.07, 'triangle');
}
