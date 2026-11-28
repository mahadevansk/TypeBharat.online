# TypeBharat — Complete Typing Workspace UI Redesign Specification

> **Version:** 1.0
> **Date:** 2026-11-23
> **Status:** Implementation Spec

---

## 1. Objective

Redesign the existing TypeBharat typing practice interface to provide a professional, modern touch-typing experience.

The current implementation displays the exercise text in a single horizontal line inside a large typing box. The virtual keyboard is positioned below the visible working area and is not sufficiently visible to users.

This is not the desired experience.

We need to transform the existing typing practice page into a proper typing workspace consisting of:

1. A multi-line typing passage area.
2. An active character indicator.
3. Real-time typing feedback.
4. Automatic upward text movement.
5. A scrollable paragraph reading and typing area.
6. A clearly visible virtual keyboard.
7. Finger-position and hand-placement guidance.
8. Live typing statistics.

### Reference Layout

The target layout follows the standard QWERTY English keyboard typing tutor pattern:

- Multi-line passage displayed at the top in a fixed-height container.
- Each character has a distinct visual state (untyped, correct, error, active cursor).
- Completed lines scroll upward and disappear from view.
- A full-size virtual keyboard is positioned directly below the passage.
- Semi-transparent hand illustrations overlay the keyboard to show correct finger placement.
- The active key is highlighted in blue or a contrasting colour.
- WPM and accuracy stats appear above the keyboard in a compact bar.

TypeBharat adapts this pattern for Tamil99 keyboard layout and Indian script typography.

**IMPORTANT:** This is an original TypeBharat interface inspired by standard typing tutor usability patterns. It is not a clone of any third-party product.

---

## 2. First — Audit the Existing Implementation

Before modifying code:

- Inspect the existing typing practice page and all related components.
- Identify the current typing engine and character validation logic.
- Understand how lesson content is loaded.
- Identify the keyboard rendering component.
- Understand how Tamil 99 key mappings are implemented.
- Identify the existing hand/finger visualization.
- Inspect the current statistics calculation.
- Understand how keyboard highlighting is triggered.
- Identify existing responsive styles and layout containers.

Reuse existing functionality wherever possible.

Do not introduce another typing engine or duplicate the existing keyboard mapping logic.

Do not break:
- Tamil 99 keyboard mapping.
- Physical keyboard input.
- Virtual keyboard interactions.
- Character validation.
- Lesson progression.
- Accuracy calculation.
- WPM calculation.
- Sound effects.
- Keyboard settings.
- Lesson completion.
- Existing language and lesson configurations.

The primary objective is a UI and typing-experience improvement, not a rewrite of the application.

---

## 3. Target Workspace Layout

Reorganize the typing practice page into the following vertical structure:

### Section A — Lesson Header

Keep a compact header containing:

- Back to lessons.
- Current lesson title.
- Selected keyboard layout (Tamil 99).
- Current language.
- Learning / Practice / Test tabs, if already supported.

Do not allow the header to consume excessive vertical space.

### Section B — Typing Passage Area

This is the most important part of the redesign.

Replace the existing single-line character display with a multi-line passage display.

Expected behaviour:

- Display the lesson text as multiple naturally wrapped lines.
- Maintain readable spacing between lines.
- Use a sufficiently large and comfortable font.
- Preserve proper Tamil Unicode rendering.
- Display spaces and punctuation correctly.
- Highlight the currently expected character.
- Show correctly typed characters in a distinct colour.
- Show incorrectly typed characters in an error colour.
- Keep untyped characters visually neutral.

The current character should have a clear visual indicator, such as an underline or highlighted background.

The typing passage must use the actual lesson content, not separately generated display text.

The rendered passage and typing engine must always refer to the same underlying character sequence.

### Section C — Automatic Upward Text Movement

Implement a proper typing progression animation.

Expected behaviour:

1. The user starts typing the lesson.
2. Characters are progressively marked as completed.
3. When the current line is completed, the passage moves upwards.
4. The completed line gradually leaves the visible typing area.
5. The next line becomes the active typing line.
6. The current typing position remains comfortably visible.

The movement should feel similar to professional typing practice applications.

Do not move the entire page.

Only the typing passage container should scroll.

Use smooth scrolling or a controlled CSS transform where appropriate.

Avoid excessive animation that could distract users.

### Section D — Paragraph Support

The typing engine must support both short exercises and long paragraphs.

For short lessons:

- Display approximately 3–5 lines at a time, depending on screen size.
- Automatically move completed lines upwards.
- Keep the current typing line visible.
- Let older lines disappear naturally from the visible viewport.

For paragraph-based lessons:

- Render the complete paragraph with natural line wrapping.
- Use a vertically scrollable passage container.
- Automatically scroll as the user progresses.
- Keep the current typing position visible.
- Allow users to manually scroll through the passage when needed.
- Avoid jumping to the top when the user types the next character.

Important: Manual scrolling must not interfere with typing position tracking.

The scroll position should be managed carefully so that automatic scrolling resumes smoothly when necessary.

### Section E — Virtual Keyboard

The virtual keyboard must be positioned directly below the typing passage.

It should be clearly visible without requiring users to scroll the entire webpage.

Requirements:

- Use the existing keyboard layout implementation.
- Maintain accurate Tamil 99 key mappings.
- Render the appropriate keyboard according to the selected language and layout.
- Highlight the next expected physical key.
- Provide visual feedback when a key is pressed.
- Keep the keyboard proportions realistic.
- Make the keys large enough to read.
- Clearly distinguish primary keys, modifier keys and special keys.
- Maintain consistent spacing between keys.

The keyboard should occupy an appropriate portion of the available screen width.

Do not stretch keys disproportionately.

Do not create a generic keyboard if an existing reusable keyboard component is available.

### Section F — Hand and Finger Guidance

Reuse the existing hand visualization if available.

Position the hand illustration over the keyboard with appropriate transparency.

Requirements:

- Both hands should be visible.
- Fingers should align correctly with their respective keyboard keys.
- Highlight the finger responsible for the next key.
- Provide clear visual guidance for beginners.
- Avoid excessive opacity that makes keyboard labels difficult to read.

The hand illustration must be responsive and must not interfere with keyboard interaction.

If the current hand-position implementation is inaccurate, audit it before changing the positioning.

---

## 4. Keyboard Highlighting Behaviour

The keyboard must respond dynamically to the next expected character.

Example:

If the next expected physical key is J:

- Highlight J on the virtual keyboard.
- Highlight the corresponding finger in the hand visualization.
- Update the highlight immediately after the user types the expected character.

If the user types an incorrect character:

- Show the error in the typing passage.
- Provide appropriate keyboard feedback.
- Do not advance the typing position unless the existing lesson rules explicitly allow it.

The keyboard highlighting must be driven by the existing Tamil 99 key-mapping engine.

Do not assume that the displayed Tamil character is identical to the physical keyboard key.

This distinction is particularly important for Tamil 99.

---

## 5. Statistics and Controls

Retain the existing statistics:

- WPM.
- Accuracy.
- Progress.
- Reset / Restart.

Improve their positioning.

The statistics should appear in a compact panel below the typing passage or in an appropriate responsive position.

Avoid allowing statistics to consume more space than the actual typing area.

Update the statistics in real time using the existing calculation logic.

---

## 6. Responsive Layout

The complete typing workspace should be designed for:

- Desktop computers.
- Laptops.
- Tablets.
- Smaller screens.

Desktop:

- Typing passage at the top.
- Virtual keyboard directly below.
- Statistics in a compact section.
- Avoid unnecessary page scrolling during normal short lessons.

Laptop:

- Prioritize passage visibility and keyboard visibility.
- Reduce unnecessary header and panel spacing.
- Ensure the keyboard does not get pushed below the initial viewport.

Tablet:

- Scale keyboard dimensions proportionally.
- Maintain readable passage text.
- Avoid horizontal overflow.

Mobile:

- Adapt the keyboard to the available width.
- Do not make keys unusably small.
- Maintain proper passage wrapping.
- Preserve physical keyboard functionality where supported.

Use responsive CSS rather than fixed desktop dimensions.

---

## 7. Visual Design

Preserve TypeBharat's existing visual identity.

The current dark navy background, blue accents, orange highlights and Tamil typography can be retained.

However, improve the hierarchy and spacing.

Design principles:

- Clean and distraction-free interface.
- Strong visual distinction between typing passage and keyboard.
- Readable Tamil text.
- Consistent border radius.
- Subtle borders and shadows.
- Clear active-character highlighting.
- Professional keyboard appearance.
- Minimal unnecessary cards and containers.

The typing passage must become the primary visual element.

The keyboard must be the second most prominent element.

Do not make the statistics panel visually dominant.

---

## 8. Technical Implementation Requirements

Implement this using the existing project architecture and conventions.

Prefer reusable components where appropriate.

Suggested component responsibilities:

- TypingWorkspace
- TypingPassage
- TypingLine
- CharacterRenderer
- VirtualKeyboard (existing)
- HandPositionGuide (existing)
- TypingStatistics

These are suggested responsibilities, not mandatory new components. Reuse existing components wherever appropriate.

Separate the following responsibilities:

1. Typing engine state.
2. Lesson content.
3. Character rendering.
4. Passage scrolling.
5. Keyboard highlighting.
6. Statistics.

Avoid placing all functionality inside one large React component.

Use the existing state management approach.

Avoid unnecessary re-renders for every character typed, especially when rendering long paragraphs.

Use stable keys and efficient rendering strategies.

Ensure that scrolling and animation do not interfere with keyboard event processing.

Handle Tamil Unicode correctly. Do not split grapheme clusters incorrectly when rendering or validating Tamil characters.

Preserve the original character sequence and all existing input validation rules.

---

## 9. Acceptance Criteria

The implementation is considered complete only when the following conditions are met:

1. The typing passage displays multiple lines rather than a single horizontal line.
2. The current character is clearly highlighted.
3. Correct and incorrect characters have distinct visual states.
4. Completed lines move upwards automatically.
5. Old lines disappear from the visible passage area.
6. Long paragraphs support vertical scrolling.
7. Automatic scrolling keeps the current typing position visible.
8. The virtual keyboard is clearly visible below the passage.
9. The next expected key is highlighted correctly.
10. Hand and finger guidance works correctly.
11. Tamil 99 mappings remain accurate.
12. Existing lesson progression and statistics continue working.
13. The page works at common laptop and desktop resolutions.
14. No horizontal overflow or unwanted page scrolling occurs during normal short lessons.
15. Existing sound, settings and reset functionality remain intact.

---

## 10. Implementation Phases

### Phase 1 — Audit

Audit existing implementation and document reusable components.

### Phase 2 — Layout Redesign

Redesign the overall typing workspace layout structure.

### Phase 3 — Multi-Line Passage

Implement multi-line passage rendering and active-character highlighting.

### Phase 4 — Auto-Scroll

Implement upward movement and paragraph scrolling.

### Phase 5 — Keyboard Repositioning

Reposition and improve the virtual keyboard visibility.

### Phase 6 — Hand Guidance

Integrate hand and finger guidance.

### Phase 7 — Responsive Behaviour

Implement responsive behaviour for all screen sizes.

### Phase 8 — Regression Testing

Test existing Tamil 99 functionality and regression scenarios.

---

## 11. Existing Codebase Components (Audit Summary)

### Reusable — Do Not Modify

| Component | File | Purpose |
|---|---|---|
| `useInputEngine` | `features/typing-engine/hooks/useInputEngine.ts` | React hook wrapping InputEngine with prefix validation, WPM, accuracy |
| `InputEngine` | `features/typing-engine/engine/InputEngine.ts` | Core in-browser IME, delegates Tamil99 to Tamil99Engine |
| `Tamil99Engine` | `features/typing-engine/tamil99/Tamil99Engine.ts` | Tamil99 composition rules 1-8, keystroke history stack |
| `splitGraphemes` | `features/typing-engine/utils/scriptUtils.ts` | Intl.Segmenter-based grapheme cluster splitting |
| `calculateAccuracy` | `features/typing-engine/utils/scriptUtils.ts` | Grapheme-level accuracy calculation |
| `getNextTamil99Keystroke` | `features/typing-engine/tamil99/tamil99KeyGuide.ts` | Next keystroke guidance (code, finger, shift, glyph) |
| `VirtualKeyboard` | `features/keyboard/components/VirtualKeyboard.tsx` | Full keyboard with SVG/Classic modes, settings, beam highlight |
| `Tamil99SvgKeyboard` | `features/keyboard/components/Tamil99SvgKeyboard.tsx` | SVG vector keyboard with rainbow finger zones |
| `OverlaidHands` | `features/keyboard/components/OverlaidHands.tsx` | Hand guidance overlay behind keyboard keys |
| `VKeyboardHandGuidance` | `features/keyboard/components/VKeyboardHandGuidance.tsx` | SVG hand gesture visualization (45+ poses) |
| `LessonResultsModal` | `features/lessons/components/LessonResultsModal.tsx` | Star rating, WPM/accuracy display, retry/continue buttons |
| `CourseMap` | `features/lessons/components/CourseMap.tsx` | 7-unit curriculum progression grid |
| `curriculumData` | `features/curriculum/curriculumData.ts` | Lesson/stage/unit definitions with Tamil99 target text |
| `curriculumProgress` | `features/curriculum/curriculumProgress.ts` | Unlock gating, star recording, progress tracking |
| `keyboardSoundService` | `shared/audio/keyboardSoundService.ts` | Web Audio click synthesis |
| `saveTypingSession` | `shared/lib/supabase.ts` | Supabase + localStorage persistence |

### Primary File to Modify

| Component | File | Purpose |
|---|---|---|
| `LessonPlayer` | `features/lessons/components/LessonPlayer.tsx` | Main typing workspace — passage display, keyboard integration, stats HUD |

---

## 12. Reference Images

### Image 1 — Standard QWERTY Typing Tutor Layout
Multi-line text passage (j/f exercise) displayed above a full keyboard with hand overlay. Active key (J) highlighted in blue. Hands are semi-transparent behind the keys.

### Image 2 — Passage with Keyboard and Hands
Fixed-height passage area showing 4 lines of English text. Keyboard below with multiple keys highlighted (T, F, C, B highlighted blue; Shift highlighted blue-green). Hands overlaid on keyboard. Text at bottom: "The visible passage maintains a fixed height. As the user completes lines, they move upwards and disappear."

### Image 3 — Current TypeBharat UI (Before)
Dark navy background. Single horizontal line of Tamil characters in a large box with orange dashed border. Virtual keyboard is completely below the viewport. Stats and next-key guidance occupy significant vertical space.
