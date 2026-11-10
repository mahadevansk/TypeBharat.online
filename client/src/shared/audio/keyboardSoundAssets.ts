import type { SoundProfile, KeySoundType } from './keyboardSoundTypes';

/**
 * Manifest of local audio asset URLs for keyboard sound effects.
 * All files are stored in `client/public/sounds/` and served locally without third-party dependencies.
 */
export interface SoundAssetDefinition {
  urls: string[];
}

export interface SoundProfileAssets {
  key: string[];
  space: string[];
  enter: string[];
  backspace: string[];
}

export const SOUND_PROFILE_ASSETS: Record<SoundProfile, SoundProfileAssets> = {
  typewriter: {
    key: [
      '/sounds/typewriter/key1.wav',
      '/sounds/typewriter/key2.wav',
      '/sounds/typewriter/key3.wav',
    ],
    space: ['/sounds/typewriter/space.wav'],
    enter: ['/sounds/typewriter/return.wav'],
    backspace: ['/sounds/typewriter/backspace.mp3'],
  },
  modern: {
    key: ['/sounds/modern/key.mp3'],
    space: ['/sounds/modern/space.mp3'],
    enter: ['/sounds/modern/enter.wav'],
    backspace: ['/sounds/modern/backspace.mp3'],
  },
};

export interface SoundProfileMetadata {
  id: SoundProfile;
  name: string;
  description: string;
  attribution: string;
  license: string;
}

export const SOUND_PROFILE_METADATA: Record<SoundProfile, SoundProfileMetadata> = {
  typewriter: {
    id: 'typewriter',
    name: 'Classic Typewriter',
    description: 'Authentic mechanical typewriter key strikes, crisp metallic impacts, and carriage texture.',
    attribution: 'AndrewRadev/typewriter.vim (MIT), Linwei/vim-keysound (MIT), Orhun Parmaksız/daktilo (MIT)',
    license: 'MIT',
  },
  modern: {
    id: 'modern',
    name: 'Modern Keyboard',
    description: 'Crisp tactile mechanical switch clicks and clacks with dedicated spacebar and enter resonance.',
    attribution: 'Itisfilipe/keyboard-sounds (MIT), Linwei/vim-keysound (MIT)',
    license: 'MIT',
  },
};

/**
 * Resolves the audio URLs for a given profile and key sound type.
 */
export function getAssetUrlsForSound(profile: SoundProfile, type: KeySoundType): string[] {
  const profileAssets = SOUND_PROFILE_ASSETS[profile];
  if (!profileAssets) return [];
  return profileAssets[type] ?? profileAssets.key;
}

