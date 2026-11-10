import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  type SoundProfile,
  type KeySoundType,
  type KeyboardSoundSettings,
  DEFAULT_SOUND_SETTINGS,
  SOUND_STORAGE_KEY,
} from './keyboardSoundTypes';
import { keyboardSoundService } from './keyboardSoundService';

export interface KeyboardSoundContextValue {
  settings: KeyboardSoundSettings;
  enabled: boolean;
  profile: SoundProfile;
  volume: number;
  setEnabled: (enabled: boolean) => void;
  setProfile: (profile: SoundProfile) => void;
  setVolume: (volume: number) => void;
  toggleSound: () => void;
  previewSound: (profile?: SoundProfile, volume?: number) => void;
  playKeyForEvent: (e: KeyboardEvent | React.KeyboardEvent, profileOverride?: SoundProfile) => boolean;
  playKeySound: (type?: KeySoundType, profileOverride?: SoundProfile) => Promise<boolean>;
}

export const KeyboardSoundContext = createContext<KeyboardSoundContextValue | null>(null);

function loadStoredSettings(): KeyboardSoundSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_SOUND_SETTINGS };
    }
    const raw = localStorage.getItem(SOUND_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SOUND_SETTINGS };

    const parsed = JSON.parse(raw);
    const enabled = typeof parsed.enabled === 'boolean' ? parsed.enabled : DEFAULT_SOUND_SETTINGS.enabled;
    const profile: SoundProfile =
      parsed.profile === 'typewriter' || parsed.profile === 'modern'
        ? parsed.profile
        : DEFAULT_SOUND_SETTINGS.profile;
    const rawVolume = Number(parsed.volume);
    const volume = !isNaN(rawVolume) && rawVolume >= 0 && rawVolume <= 100
      ? rawVolume
      : DEFAULT_SOUND_SETTINGS.volume;

    return { enabled, profile, volume };
  } catch {
    return { ...DEFAULT_SOUND_SETTINGS };
  }
}

function saveStoredSettings(settings: KeyboardSoundSettings): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(settings));
    }
  } catch {
    /* Ignore localStorage quota or private mode failures */
  }
}

export const KeyboardSoundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettingsState] = useState<KeyboardSoundSettings>(() => {
    const initial = loadStoredSettings();
    keyboardSoundService.setSettings(initial);
    return initial;
  });

  // Keep keyboardSoundService synchronized whenever state updates
  useEffect(() => {
    keyboardSoundService.setSettings(settings);
    saveStoredSettings(settings);
  }, [settings]);

  // Preload selected profile sounds once enabled
  useEffect(() => {
    if (settings.enabled) {
      keyboardSoundService.preloadProfile(settings.profile).catch(() => {});
    }
  }, [settings.enabled, settings.profile]);

  const setEnabled = useCallback((enabled: boolean) => {
    setSettingsState((prev) => ({ ...prev, enabled }));
  }, []);

  const setProfile = useCallback((profile: SoundProfile) => {
    setSettingsState((prev) => ({ ...prev, profile }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(volume)));
    setSettingsState((prev) => ({ ...prev, volume: clamped }));
  }, []);

  const toggleSound = useCallback(() => {
    setSettingsState((prev) => ({ ...prev, enabled: !prev.enabled }));
  }, []);

  const previewSound = useCallback((profile?: SoundProfile, volume?: number) => {
    keyboardSoundService.previewSound(profile ?? settings.profile, volume ?? settings.volume);
  }, [settings.profile, settings.volume]);

  const playKeyForEvent = useCallback(
    (e: KeyboardEvent | React.KeyboardEvent, profileOverride?: SoundProfile): boolean => {
      return keyboardSoundService.playKeyForEvent(e, profileOverride);
    },
    []
  );

  const playKeySound = useCallback(
    (type: KeySoundType = 'key', profileOverride?: SoundProfile): Promise<boolean> => {
      return keyboardSoundService.playKeySound(type, profileOverride);
    },
    []
  );

  const contextValue = useMemo<KeyboardSoundContextValue>(
    () => ({
      settings,
      enabled: settings.enabled,
      profile: settings.profile,
      volume: settings.volume,
      setEnabled,
      setProfile,
      setVolume,
      toggleSound,
      previewSound,
      playKeyForEvent,
      playKeySound,
    }),
    [
      settings,
      setEnabled,
      setProfile,
      setVolume,
      toggleSound,
      previewSound,
      playKeyForEvent,
      playKeySound,
    ]
  );

  return (
    <KeyboardSoundContext.Provider value={contextValue}>
      {children}
    </KeyboardSoundContext.Provider>
  );
};
