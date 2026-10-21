# Tamil99 Input Engine Specification

## 1. Standard Reference & Key Mapping

The TypeIndia.io Tamil99 engine strictly adheres to the official Tamil Nadu Government (G.O. Ms. No. 17, 1999) and INFITT (International Forum for Information Technology in Tamil) Tamil99 keyboard layout specification.

The engine maps standard ANSI 104-key physical keyboard scan codes (`event.code`) to native Tamil Unicode characters (UTF-8, NFC-normalized).

### 1.1 Vowels (உயிரெழுத்துக்கள்)

| Physical Key | Physical Code | Tamil Vowel | Unicode |
| :--- | :--- | :--- | :--- |
| `a` | `KeyA` | அ | `\u0B85` |
| `q` | `KeyQ` | ஆ | `\u0B86` |
| `s` | `KeyS` | இ | `\u0B87` |
| `w` | `KeyW` | ஈ | `\u0B88` |
| `d` | `KeyD` | உ | `\u0B89` |
| `e` | `KeyE` | ஊ | `\u0B8A` |
| `g` | `KeyG` | எ | `\u0B8E` |
| `t` | `KeyT` | ஏ | `\u0B8F` |
| `r` | `KeyR` | ஐ | `\u0B90` |
| `c` | `KeyC` | ஒ | `\u0B92` |
| `x` | `KeyX` | ஓ | `\u0B93` |
| `z` | `KeyZ` | ஔ | `\u0B94` |

### 1.2 Consonants (மெய்யெழுத்துக்கள்)

| Classification | Physical Key | Physical Code | Tamil Consonant | Unicode |
| :--- | :--- | :--- | :--- | :--- |
| **வல்லினம் (Hard)** | `h` | `KeyH` | க | `\u0B95` |
| | `[` | `BracketLeft` | ச | `\u0B9A` |
| | `o` | `KeyO` | ட | `\u0B9F` |
| | `l` | `KeyL` | த | `\u0BA4` |
| | `j` | `KeyJ` | ப | `\u0BAA` |
| | `u` | `KeyU` | ற | `\u0BB1` |
| **மெல்லினம் (Soft)** | `b` | `KeyB` | ங | `\u0B99` |
| | `]` | `BracketRight` | ஞ | `\u0B9E` |
| | `p` | `KeyP` | ண | `\u0BA3` |
| | `;` | `Semicolon` | ந | `\u0BA8` |
| | `k` | `KeyK` | ம | `\u0BAE` |
| | `i` | `KeyI` | ன | `\u0BA9` |
| **இடையினம் (Medium)** | `'` | `Quote` | ய | `\u0BAF` |
| | `m` | `KeyM` | ர | `\u0BB0` |
| | `n` | `KeyN` | ல | `\u0BB2` |
| | `v` | `KeyV` | வ | `\u0BB5` |
| | `/` | `Slash` | ழ | `\u0BB4` |
| | `y` | `KeyY` | ள | `\u0BB3` |

### 1.3 Special & Shift-Layer Keys (கிரந்தம் & ஆய்தம்)

| Physical Key | Physical Code | Modifier | Tamil Glyph | Unicode |
| :--- | :--- | :--- | :--- | :--- |
| `f` | `KeyF` | None | ் (Pulli / Virama) | `\u0BCD` |
| `f` | `KeyF` | Shift | ஃ (ஆய்த எழுத்து) | `\u0B83` |
| `q` | `KeyQ` | Shift | ஸ | `\u0BB8` |
| `w` | `KeyW` | Shift | ஷ | `\u0BB7` |
| `e` | `KeyE` | Shift | ஜ | `\u0B9C` |
| `r` | `KeyR` | Shift | ஹ | `\u0BB9` |
| `t` | `KeyT` | Shift | க்ஷ | `\u0B95\u0BCD\u0BB7` |
| `y` | `KeyY` | Shift | ஸ்ரீ | `\u0BB8\u0BCD\u0BB0\u0BC0` |

---

## 2. Tamil99 Composition Rules

The engine implements 8 deterministic finite-state transition rules:

### Rule 1: Independent Vowels
Pressing any vowel key in isolation (or after whitespace/punctuation/pulli) outputs the independent base vowel character.
- Example: Press `KeyA` $\rightarrow$ `"அ"`. Press `KeyQ` $\rightarrow$ `"ஆ"`.

### Rule 2: Consonant + Vowel $\rightarrow$ Uyirmei
When a consonant is followed by a vowel key (except `KeyA`), the engine converts the consonant and vowel into the corresponding **Uyirmei (உயிர்மெய்)** character using the correct Unicode matra:
- `KeyK` (`ம`) + `KeyG` (`எ`) $\rightarrow$ `"மெ"` (`\u0BAE\u0BC6`)
- `KeyH` (`க`) + `KeyS` (`இ`) $\rightarrow$ `"கி"` (`\u0B95\u0BBF`)
- `KeyL` (`த`) + `KeyQ` (`ஆ`) $\rightarrow$ `"தா"` (`\u0BA4\u0BBE`)
- `KeyJ` (`ப`) + `KeyW` (`ஈ`) $\rightarrow$ `"பீ"` (`\u0BAA\u0BC0`)

### Rule 3: Consonant + Inherent Vowel `அ` (`KeyA`)
In Tamil, consonants inherently carry the `அ` sound. In Tamil99, typing a consonant followed by `KeyA` produces the bare consonant:
- `KeyH` (`க`) + `KeyA` (`அ`) $\rightarrow$ `"க"` (`\u0B95`)
- `KeyK` (`ம`) + `KeyA` (`அ`) $\rightarrow$ `"ம"` (`\u0BAE`)

### Rule 4: Explicit Pulli (`KeyF`)
Pressing `KeyF` explicitly attaches a pulli (virama `\u0BCD`) to the preceding consonant:
- `KeyH` (`க`) + `KeyF` (`்`) $\rightarrow$ `"க்"` (`\u0B95\u0BCD`)
- `KeyJ` (`ப`) + `KeyF` (`்`) $\rightarrow$ `"ப்"` (`\u0BAA\u0BCD`)

### Rule 5: Repeated Consonants (Auto-Pulli Doubles)
When any consonant key is pressed twice consecutively, Tamil99 automatically applies a pulli to the first consonant:
- `KeyH` (`க`) + `KeyH` (`க`) $\rightarrow$ `"க்க"` (`\u0B95\u0BCD\u0B95`)
- `KeyL` (`த`) + `KeyL` (`த`) $\rightarrow$ `"த்த"` (`\u0BA4\u0BCD\u0BA4`)
- `KeyJ` (`ப`) + `KeyJ` (`ப`) $\rightarrow$ `"ப்ப"` (`\u0BAA\u0BCD\u0BAA`)

### Rule 6: Mellinam + Vallinam Pairs (Auto-Pulli Pairs)
When a Mellinam (soft) consonant is followed by its corresponding homorganic Vallinam (hard) consonant, the engine automatically attaches a pulli to the Mellinam consonant:
- `KeyB` (`ங`) + `KeyH` (`க`) $\rightarrow$ `"ங்க"` (`\u0B99\u0BCD\u0B95`)
- `BracketRight` (`ஞ`) + `BracketLeft` (`ச`) $\rightarrow$ `"ஞ்ச"` (`\u0B9E\u0BCD\u0B9A`)
- `KeyP` (`ண`) + `KeyO` (`ட`) $\rightarrow$ `"ண்ட"` (`\u0BA3\u0BCD\u0B9F`)
- `Semicolon` (`ந`) + `KeyL` (`த`) $\rightarrow$ `"ந்த"` (`\u0BA8\u0BCD\u0BA4`)
- `KeyK` (`ம`) + `KeyJ` (`ப`) $\rightarrow$ `"ம்ப"` (`\u0BAE\u0BCD\u0BAA`)
- `KeyI` (`ன`) + `KeyU` (`ற`) $\rightarrow$ `"ன்ற"` (`\u0BA9\u0BCD\u0BB1`)

### Rule 7: Vowel Attachment to Auto-Pulli Sequences
If a vowel key is pressed after a double consonant or auto-pulli pair, the vowel matra attaches exclusively to the second consonant:
- `KeyH` + `KeyH` + `KeyS` $\rightarrow$ `"க்கி"` (`\u0B95\u0BCD\u0B95\u0BBF`)
- `KeyK` + `KeyJ` + `KeyQ` $\rightarrow$ `"ம்பா"` (`\u0BAE\u0BCD\u0BAA\u0BBE`)

### Rule 8: 3+ Consonant Presses
When three or more consonants are typed consecutively, previous consonants in the sequence are preserved with viramas, following the standard NHM / e-Kalappai behavior:
- `KeyH` + `KeyH` + `KeyH` $\rightarrow$ `"க்கக"`

---

## 3. Reversible History Stack (Lossless Backspace)

Unlike typical input components that perform naive UTF-16 code unit deletion (`slice(0, -1)`), `Tamil99Engine` records a keystroke history stack:
```typescript
interface KeystrokeSnapshot {
  buffer: string;
  state: EngineState;
  pendingConsonant: string | null;
  lastToken: Token | null;
}
```
When `handleBackspace()` is invoked:
1. The engine pops the most recent snapshot from the history stack.
2. The exact preceding state is restored.
3. For example:
   - User types `KeyH` $\rightarrow$ buffer: `"க"`
   - User types `KeyS` $\rightarrow$ buffer: `"கி"`
   - User presses `Backspace` $\rightarrow$ buffer restored to `"க"` (not empty or corrupted).

---

## 4. Prefix-Aware Cluster Validation

In typing tutors, marking a consonant as an error when the target is a consonant-vowel composite causes user confusion.
The engine implements `isPrefixMatch(typedText, targetText)`:
- If target is `"கி"` and user has currently typed `"க"`, `isPrefixMatch` returns `true`.
- The UI highlights the cluster in intermediate progress styling rather than flagging a false error.

---

## 5. Keystroke Scoring Formula

Typing metrics are calculated using physical keystroke accounting (ISTM standard):
- **Gross WPM**: $(\text{Total Keystrokes} / 5) / \text{Time in Minutes}$
- **Net WPM**: $[(\text{Total Keystrokes} - \text{Errors}) / 5] / \text{Time in Minutes}$
- **Accuracy**: $[(\text{Total Keystrokes} - \text{Errors}) / \text{Total Keystrokes}] \times 100$

All 45 golden tests in `client/src/features/typing-engine/tamil99/Tamil99Engine.test.ts` validate these rules.
