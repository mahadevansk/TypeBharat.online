import {
  type SoundProfile,
  type KeySoundType,
  type KeyboardSoundSettings,
  DEFAULT_SOUND_SETTINGS,
} from './keyboardSoundTypes';
import { getAssetUrlsForSound, SOUND_PROFILE_ASSETS } from './keyboardSoundAssets';

/**
 * KeyboardSoundService — High-performance Web Audio API service for physical keyboard auditory feedback.
 *
 * Design features:
 * - Single persistent AudioContext initialized lazily on explicit user gesture.
 * - In-memory AudioBuffer cache to prevent decoding on every keystroke.
 * - Master GainNode for instant volume attenuation without re-renders.
 * - Pitch micro-variation (±4%) and multi-sample rotation to avoid machine-gun effect.
 * - Polyphony limiter (max 10 voices) to prevent clipping or memory spikes during 100+ WPM typing.
 * - Keyboard event filtration: guards against repeat keys, modifier keys, and IME composition.
 */
export class KeyboardSoundService {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private pendingFetches = new Map<string, Promise<AudioBuffer | null>>();
  private activeSources: Set<AudioBufferSourceNode> = new Set();

  private settings: KeyboardSoundSettings = { ...DEFAULT_SOUND_SETTINGS };
  private lastTypewriterKeyIndex = -1;
  private lastKeyPressTime = 0;
  private readonly MAX_POLYPHONY = 8;
  private readonly MIN_KEYPRESS_INTERVAL_MS = 25; // rate limit per key

  constructor(initialSettings?: Partial<KeyboardSoundSettings>) {
    if (initialSettings) {
      this.settings = { ...this.settings, ...initialSettings };
    }
  }

  /**
   * Get or initialize AudioContext safely within browser autoplay constraints.
   */
  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.audioCtx) {
      try {
        const AudioCtxClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtxClass) return null;

        this.audioCtx = new AudioCtxClass();
        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.setValueAtTime(this.calculateGain(this.settings.volume), this.audioCtx.currentTime);
        this.masterGain.connect(this.audioCtx.destination);
      } catch {
        return null;
      }
    }

    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {
        /* Autoplay restriction pending user interaction */
      });
    }

    return this.audioCtx;
  }

  /**
   * Translates 0-100 percentage slider into an exponential perceived loudness curve.
   */
  private calculateGain(volumePercent: number): number {
    if (volumePercent <= 0) return 0;
    if (volumePercent >= 100) return 1.0;
    // Cubic scaling for natural human loudness perception
    const normalized = volumePercent / 100;
    return Math.pow(normalized, 1.8);
  }

  /**
   * Preload an audio file and cache its decoded AudioBuffer.
   */
  public async loadBuffer(url: string): Promise<AudioBuffer | null> {
    if (this.bufferCache.has(url)) {
      return this.bufferCache.get(url)!;
    }

    if (this.pendingFetches.has(url)) {
      return this.pendingFetches.get(url)!;
    }

    const fetchPromise = (async () => {
      const ctx = this.getContext();
      if (!ctx) return null;

      try {
        const response = await fetch(url);
        if (!response.ok) return null;
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        this.bufferCache.set(url, audioBuffer);
        return audioBuffer;
      } catch {
        return null;
      } finally {
        this.pendingFetches.delete(url);
      }
    })();

    this.pendingFetches.set(url, fetchPromise);
    return fetchPromise;
  }

  /**
   * Preload all sound assets for a given profile.
   */
  public async preloadProfile(profile: SoundProfile): Promise<void> {
    const assets = SOUND_PROFILE_ASSETS[profile];
    if (!assets) return;

    const urls = [
      ...assets.key,
      ...assets.space,
      ...assets.enter,
      ...assets.backspace,
    ];

    await Promise.all(urls.map((url) => this.loadBuffer(url)));
  }

  /**
   * Update active sound settings.
   */
  public setSettings(newSettings: Partial<KeyboardSoundSettings>): void {
    if (typeof newSettings.enabled === 'boolean') {
      this.settings.enabled = newSettings.enabled;
      if (!this.settings.enabled) {
        this.stopAll();
      }
    }

    if (newSettings.profile) {
      this.settings.profile = newSettings.profile;
      // Preload the newly selected profile in background
      this.preloadProfile(newSettings.profile).catch(() => {});
    }

    if (typeof newSettings.volume === 'number') {
      this.settings.volume = Math.max(0, Math.min(100, newSettings.volume));
      if (this.masterGain && this.audioCtx) {
        const gainValue = this.calculateGain(this.settings.volume);
        this.masterGain.gain.setValueAtTime(gainValue, this.audioCtx.currentTime);
      }
    }
  }

  public getSettings(): KeyboardSoundSettings {
    return { ...this.settings };
  }

  public setEnabled(enabled: boolean): void {
    this.setSettings({ enabled });
  }

  public setProfile(profile: SoundProfile): void {
    this.setSettings({ profile });
  }

  public setVolume(volume: number): void {
    this.setSettings({ volume });
  }

  /**
   * Stops all currently playing audio nodes and clears voice tracking.
   */
  public stopAll(): void {
    this.activeSources.forEach((source) => {
      try {
        source.stop();
        source.disconnect();
      } catch {
        /* Already stopped */
      }
    });
    this.activeSources.clear();
  }

  /**
   * Pick an asset URL for key playback with multi-sample rotation.
   */
  private selectAssetUrl(profile: SoundProfile, type: KeySoundType): string {
    const urls = getAssetUrlsForSound(profile, type);
    if (!urls || urls.length === 0) return '';
    if (urls.length === 1) return urls[0];

    // For multi-sample sets, avoid consecutive duplicates for acoustic realism
    let index = Math.floor(Math.random() * urls.length);
    if (index === this.lastTypewriterKeyIndex && urls.length > 1) {
      index = (index + 1) % urls.length;
    }
    this.lastTypewriterKeyIndex = index;
    return urls[index];
  }

  /**
   * Play a sound of a specific type ('key' | 'space' | 'enter' | 'backspace').
   */
  public async playKeySound(type: KeySoundType = 'key', profileOverride?: SoundProfile): Promise<boolean> {
    if (!this.settings.enabled || this.settings.volume <= 0) {
      return false;
    }

    const profile = profileOverride ?? this.settings.profile;
    const url = this.selectAssetUrl(profile, type);
    if (!url) return false;

    const ctx = this.getContext();
    if (!ctx || !this.masterGain) return false;

    // Rate-limiting check to prevent acoustic mud
    const now = performance.now();
    if (now - this.lastKeyPressTime < this.MIN_KEYPRESS_INTERVAL_MS) {
      return false;
    }
    this.lastKeyPressTime = now;

    // Fetch or reuse cached buffer
    const buffer = await this.loadBuffer(url);
    if (!buffer) return false;

    // Voice limiting (polyphony cap)
    if (this.activeSources.size >= this.MAX_POLYPHONY) {
      const oldestSource = this.activeSources.values().next().value;
      if (oldestSource) {
        try {
          oldestSource.stop();
          oldestSource.disconnect();
        } catch {
          /* ignore */
        }
        this.activeSources.delete(oldestSource);
      }
    }

    try {
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      // Acoustic micro-variation: subtle ±3% playback rate variation for regular typing keys
      if (type === 'key') {
        const pitchJitter = 1.0 + (Math.random() * 0.06 - 0.03);
        source.playbackRate.setValueAtTime(pitchJitter, ctx.currentTime);
      } else if (type === 'space') {
        // Spacebar is slightly deeper
        const spaceJitter = 0.98 + (Math.random() * 0.04 - 0.02);
        source.playbackRate.setValueAtTime(spaceJitter, ctx.currentTime);
      }

      source.connect(this.masterGain);

      this.activeSources.add(source);
      source.onended = () => {
        this.activeSources.delete(source);
        try {
          source.disconnect();
        } catch {
          /* ignore */
        }
      };

      source.start(ctx.currentTime);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Filter and play sound for physical keyboard event.
   * Returns true if a sound was triggered, false otherwise.
   */
  public playKeyForEvent(
    e: KeyboardEvent | React.KeyboardEvent,
    profileOverride?: SoundProfile
  ): boolean {
    if (!this.settings.enabled || this.settings.volume <= 0) {
      return false;
    }

    // Guard 1: Ignore key repeat (holding a key down)
    if (e.repeat) {
      return false;
    }

    // Guard 2: Ignore OS / browser modifier combinations (Ctrl+C, Cmd+R, Alt+Tab, etc.)
    if (e.ctrlKey || e.metaKey || e.altKey) {
      return false;
    }

    // Guard 3: Ignore IME composition
    const isComp =
      'isComposing' in e
        ? (e as KeyboardEvent).isComposing
        : Boolean(
            (e as unknown as { nativeEvent?: { isComposing?: boolean } }).nativeEvent?.isComposing
          );
    if (isComp) {
      return false;
    }

    // Guard 4: Ignore standalone modifier keys & navigation/function keys
    const ignoredKeys = new Set([
      'Shift',
      'Control',
      'Alt',
      'Meta',
      'CapsLock',
      'Tab',
      'Escape',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Home',
      'End',
      'PageUp',
      'PageDown',
      'Insert',
      'NumLock',
      'ScrollLock',
      'Pause',
      'ContextMenu',
    ]);

    if (ignoredKeys.has(e.key)) {
      return false;
    }

    // Guard 5: Ignore function keys F1 - F12
    if (e.key.startsWith('F') && e.key.length <= 3 && !isNaN(parseInt(e.key.slice(1), 10))) {
      return false;
    }

    // Categorize key type
    let soundType: KeySoundType = 'key';

    if (e.code === 'Space' || e.key === ' ') {
      soundType = 'space';
    } else if (e.code === 'Enter' || e.key === 'Enter') {
      soundType = 'enter';
    } else if (e.code === 'Backspace' || e.key === 'Backspace') {
      soundType = 'backspace';
    }

    this.playKeySound(soundType, profileOverride).catch(() => {});
    return true;
  }

  /**
   * Test/preview sound button handler. Plays an audible sample of the selected profile.
   */
  public async previewSound(profileOverride?: SoundProfile, volumeOverride?: number): Promise<void> {
    const originalEnabled = this.settings.enabled;
    const originalVolume = this.settings.volume;

    // Temporarily ensure sound is enabled for the preview test
    this.settings.enabled = true;
    if (typeof volumeOverride === 'number') {
      this.setVolume(volumeOverride);
    }

    try {
      await this.playKeySound('key', profileOverride ?? this.settings.profile);
    } finally {
      this.settings.enabled = originalEnabled;
      if (typeof volumeOverride === 'number') {
        this.setVolume(originalVolume);
      }
    }
  }

  /**
   * Clean up Web Audio resources when no longer needed.
   */
  public dispose(): void {
    this.stopAll();
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
      this.masterGain = null;
    }
    this.bufferCache.clear();
    this.pendingFetches.clear();
  }
}

/** Global shared singleton instance */
export const keyboardSoundService = new KeyboardSoundService();

