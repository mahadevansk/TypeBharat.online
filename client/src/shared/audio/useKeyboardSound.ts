import { useContext } from 'react';
import { KeyboardSoundContext, type KeyboardSoundContextValue } from './KeyboardSoundContext';
import { DEFAULT_SOUND_SETTINGS } from './keyboardSoundTypes';

export function useKeyboardSound(): KeyboardSoundContextValue {
    const context = useContext(KeyboardSoundContext);
    if (!context) {
        // Graceful fallback for components used outside Provider (e.g. isolated test environments)
        return {
            settings: DEFAULT_SOUND_SETTINGS,
            enabled: DEFAULT_SOUND_SETTINGS.enabled,
            profile: DEFAULT_SOUND_SETTINGS.profile,
            volume: DEFAULT_SOUND_SETTINGS.volume,
            setEnabled: () => { },
            setProfile: () => { },
            setVolume: () => { },
            toggleSound: () => { },
            previewSound: () => { },
            playKeyForEvent: () => false,
            playKeySound: async () => false,
        };
    }
    return context;
}
