/**
 * Tamil99Engine.test.ts
 *
 * Comprehensive Golden Test Suite for the Tamil99 Engine.
 * Verifies INFITT physical mappings, composition rules 1-8, reversible backspace,
 * shift characters, prefix-aware validation, and keystroke accounting.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Tamil99Engine } from './Tamil99Engine';
import {
  TAMIL99_VOWEL_KEYS,
  TAMIL99_CONSONANT_KEYS,
  TAMIL99_SHIFT_KEYS,
} from './tamil99Constants';
import { getNextTamil99Keystroke } from './tamil99KeyGuide';
import { splitGraphemes, getClusterProgress } from '../utils/scriptUtils';
import { InputEngine } from '../engine/InputEngine';
import { tamil99Layout } from '../../../languages/tamil/tamilKeyboard';

describe('Tamil99Engine Golden Tests', () => {
  let engine: Tamil99Engine;

  beforeEach(() => {
    engine = new Tamil99Engine();
  });

  describe('1. Physical Key Mapping & Single Keys', () => {
    it('correctly maps all base vowel keys to independent vowels', () => {
      for (const [code, char] of Object.entries(TAMIL99_VOWEL_KEYS)) {
        engine.reset();
        engine.handleKeyDown(code);
        expect(engine.text).toBe(char);
      }
    });

    it('correctly maps all base consonant keys to bare consonants', () => {
      for (const [code, char] of Object.entries(TAMIL99_CONSONANT_KEYS)) {
        engine.reset();
        engine.handleKeyDown(code);
        expect(engine.text).toBe(char);
      }
    });

    it('correctly maps Shift layer keys (Grantha and Aytham)', () => {
      for (const [code, char] of Object.entries(TAMIL99_SHIFT_KEYS)) {
        engine.reset();
        engine.handleKeyDown(code, true);
        expect(engine.text).toBe(char);
      }
    });

    it('produces pulli when KeyF is pressed directly', () => {
      engine.handleKeyDown('KeyF');
      expect(engine.text).toBe('\u0BCD');
    });

    it('produces space on Space key', () => {
      engine.handleKeyDown('Space');
      expect(engine.text).toBe(' ');
    });
  });

  describe('2. Rule 1: Consonant + Vowel Key (not அ) -> Consonant + Matra', () => {
    it('combines k (ம) + g (எ) -> மெ (KeyK + KeyG)', () => {
      engine.handleKeyDown('KeyK'); // ம
      engine.handleKeyDown('KeyG'); // எ -> ெ
      expect(engine.text).toBe('மெ');
      expect(engine.physicalKeystrokes).toBe(2);
    });

    it('combines h (க) + s (இ) -> கி (KeyH + KeyS)', () => {
      engine.handleKeyDown('KeyH'); // க
      engine.handleKeyDown('KeyS'); // இ -> ி
      expect(engine.text).toBe('கி');
    });

    it('combines l (த) + q (ஆ) -> தா (KeyL + KeyQ)', () => {
      engine.handleKeyDown('KeyL'); // த
      engine.handleKeyDown('KeyQ'); // ஆ -> ா
      expect(engine.text).toBe('தா');
    });

    it('combines j (ப) + w (ஈ) -> பீ (KeyJ + KeyW)', () => {
      engine.handleKeyDown('KeyJ'); // ப
      engine.handleKeyDown('KeyW'); // ஈ -> ீ
      expect(engine.text).toBe('பீ');
    });

    it('combines o (ட) + d (உ) -> டு (KeyO + KeyD)', () => {
      engine.handleKeyDown('KeyO'); // ட
      engine.handleKeyDown('KeyD'); // உ -> ு
      expect(engine.text).toBe('டு');
    });

    it('combines [ (ச) + r (ஐ) -> சை (BracketLeft + KeyR)', () => {
      engine.handleKeyDown('BracketLeft'); // ச
      engine.handleKeyDown('KeyR');        // ஐ -> ை
      expect(engine.text).toBe('சை');
    });

    it('combines h (க) + x (ஓ) -> கோ (KeyH + KeyX)', () => {
      engine.handleKeyDown('KeyH'); // க
      engine.handleKeyDown('KeyX'); // ஓ -> ோ
      expect(engine.text).toBe('கோ');
    });

    it('combines h (க) + z (ஔ) -> கௌ (KeyH + KeyZ)', () => {
      engine.handleKeyDown('KeyH'); // க
      engine.handleKeyDown('KeyZ'); // ஔ -> ௌ
      expect(engine.text).toBe('கௌ');
    });
  });

  describe('3. Rule 2: Consonant + a (அ) -> Consonant unchanged', () => {
    it('leaves consonant unchanged: k (ம) + a (அ) -> ம', () => {
      engine.handleKeyDown('KeyK'); // ம
      engine.handleKeyDown('KeyA'); // அ
      expect(engine.text).toBe('ம');
      expect(engine.physicalKeystrokes).toBe(2);
    });

    it('subsequent vowel after Rule 2 produces independent vowel: k + a + a -> மஅ', () => {
      engine.handleKeyDown('KeyK'); // ம
      engine.handleKeyDown('KeyA'); // completes 'ம'
      engine.handleKeyDown('KeyA'); // independent 'அ'
      expect(engine.text).toBe('மஅ');
    });
  });

  describe('4. Rule 3: Consonant + f (்) -> Consonant + Pulli', () => {
    it('produces mei: h (க) + f (்) -> க்', () => {
      engine.handleKeyDown('KeyH');
      engine.handleKeyDown('KeyF');
      expect(engine.text).toBe('க்');
      expect(engine.physicalKeystrokes).toBe(2);
    });

    it('produces mei: k (ம) + f (்) -> ம்', () => {
      engine.handleKeyDown('KeyK');
      engine.handleKeyDown('KeyF');
      expect(engine.text).toBe('ம்');
    });
  });

  describe('5. Rule 4: Repeated Consonant -> Pulli on first', () => {
    it('produces double consonant: h + h -> க்க', () => {
      engine.handleKeyDown('KeyH'); // க
      engine.handleKeyDown('KeyH'); // க -> க்க
      expect(engine.text).toBe('க்க');
      expect(engine.physicalKeystrokes).toBe(2);
    });

    it('produces double consonant: l + l -> த்த', () => {
      engine.handleKeyDown('KeyL'); // த
      engine.handleKeyDown('KeyL'); // த -> த்த
      expect(engine.text).toBe('த்த');
    });

    it('produces double consonant: j + j -> ப்ப', () => {
      engine.handleKeyDown('KeyJ'); // ப
      engine.handleKeyDown('KeyJ'); // ப -> ப்ப
      expect(engine.text).toBe('ப்ப');
    });
  });

  describe('6. Rule 5: Mellinam + Vallinam Pair Auto-Pulli', () => {
    it('b (ங) + h (க) -> ங்க', () => {
      engine.handleKeyDown('KeyB'); // ங
      engine.handleKeyDown('KeyH'); // க
      expect(engine.text).toBe('ங்க');
      expect(engine.physicalKeystrokes).toBe(2);
    });

    it('] (ஞ) + [ (ச) -> ஞ்ச', () => {
      engine.handleKeyDown('BracketRight'); // ஞ
      engine.handleKeyDown('BracketLeft');  // ச
      expect(engine.text).toBe('ஞ்ச');
    });

    it('p (ண) + o (ட) -> ண்ட', () => {
      engine.handleKeyDown('KeyP'); // ண
      engine.handleKeyDown('KeyO'); // ட
      expect(engine.text).toBe('ண்ட');
    });

    it('; (ந) + l (த) -> ந்த', () => {
      engine.handleKeyDown('Semicolon'); // ந
      engine.handleKeyDown('KeyL');      // த
      expect(engine.text).toBe('ந்த');
    });

    it('k (ம) + j (ப) -> ம்ப', () => {
      engine.handleKeyDown('KeyK'); // ம
      engine.handleKeyDown('KeyJ'); // ப
      expect(engine.text).toBe('ம்ப');
    });

    it('i (ன) + u (ற) -> ன்ற', () => {
      engine.handleKeyDown('KeyI'); // ன
      engine.handleKeyDown('KeyU'); // ற
      expect(engine.text).toBe('ன்ற');
    });
  });

  describe('7. Rule 7: Vowel after Rule 4/5 output attaches to last consonant', () => {
    it('attaches vowel to Rule 5 pair: b + h + s -> ங்கி', () => {
      engine.handleKeyDown('KeyB'); // ங
      engine.handleKeyDown('KeyH'); // க -> ங்க
      engine.handleKeyDown('KeyS'); // இ -> ங்கி
      expect(engine.text).toBe('ங்கி');
      expect(engine.physicalKeystrokes).toBe(3);
    });

    it('attaches vowel to Rule 5 pair: b + h + q -> ங்கா', () => {
      engine.handleKeyDown('KeyB'); // ங
      engine.handleKeyDown('KeyH'); // க -> ங்க
      engine.handleKeyDown('KeyQ'); // ஆ -> ங்கா
      expect(engine.text).toBe('ங்கா');
      expect(engine.physicalKeystrokes).toBe(3);
    });

    it('attaches vowel to Rule 4 double: h + h + s -> க்கி', () => {
      engine.handleKeyDown('KeyH'); // க
      engine.handleKeyDown('KeyH'); // க -> க்க
      engine.handleKeyDown('KeyS'); // இ -> க்கி
      expect(engine.text).toBe('க்கி');
      expect(engine.physicalKeystrokes).toBe(3);
    });

    it('attaches vowel to Rule 4 double: h + h + q -> க்கா', () => {
      engine.handleKeyDown('KeyH'); // க
      engine.handleKeyDown('KeyH'); // க -> க்க
      engine.handleKeyDown('KeyQ'); // ஆ -> க்கா
      expect(engine.text).toBe('க்கா');
    });

    it('handles inherent vowel a after pair: b + h + a -> ங்க', () => {
      engine.handleKeyDown('KeyB'); // ங
      engine.handleKeyDown('KeyH'); // க -> ங்க
      engine.handleKeyDown('KeyA'); // அ -> remains ங்க
      expect(engine.text).toBe('ங்க');
    });
  });

  describe('8. Rule 8: 3+ Identical Consonant Presses (e-Kalappai / NHM standard)', () => {
    it('3 presses: h + h + h -> க்கக', () => {
      engine.handleKeyDown('KeyH'); // 1: க
      engine.handleKeyDown('KeyH'); // 2: க்க
      engine.handleKeyDown('KeyH'); // 3: க்கக
      expect(engine.text).toBe('க்கக');
      expect(engine.physicalKeystrokes).toBe(3);
    });

    it('4 presses: h + h + h + h -> க்கக்க', () => {
      engine.handleKeyDown('KeyH'); // 1: க
      engine.handleKeyDown('KeyH'); // 2: க்க
      engine.handleKeyDown('KeyH'); // 3: க்கக
      engine.handleKeyDown('KeyH'); // 4: க்கக்க
      expect(engine.text).toBe('க்கக்க');
      expect(engine.physicalKeystrokes).toBe(4);
    });

    it('vowel after 3 presses attaches to the 3rd consonant: h + h + h + s -> க்ககி', () => {
      engine.handleKeyDown('KeyH'); // 1: க
      engine.handleKeyDown('KeyH'); // 2: க்க
      engine.handleKeyDown('KeyH'); // 3: க்கக
      engine.handleKeyDown('KeyS'); // இ -> க்ககி
      expect(engine.text).toBe('க்ககி');
    });
  });

  describe('9. Reversible Backspace Undo Stack', () => {
    it('reverses normal consonant and vowel inputs', () => {
      engine.handleKeyDown('KeyA'); // அ
      expect(engine.text).toBe('அ');

      engine.handleKeyDown('Backspace');
      expect(engine.text).toBe('');
    });

    it('reverses Rule 1 composition: k + g -> மெ; backspace -> ம; backspace -> empty', () => {
      engine.handleKeyDown('KeyK'); // ம
      expect(engine.text).toBe('ம');

      engine.handleKeyDown('KeyG'); // மெ
      expect(engine.text).toBe('மெ');

      engine.handleKeyDown('Backspace');
      expect(engine.text).toBe('ம');

      engine.handleKeyDown('Backspace');
      expect(engine.text).toBe('');
    });

    it('reverses Rule 4 double consonant: h + h -> க்க; backspace -> க; backspace -> empty', () => {
      engine.handleKeyDown('KeyH'); // க
      engine.handleKeyDown('KeyH'); // க்க
      expect(engine.text).toBe('க்க');

      engine.handleKeyDown('Backspace');
      expect(engine.text).toBe('க');

      engine.handleKeyDown('Backspace');
      expect(engine.text).toBe('');
    });

    it('reverses Rule 5 pair auto-pulli: b + h -> ங்க; backspace -> ங; backspace -> empty', () => {
      engine.handleKeyDown('KeyB'); // ங
      engine.handleKeyDown('KeyH'); // ங்க
      expect(engine.text).toBe('ங்க');

      engine.handleKeyDown('Backspace');
      expect(engine.text).toBe('ங');

      engine.handleKeyDown('Backspace');
      expect(engine.text).toBe('');
    });

    it('reverses Rule 7 composed pair: b + h + s -> ங்கி; backspace -> ங்க; backspace -> ங', () => {
      engine.handleKeyDown('KeyB'); // ங
      engine.handleKeyDown('KeyH'); // ங்க
      engine.handleKeyDown('KeyS'); // ங்கி
      expect(engine.text).toBe('ங்கி');

      engine.handleKeyDown('Backspace');
      expect(engine.text).toBe('ங்க');

      engine.handleKeyDown('Backspace');
      expect(engine.text).toBe('ங');

      engine.handleKeyDown('Backspace');
      expect(engine.text).toBe('');
    });
  });

  describe('10. Prefix-Aware Validation Helper', () => {
    it('correctly identifies intermediate cluster prefixes', () => {
      expect(Tamil99Engine.isPrefixMatch('க', 'கெ')).toBe(true);
      expect(Tamil99Engine.isPrefixMatch('கெ', 'கெ')).toBe(true);
      expect(Tamil99Engine.isPrefixMatch('ங்', 'ங்க')).toBe(true);
      expect(Tamil99Engine.isPrefixMatch('ங்க', 'ங்கா')).toBe(true);
      expect(Tamil99Engine.isPrefixMatch('கி', 'கெ')).toBe(false);
      expect(Tamil99Engine.isPrefixMatch('ப', 'த')).toBe(false);
    });

    it('returns true for empty string or matching prefix of whole word', () => {
      expect(Tamil99Engine.isPrefixMatch('', 'வணக்கம்')).toBe(true);
      expect(Tamil99Engine.isPrefixMatch('வ', 'வணக்கம்')).toBe(true);
      expect(Tamil99Engine.isPrefixMatch('வண', 'வணக்கம்')).toBe(true);
      expect(Tamil99Engine.isPrefixMatch('வணக்', 'வணக்கம்')).toBe(true);
      expect(Tamil99Engine.isPrefixMatch('வணக்கம்', 'வணக்கம்')).toBe(true);
      expect(Tamil99Engine.isPrefixMatch('வணக்கப', 'வணக்கம்')).toBe(false);
    });
  });

  describe('11. Full Word Typing Sequences', () => {
    it('types "வணக்கம்" correctly: v + a + p + a + h + h + a + k + f', () => {
      // வ (v) + a (அ -> inherent)
      engine.handleKeyDown('KeyV');
      engine.handleKeyDown('KeyA');
      expect(engine.text).toBe('வ');

      // ண (p) + a (அ -> inherent)
      engine.handleKeyDown('KeyP');
      engine.handleKeyDown('KeyA');
      expect(engine.text).toBe('வண');

      // க்க (h + h -> rule 4) + a (அ -> inherent)
      engine.handleKeyDown('KeyH');
      engine.handleKeyDown('KeyH');
      expect(engine.text).toBe('வணக்க');

      // ம் (k + f -> rule 3)
      engine.handleKeyDown('KeyK');
      engine.handleKeyDown('KeyF');
      expect(engine.text).toBe('வணக்கம்');
    });

    it('types "தமிழ்" correctly: l + a + k + s + / + a', () => {
      // த (l) + a
      engine.handleKeyDown('KeyL');
      engine.handleKeyDown('KeyA');
      expect(engine.text).toBe('த');

      // மி (k + s)
      engine.handleKeyDown('KeyK');
      engine.handleKeyDown('KeyS');
      expect(engine.text).toBe('தமி');

      // ழ் (/ + f)
      engine.handleKeyDown('Slash');
      engine.handleKeyDown('KeyF');
      expect(engine.text).toBe('தமிழ்');
    });
  });

  describe('12. Tamil Grapheme Segmentation (Intl.Segmenter Verification)', () => {
    const segmenter = new Intl.Segmenter('ta', { granularity: 'grapheme' });
    const split = (str: string) => [...segmenter.segment(str)].map(s => s.segment);

    it('correctly segments single uyirmei and grantha clusters', () => {
      expect(split('கெ')).toEqual(['கெ']);
      expect(split('கா')).toEqual(['கா']);
      expect(split('க்')).toEqual(['க்']);
      expect(split('ஸ்ரீ')).toEqual(['ஸ்', 'ரீ']);
      expect(split('க்ஷ')).toEqual(['க்', 'ஷ']);
    });
  });

  describe('13. Intelligent Next Keystroke Guidance (tamil99KeyGuide)', () => {
    it('guides Space correctly with thumb finger', () => {
      const guidance = getNextTamil99Keystroke('அ இ', 'அ');
      expect(guidance).not.toBeNull();
      expect(guidance?.code).toBe('Space');
      expect(guidance?.finger).toBe('thumb');
      expect(guidance?.requiresShift).toBe(false);
    });

    it('guides independent vowels', () => {
      const guidance = getNextTamil99Keystroke('அ இ', '');
      expect(guidance?.code).toBe('KeyA');
      expect(guidance?.finger).toBe('left-pinky');
    });

    it('guides Step 1 and Step 2 of an Uyirmei cluster: கி', () => {
      // Step 1: Nothing typed yet -> expect consonant 'க' (KeyH, right-index)
      const step1 = getNextTamil99Keystroke('கி', '');
      expect(step1?.code).toBe('KeyH');
      expect(step1?.finger).toBe('right-index');
      expect(step1?.isInProgressCluster).toBe(false);

      // Step 2: Consonant 'க' already typed -> expect vowel 'இ' (KeyS, left-ring)
      const step2 = getNextTamil99Keystroke('கி', 'க');
      expect(step2?.code).toBe('KeyS');
      expect(step2?.finger).toBe('left-ring');
      expect(step2?.isInProgressCluster).toBe(true);
    });

    it('guides Step 1 and Step 2 of a Mei cluster: க்', () => {
      // Step 1: Expect consonant 'க'
      const step1 = getNextTamil99Keystroke('க்', '');
      expect(step1?.code).toBe('KeyH');

      // Step 2: Expect pulli 'KeyF' (left-index)
      const step2 = getNextTamil99Keystroke('க்', 'க');
      expect(step2?.code).toBe('KeyF');
      expect(step2?.finger).toBe('left-index');
    });

    it('guides Shift layer characters: ஃ', () => {
      const guidance = getNextTamil99Keystroke('ஃ', '');
      expect(guidance?.code).toBe('KeyF');
      expect(guidance?.requiresShift).toBe(true);
    });

    it('guides punctuation characters ?, !, and ,', () => {
      const qGuidance = getNextTamil99Keystroke('?', '');
      expect(qGuidance?.code).toBe('Slash');
      expect(qGuidance?.requiresShift).toBe(true);

      const bangGuidance = getNextTamil99Keystroke('!', '');
      expect(bangGuidance?.code).toBe('Digit1');
      expect(bangGuidance?.requiresShift).toBe(true);

      const commaGuidance = getNextTamil99Keystroke(',', '');
      expect(commaGuidance?.code).toBe('Comma');
      expect(commaGuidance?.requiresShift).toBe(false);
    });
  });

  describe('14. Punctuation & Shift Symbols Typing', () => {
    it('types question mark (?) with Shift + Slash', () => {
      const result = engine.handleKeyDown('Slash', true);
      expect(result.changed).toBe(true);
      expect(engine.text).toBe('?');
      expect(engine.physicalKeystrokes).toBe(1);
    });

    it('types exclamation mark (!) with Shift + Digit1', () => {
      const result = engine.handleKeyDown('Digit1', true);
      expect(result.changed).toBe(true);
      expect(engine.text).toBe('!');
      expect(engine.physicalKeystrokes).toBe(1);
    });

    it('types comma (,) with Comma key', () => {
      const result = engine.handleKeyDown('Comma', false);
      expect(result.changed).toBe(true);
      expect(engine.text).toBe(',');
      expect(engine.physicalKeystrokes).toBe(1);
    });

    it('types period (.), colon (:), and double quotes (")', () => {
      engine.handleKeyDown('Period', false);
      expect(engine.text).toBe('.');

      engine.reset();
      engine.handleKeyDown('Semicolon', true);
      expect(engine.text).toBe(':');

      engine.reset();
      engine.handleKeyDown('Quote', true);
      expect(engine.text).toBe('"');
    });

    it('handles direct literal input for ?, !, and ,', () => {
      engine.handleKeyDown('?');
      expect(engine.text).toBe('?');

      engine.reset();
      engine.handleKeyDown('!');
      expect(engine.text).toBe('!');

      engine.reset();
      engine.handleKeyDown(',');
      expect(engine.text).toBe(',');
    });

    it('reversibly undoes typed punctuation on Backspace', () => {
      engine.handleKeyDown('Slash', true); // '?'
      expect(engine.text).toBe('?');

      const undo = engine.handleBackspace();
      expect(undo.changed).toBe(true);
      expect(engine.text).toBe('');
      expect(engine.physicalKeystrokes).toBe(0);
    });

    it('correctly appends punctuation after Tamil consonant composition', () => {
      // Type க (KeyH) then ? (Shift + Slash)
      engine.handleKeyDown('KeyH');
      expect(engine.text).toBe('க');

      engine.handleKeyDown('Slash', true);
      expect(engine.text).toBe('க?');

      // Backspace should remove ? first, leaving க
      engine.handleBackspace();
      expect(engine.text).toBe('க');
    });
  });

  describe('13. Multi-Keystroke Compound Progress (ம -> ம+் -> ம்)', () => {
    it('correctly tracks in-progress compound states for அம்மா', () => {
      const targetClusters = splitGraphemes('அம்மா'); // ['அ', 'ம்', 'மா']

      // Initial state
      const s0 = getClusterProgress(targetClusters, '');
      expect(s0.completedCount).toBe(0);
      expect(s0.inProgressIndex).toBeNull();
      expect(s0.activeClusterIndex).toBe(0);

      // Typed 'அ'
      const s1 = getClusterProgress(targetClusters, 'அ');
      expect(s1.completedCount).toBe(1);
      expect(s1.inProgressIndex).toBeNull();
      expect(s1.activeClusterIndex).toBe(1);

      // Typed 'அம' (Step 1 of ம்: base consonant entered)
      const s2 = getClusterProgress(targetClusters, 'அம');
      expect(s2.completedCount).toBe(1);
      expect(s2.inProgressIndex).toBe(1); // 'ம்' is in-progress (1 of 2 keys)!
      expect(s2.activeClusterIndex).toBe(1);

      // Typed 'அம்' (Step 2 of ம்: pulli entered -> completed!)
      const s3 = getClusterProgress(targetClusters, 'அம்');
      expect(s3.completedCount).toBe(2);
      expect(s3.inProgressIndex).toBeNull();
      expect(s3.activeClusterIndex).toBe(2);

      // Typed 'அம்ம' (Step 1 of மா: base consonant entered)
      const s4 = getClusterProgress(targetClusters, 'அம்ம');
      expect(s4.completedCount).toBe(2);
      expect(s4.inProgressIndex).toBe(2); // 'மா' is in-progress (1 of 2 keys)!
      expect(s4.activeClusterIndex).toBe(2);

      // Typed 'அம்மா' (Step 2 of மா: matra entered -> fully completed!)
      const s5 = getClusterProgress(targetClusters, 'அம்மா');
      expect(s5.completedCount).toBe(3);
      expect(s5.inProgressIndex).toBeNull();
      expect(s5.activeClusterIndex).toBe(3);
    });
  });

  describe('14. Stop-on-error recovery without Backspace (revertLastKeystroke)', () => {
    it('reverts a wrong keystroke and preserves compound composition state for the next correct key', () => {
      const inputEngine = new InputEngine(tamil99Layout);
      const target = 'அம்மா';
      const changes: string[] = [];

      inputEngine.onTextChange = (text) => {
        if (!Tamil99Engine.isPrefixMatch(text, target)) {
          inputEngine.revertLastKeystroke();
          return;
        }
        changes.push(text);
      };

      const press = (code: string, key: string) =>
        inputEngine.handleKeyDown({
          code,
          key,
          shiftKey: false,
          ctrlKey: false,
          metaKey: false,
          altKey: false,
          preventDefault: () => {},
        } as unknown as KeyboardEvent);

      press('KeyA', 'a'); // அ
      press('KeyK', 'k'); // ம (in-progress for ம்)
      press('KeyH', 'h'); // wrong key (க) -> reverted silently, composition state stays on ம
      expect(inputEngine.text).toBe('அம');

      press('KeyF', 'f'); // correct pulli (்) -> completes ம் without needing Backspace!
      expect(inputEngine.text).toBe('அம்');
      expect(changes).toEqual(['அ', 'அம', 'அம்']);
    });
  });
});
