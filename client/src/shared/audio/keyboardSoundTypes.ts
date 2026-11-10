export type SoundProfile = 'typewriter' | 'modern';

export type KeySoundType = 'key' | 'space' | 'enter' | 'backspace';

export interface KeyboardSoundSettings {
  enabled: boolean;
  profile: SoundProfile;
  volume: number; // 0 to 100
}

export const DEFAULT_SOUND_SETTINGS: KeyboardSoundSettings = {
  enabled: false,
  profile: 'typewriter',
  volume: 35,
};

export const SOUND_STORAGE_KEY = 'typebharat_keyboard_sound_settings';

