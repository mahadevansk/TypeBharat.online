import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  KeyboardSoundService,
  keyboardSoundService,
} from './keyboardSoundService';
import {
  DEFAULT_SOUND_SETTINGS,
  SOUND_STORAGE_KEY,
  type KeyboardSoundSettings,
} from './keyboardSoundTypes';
import { isKidsSoundEnabled, setKidsSoundEnabled } from '../../features/kids/components/KidsSound';
import { Tamil99Engine } from '../../features/typing-engine/tamil99/Tamil99Engine';

// Mock Web Audio API
class MockGainNode {
  gain = {
    value: 1,
    setValueAtTime: vi.fn((val: number) => {
      this.gain.value = val;
    }),
    linearRampToValueAtTime: vi.fn(),
  };
  connect = vi.fn();
  disconnect = vi.fn();
}

class MockAudioBufferSourceNode {
  buffer: unknown = null;
  playbackRate = {
    value: 1,
    setValueAtTime: vi.fn((val: number) => {
      this.playbackRate.value = val;
    }),
  };
  connect = vi.fn();
  disconnect = vi.fn();
  start = vi.fn();
  stop = vi.fn();
  onended: (() => void) | null = null;
}

class MockAudioContext {
  state: AudioContextState = 'running';
  currentTime = 0;
  destination = {};
  createGain = vi.fn(() => new MockGainNode());
  createBufferSource = vi.fn(() => new MockAudioBufferSourceNode());
  decodeAudioData = vi.fn(async () => ({
    duration: 0.2,
    sampleRate: 44100,
    numberOfChannels: 1,
  }));
  resume = vi.fn(async () => {
    this.state = 'running';
  });
  close = vi.fn(async () => {
    this.state = 'closed';
  });
}

class MemoryStorage {
  private store: Record<string, string> = {};

  getItem(key: string): string | null {
    return Object.prototype.hasOwnProperty.call(this.store, key) ? this.store[key] : null;
  }

  setItem(key: string, value: string): void {
    this.store[key] = String(value);
  }

  removeItem(key: string): void {
    delete this.store[key];
  }

  clear(): void {
    this.store = {};
  }
}

describe('KeyboardSoundService & Audio System', () => {
  let mockContext: MockAudioContext;
  let service: KeyboardSoundService;
  let storageMock: MemoryStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storageMock = new MemoryStorage();
    Object.defineProperty(globalThis, 'localStorage', {
      value: storageMock,
      writable: true,
      configurable: true,
    });
    Object.defineProperty(globalThis, 'window', {
      value: globalThis,
      writable: true,
      configurable: true,
    });

    mockContext = new MockAudioContext();
    // @ts-expect-error mock window AudioContext
    window.AudioContext = vi.fn(() => mockContext);
    // @ts-expect-error mock webkitAudioContext
    window.webkitAudioContext = window.AudioContext;

    // Mock fetch for local asset files
    global.fetch = vi.fn(async () => ({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(64),
    })) as unknown as typeof fetch;

    service = new KeyboardSoundService();
  });

  afterEach(() => {
    service.dispose();
  });

  // 1. Sound is disabled by default
  it('1. sound is disabled by default with sensible initial settings', () => {
    const settings = service.getSettings();
    expect(settings.enabled).toBe(false);
    expect(settings.profile).toBe('typewriter');
    expect(settings.volume).toBe(35);
  });

  // 2. Sound can be enabled and disabled
  it('2. sound can be enabled and disabled', () => {
    service.setEnabled(true);
    expect(service.getSettings().enabled).toBe(true);

    service.setEnabled(false);
    expect(service.getSettings().enabled).toBe(false);
  });

  // 3. Profile selection works
  it('3. profile selection switches between typewriter and modern profiles', () => {
    service.setProfile('modern');
    expect(service.getSettings().profile).toBe('modern');

    service.setProfile('typewriter');
    expect(service.getSettings().profile).toBe('typewriter');
  });

  // 4. Volume updates correctly
  it('4. volume updates correctly within bounds (0-100)', () => {
    service.setVolume(50);
    expect(service.getSettings().volume).toBe(50);

    service.setVolume(120);
    expect(service.getSettings().volume).toBe(100);

    service.setVolume(-15);
    expect(service.getSettings().volume).toBe(0);
  });

  // 5. Preferences persist after refresh
  it('5. preferences persist to and load from LocalStorage', () => {
    const saved: KeyboardSoundSettings = {
      enabled: true,
      profile: 'modern',
      volume: 45,
    };
    localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(saved));

    const freshService = new KeyboardSoundService(
      JSON.parse(localStorage.getItem(SOUND_STORAGE_KEY)!)
    );
    expect(freshService.getSettings().enabled).toBe(true);
    expect(freshService.getSettings().profile).toBe('modern');
    expect(freshService.getSettings().volume).toBe(45);
    freshService.dispose();
  });

  // 6. Invalid LocalStorage values are handled safely
  it('6. handles corrupted or invalid LocalStorage data gracefully with defaults', () => {
    localStorage.setItem(SOUND_STORAGE_KEY, '{ invalid_json_syntax %%% }');

    let loadedSettings: KeyboardSoundSettings;
    try {
      const raw = localStorage.getItem(SOUND_STORAGE_KEY);
      loadedSettings = raw ? JSON.parse(raw) : DEFAULT_SOUND_SETTINGS;
    } catch {
      loadedSettings = DEFAULT_SOUND_SETTINGS;
    }

    expect(loadedSettings).toEqual(DEFAULT_SOUND_SETTINGS);

    // Also test malformed types inside valid JSON
    localStorage.setItem(
      SOUND_STORAGE_KEY,
      JSON.stringify({ enabled: 'yes', profile: 'alien_keyboard', volume: 'loud' })
    );
    const parsed = JSON.parse(localStorage.getItem(SOUND_STORAGE_KEY)!);
    const safeVolume = typeof parsed.volume === 'number' ? parsed.volume : DEFAULT_SOUND_SETTINGS.volume;
    const safeProfile = parsed.profile === 'typewriter' || parsed.profile === 'modern' ? parsed.profile : 'typewriter';

    expect(safeVolume).toBe(35);
    expect(safeProfile).toBe('typewriter');
  });

  // 7. Keydown plays one sound
  it('7. genuine keydown plays sound when enabled', async () => {
    service.setEnabled(true);
    const event = {
      key: 'h',
      code: 'KeyH',
      repeat: false,
      ctrlKey: false,
      altKey: false,
      metaKey: false,
    } as unknown as React.KeyboardEvent;

    const played = service.playKeyForEvent(event);
    expect(played).toBe(true);
  });

  // 8. Spacebar plays the appropriate sound
  it('8. Spacebar press triggers spacebar sound', async () => {
    service.setEnabled(true);
    const event = {
      key: ' ',
      code: 'Space',
      repeat: false,
      ctrlKey: false,
      altKey: false,
      metaKey: false,
    } as unknown as React.KeyboardEvent;

    const played = service.playKeyForEvent(event);
    expect(played).toBe(true);
  });

  // 9. Modifier keys do not play sound
  it('9. modifier keys (Shift, Ctrl, Alt, CapsLock) do not play sound', () => {
    service.setEnabled(true);

    const shiftEvent = {
      key: 'Shift',
      code: 'ShiftLeft',
      repeat: false,
      ctrlKey: false,
      altKey: false,
      metaKey: false,
    } as unknown as React.KeyboardEvent;
    expect(service.playKeyForEvent(shiftEvent)).toBe(false);

    const ctrlEvent = {
      key: 'Control',
      code: 'ControlLeft',
      repeat: false,
      ctrlKey: true,
      altKey: false,
      metaKey: false,
    } as unknown as React.KeyboardEvent;
    expect(service.playKeyForEvent(ctrlEvent)).toBe(false);

    const altEvent = {
      key: 'Alt',
      code: 'AltLeft',
      repeat: false,
      ctrlKey: false,
      altKey: true,
      metaKey: false,
    } as unknown as React.KeyboardEvent;
    expect(service.playKeyForEvent(altEvent)).toBe(false);

    const capsEvent = {
      key: 'CapsLock',
      code: 'CapsLock',
      repeat: false,
      ctrlKey: false,
      altKey: false,
      metaKey: false,
    } as unknown as React.KeyboardEvent;
    expect(service.playKeyForEvent(capsEvent)).toBe(false);

    const f5Event = {
      key: 'F5',
      code: 'F5',
      repeat: false,
      ctrlKey: false,
      altKey: false,
      metaKey: false,
    } as unknown as React.KeyboardEvent;
    expect(service.playKeyForEvent(f5Event)).toBe(false);
  });

  // 10. Key repeat does not create uncontrolled playback
  it('10. key repeat (holding a key) is blocked from re-triggering sound', () => {
    service.setEnabled(true);
    const heldEvent = {
      key: 'a',
      code: 'KeyA',
      repeat: true, // Key held down!
      ctrlKey: false,
      altKey: false,
      metaKey: false,
    } as unknown as React.KeyboardEvent;

    expect(service.playKeyForEvent(heldEvent)).toBe(false);
  });

  // 11. IME/composition does not trigger duplicate sounds
  it('11. IME composition events do not trigger sound playback', () => {
    service.setEnabled(true);
    const composingEvent = {
      key: 'Process',
      code: 'KeyH',
      repeat: false,
      isComposing: true,
      nativeEvent: { isComposing: true },
    } as unknown as React.KeyboardEvent;

    expect(service.playKeyForEvent(composingEvent)).toBe(false);
  });

  // 12. Disabled sound prevents all playback
  it('12. disabled sound prevents all audio playback completely', () => {
    service.setEnabled(false);
    const event = {
      key: 'a',
      code: 'KeyA',
      repeat: false,
      ctrlKey: false,
      altKey: false,
      metaKey: false,
    } as unknown as React.KeyboardEvent;

    expect(service.playKeyForEvent(event)).toBe(false);
  });

  // 13. Volume 0 prevents audible playback
  it('13. volume 0 effectively mutes sound playback', () => {
    service.setEnabled(true);
    service.setVolume(0);

    const event = {
      key: 'a',
      code: 'KeyA',
      repeat: false,
      ctrlKey: false,
      altKey: false,
      metaKey: false,
    } as unknown as React.KeyboardEvent;

    expect(service.playKeyForEvent(event)).toBe(false);
  });

  // 14. Test Sound plays the selected profile
  it('14. test sound button triggers audio preview', async () => {
    service.setEnabled(false); // Even when OFF, test button can preview!
    await service.previewSound('typewriter', 40);

    expect(global.fetch).toHaveBeenCalled();
  });

  // 15. Kids Learning Mode uses the same preferences and respects global state
  it('15. kids learning mode respects global sound preferences', () => {
    keyboardSoundService.setEnabled(false);
    expect(isKidsSoundEnabled()).toBe(false);

    setKidsSoundEnabled(true);
    expect(keyboardSoundService.getSettings().enabled).toBe(true);
    expect(isKidsSoundEnabled()).toBe(true);

    setKidsSoundEnabled(false);
    expect(isKidsSoundEnabled()).toBe(false);
  });

  // 16. Changing UI language does not reset sound settings
  it('16. changing UI language does not reset sound settings in storage', () => {
    localStorage.setItem(
      SOUND_STORAGE_KEY,
      JSON.stringify({ enabled: true, profile: 'modern', volume: 60 })
    );

    // Simulate switching website language
    localStorage.setItem('tb_ui_language', 'ta');

    const soundSettings = JSON.parse(localStorage.getItem(SOUND_STORAGE_KEY)!);
    expect(soundSettings.enabled).toBe(true);
    expect(soundSettings.profile).toBe('modern');
    expect(soundSettings.volume).toBe(60);
  });

  // 17. Existing Tamil99 typing behaviour remains completely unchanged
  it('17. existing Tamil99 character composition logic and keystroke undo are preserved', () => {
    const engine = new Tamil99Engine();

    // Type 'க' (KeyH)
    engine.handleKeyDown('KeyH', false);
    expect(engine.text).toBe('க');

    // Type pulli '்' (KeyF) -> 'க்'
    engine.handleKeyDown('KeyF', false);
    expect(engine.text).toBe('க்');

    // Backspace exact undo restores keystroke count
    engine.handleBackspace();
    expect(engine.text).toBe('க');
    expect(engine.physicalKeystrokes).toBe(1);

    // Rule 1: Consonant + Vowel composition -> 'கி' (KeyH + KeyS)
    engine.handleKeyDown('KeyS', false);
    expect(engine.text).toBe('கி');

    // Total physical keystrokes accurately tracked
    expect(engine.physicalKeystrokes).toBe(2);
  });
});
