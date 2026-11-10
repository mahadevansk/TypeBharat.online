# TypeBharat — Developer Architecture & Audio Debugging Guide

This document provides a comprehensive reference for the typing engine architecture, audio playback system, and keyboard sound effects introduced in TypeBharat.

---

## 1. Keyboard Sound Effects Architecture Overview

The keyboard sound system provides low-latency auditory feedback as users type in Tamil99 (or any supported Indian language). It simulates physical typing acoustics with two authentic profiles:
1. **Classic Typewriter Sound** — authentic mechanical typewriter keypress strikes, metallic clatter, and carriage return textures.
2. **Modern Keyboard Sound** — crisp tactile mechanical switch clacks and dedicated spacebar resonance.

### Architectural Diagram

```
+---------------------------------------------------------------------------------+
|                                React Application                                 |
|                                                                                 |
|  [ Shell Navigation Bar ]                                                       |
|        |                                                                        |
|  <SoundSettingsControl />  <-- User toggles Sound ON/OFF, selects profile,       |
|        |                       adjusts volume (0-100%), previews audio           |
|        v                                                                        |
|  <KeyboardSoundProvider>   <-- React Context + LocalStorage persistence         |
|        |                       ('typebharat_keyboard_sound_settings')            |
+--------|------------------------------------------------------------------------+
         |
         | (Shared singleton instance)
         v
+---------------------------------------------------------------------------------+
|                    KeyboardSoundService (Web Audio API)                         |
|                                                                                 |
|  - Lazy AudioContext initialization on first user interaction                   |
|  - Master GainNode (logarithmic / perceived-loudness curve)                     |
|  - In-Memory AudioBuffer cache (Map<string, AudioBuffer>)                       |
|  - Pitch micro-variation (±3-4%) to avoid "machine-gun" artificial repetition   |
|  - Multi-sample rotation (rotates between key1, key2, key3)                     |
|  - Voice limiter (polyphony cap = 8) to prevent clipping at 100+ WPM            |
+---------------------------------------------------------------------------------+
         ^
         | Invoked on every genuine physical keypress
+---------------------------------------------------------------------------------+
|                             Typing Input Sources                                |
|                                                                                 |
|  1. useInputEngine (shared hook)                                                |
|     ├── LessonPlayer.tsx (/tutorial lessons)                                    |
|     └── SpeedTestPage.tsx (/speed-test)                                         |
|                                                                                 |
|  2. KidsLessonPlayer.tsx (/kids)                                                |
|     ├── Physical keydown handler (respects global / local sound toggle)         |
|     └── On-screen keyboard click (KidsKeyboard.tsx -> playKeyClick)             |
+---------------------------------------------------------------------------------+
```

---

## 2. Audio Service Responsibilities

Located in `client/src/shared/audio/`:

| Module | Responsibility |
|---|---|
| `keyboardSoundTypes.ts` | Type definitions (`SoundProfile`, `KeySoundType`, `KeyboardSoundSettings`), default settings, storage keys. |
| `keyboardSoundAssets.ts` | Mapping of sound profiles to local audio asset URLs, metadata, and license/attribution information. |
| `keyboardSoundService.ts` | Low-level Web Audio API engine. Manages `AudioContext`, `GainNode`, buffer fetching/decoding, polyphony limiting, pitch variation, and key event filtering. |
| `KeyboardSoundContext.tsx` | React Context and Provider. Syncs state with `localStorage`, listens for setting changes, and preloads assets. |
| `useKeyboardSound.ts` | React hook for UI components to read/write sound settings and trigger previews. |
| `keyboardSound.test.ts` | Comprehensive unit test suite (17 requirements verified). |

---

## 3. How Keypress Events Trigger Sounds

Keypress sounds are triggered directly from `handleKeyDown` in `useInputEngine.ts` and `KidsLessonPlayer.tsx` via `keyboardSoundService.playKeyForEvent(e)`.

### Event Filtration Policy
To ensure sounds correspond strictly to genuine typing keystrokes without duplicates, the service applies the following filters:
1. **Key Repeat (`e.repeat`)**: Ignored. Holding down a key will not produce an uncontrolled cascade of sounds.
2. **OS Modifiers (`e.ctrlKey || e.metaKey || e.altKey`)**: Ignored (e.g., `Ctrl+C`, `Cmd+R`, `Alt+Tab`).
3. **IME Composition (`isComposing`)**: Ignored so intermediate composition sessions never duplicate audio.
4. **Standalone Modifiers & Navigation Keys**: Ignored (`Shift`, `Control`, `Alt`, `Meta`, `CapsLock`, `Tab`, `Escape`, arrow keys, `PageUp`, `PageDown`, `Home`, `End`, `F1`–`F12`).
5. **Key Classification**:
   - `e.code === 'Space' || e.key === ' '` -> plays `space` sound.
   - `e.code === 'Enter' || e.key === 'Enter'` -> plays `enter` sound.
   - `e.code === 'Backspace' || e.key === 'Backspace'` -> plays `backspace` sound.
   - All other typing characters -> plays `key` sound with slight pitch variation.

### Independence from Tamil99 Composition
Sound playback is completely decoupled from `Tamil99Engine.ts`. Whether a keypress produces an isolated consonant (`க`), transforms into an uyirmei character (`கி`), or produces a pulli (`க்`), sound corresponds to the physical mechanical keystroke, never mutating or interfering with grapheme cluster calculation or WPM accuracy.

---

## 4. The Two Sound Profiles

### Profile A: Classic Typewriter (`typewriter`)
- **Keypresses**: Rotates among 3 distinct mechanical strikes (`key1.wav`, `key2.wav`, `key3.wav`).
- **Spacebar**: Deep mechanical thud (`space.wav`).
- **Return / Enter**: Authentic carriage return slide and mechanical bell (`return.wav`).
- **Backspace**: Mechanical erase strike (`backspace.mp3`).
- **Texture**: Rich metallic reverberation and mechanical tactile click.

### Profile B: Modern Keyboard (`modern`)
- **Keypresses**: Crisp mechanical switch click and clack (`key.mp3`).
- **Spacebar**: Dedicated mechanical spacebar switch impact (`space.mp3`).
- **Return / Enter**: Clean mechanical enter switch (`enter.wav`).
- **Backspace**: Tactile mechanical delete click (`backspace.mp3`).
- **Texture**: Clean, modern mechanical computer keyboard experience with pleasant acoustic dampening.

---

## 5. Storage & Persistence

Settings are stored in browser `localStorage` under the key:
```
typebharat_keyboard_sound_settings
```

Payload structure:
```json
{
  "enabled": false,
  "profile": "typewriter",
  "volume": 35
}
```

- **Safe Parsing**: Handled with try/catch. Corrupted or invalid JSON automatically falls back to defaults.
- **Default Preference**: Disabled (`enabled: false`) with volume at 35% and profile `'typewriter'`.
- **Session Continuity**: Sound settings can be toggled or altered mid-session without resetting the typing timer, current passage, or accuracy metrics.

---

## 6. Browser Autoplay & Audio Initialization

Modern browsers (Chrome, Edge, Safari, Firefox) restrict Web Audio playback until the user has performed an explicit gesture (click or keypress):
- `KeyboardSoundService` lazily initializes `AudioContext` only when needed.
- If the browser suspends the `AudioContext`, the service calls `audioCtx.resume()` upon the user's first interaction.
- If audio hardware is unavailable or blocked, all methods fail silently without throwing exceptions or interrupting the typing engine.

---

## 7. How to Add Another Sound Profile

1. Add your audio files (in `.wav` or `.mp3` format) to `client/public/sounds/<profile_name>/`.
2. In `client/src/shared/audio/keyboardSoundTypes.ts`, expand the union type:
   ```ts
   export type SoundProfile = 'typewriter' | 'modern' | 'your_profile';
   ```
3. In `client/src/shared/audio/keyboardSoundAssets.ts`:
   - Add asset paths to `SOUND_PROFILE_ASSETS`.
   - Add metadata and attribution to `SOUND_PROFILE_METADATA`.
4. In `client/src/shared/components/SoundSettingsControl.tsx`, add the option card to the profile selector.
5. In `en.ts` and `ta.ts`, add the localized title and description.

---

## 8. Approved Sound Asset Sources & Licenses

All sound assets are stored locally in `client/public/sounds/` and bundled with the client application. No external network requests or third-party CDNs are contacted during playback.

| Asset File | Size | Source Repository / Author | License |
|---|---|---|---|
| `sounds/typewriter/key1.wav` | 71 KB | [AndrewRadev/typewriter.vim](https://github.com/AndrewRadev/typewriter.vim) | MIT License |
| `sounds/typewriter/key2.wav` | 71 KB | [AndrewRadev/typewriter.vim](https://github.com/AndrewRadev/typewriter.vim) | MIT License |
| `sounds/typewriter/key3.wav` | 88 KB | [AndrewRadev/typewriter.vim](https://github.com/AndrewRadev/typewriter.vim) | MIT License |
| `sounds/typewriter/return.wav` | 202 KB | [AndrewRadev/typewriter.vim](https://github.com/AndrewRadev/typewriter.vim) | MIT License |
| `sounds/typewriter/ding.wav` | 101 KB | [AndrewRadev/typewriter.vim](https://github.com/AndrewRadev/typewriter.vim) | MIT License |
| `sounds/typewriter/space.wav` | 19 KB | [skywind3000/vim-keysound](https://github.com/skywind3000/vim-keysound) | MIT License |
| `sounds/typewriter/backspace.mp3` | 4 KB | [orhun/daktilo](https://github.com/orhun/daktilo) | MIT License |
| `sounds/modern/key.mp3` | 4.4 KB | [Itisfilipe/keyboard-sounds](https://github.com/Itisfilipe/keyboard-sounds) | MIT License |
| `sounds/modern/space.mp3` | 4.6 KB | [Itisfilipe/keyboard-sounds](https://github.com/Itisfilipe/keyboard-sounds) | MIT License |
| `sounds/modern/backspace.mp3` | 3.9 KB | [Itisfilipe/keyboard-sounds](https://github.com/Itisfilipe/keyboard-sounds) | MIT License |
| `sounds/modern/enter.wav` | 35.5 KB | [skywind3000/vim-keysound](https://github.com/skywind3000/vim-keysound) | MIT License |

---

## 9. Audio Debugging & Troubleshooting

### Problem: No sound is playing on keypress
1. Check the speaker icon in the navigation bar. If it shows `VolumeX`, sound is turned off or volume is set to 0. Click the icon, switch the master toggle to ON, and set volume to 35%.
2. Click the **"Test Sound"** button in the popover. If test audio plays, sound is working.
3. Check browser console (`F12`). Look for `The AudioContext was not allowed to start. It must be resumed after a user gesture`. The service automatically resumes on user gesture, but certain browser flags (like strict autoplay blocking) may require clicking anywhere on the page once.

### Problem: Sounds sound robotic or repetitive
- The service incorporates two naturalization techniques:
  - Random multi-sample rotation (`key1`, `key2`, `key3` for typewriter).
  - Subtle playback rate jitter (`0.97` to `1.03`) for each keystroke.
  - Verify that all three key files are present in `client/public/sounds/typewriter/`.

### Problem: High-speed typing clips or drops audio
- The service uses an internal polyphony cap (`MAX_POLYPHONY = 8`) and dynamic voice reuse to prevent AudioNode leakage. If audio stutter occurs on very slow devices, adjust `MIN_KEYPRESS_INTERVAL_MS` in `keyboardSoundService.ts`.

---

## 10. Running Tests

To run the unit tests including the sound suite:
```bash
cd client
npm run test
```

To run TypeScript verification:
```bash
cd client
npm run typecheck
```

To run linting:
```bash
cd client
npm run lint
```

