/**
 * KidsSound.ts
 *
 * Lightweight, zero-dependency audio synthesizer using Web Audio API.
 * Provides joyful, gentle sound effects for children without loading any external files.
 */

import { keyboardSoundService } from '../../../shared/audio';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function isKidsSoundEnabled(): boolean {
  try {
    const saved = localStorage.getItem('tb_kids_sound');
    if (saved === 'false') return false;
    // Do not force sound ON in Kids Learning Mode if user has disabled it globally
    return keyboardSoundService.getSettings().enabled;
  } catch {
    return false;
  }
}

export function setKidsSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem('tb_kids_sound', enabled ? 'true' : 'false');
    if (enabled) {
      keyboardSoundService.setEnabled(true);
    }
  } catch {
    /* ignore */
  }
}

/**
 * Play a cheerful, bright chime when child types the correct character (C5 - E5 - G5 - C6)
 */
export function playSuccessChime(): void {
  if (!isKidsSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  notes.forEach((freq, idx) => {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);

      gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.08);
      osc.stop(ctx.currentTime + idx * 0.08 + 0.36);
    } catch {
      /* ignore audio error */
    }
  });
}

/**
 * Play a sparkling star celebration chime when completing an activity
 */
export function playStarChime(): void {
  if (!isKidsSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const freqs = [587.33, 739.99, 880.0, 1174.66, 1479.98]; // D5, F#5, A5, D6, F#6
  freqs.forEach((freq, idx) => {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.09);

      gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.09);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.09 + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.09);
      osc.stop(ctx.currentTime + idx * 0.09 + 0.46);
    } catch {
      /* ignore */
    }
  });
}

/**
 * Soft pleasant click when tapping on-screen keys
 */
export function playKeyClick(): void {
  if (!isKidsSoundEnabled()) return;
  // Use realistic authentic keypress sound from selected keyboard sound profile
  if (keyboardSoundService.getSettings().enabled) {
    keyboardSoundService.playKeySound('key').catch(() => {});
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.06);

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.06);
  } catch {
    /* ignore */
  }
}

/**
 * Gentle warm tone for encouragement on retry
 */
export function playEncourageSound(): void {
  if (!isKidsSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(329.63, ctx.currentTime); // E4
    osc.frequency.linearRampToValueAtTime(392.0, ctx.currentTime + 0.15); // G4

    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    /* ignore */
  }
}

