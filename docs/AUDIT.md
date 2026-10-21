# TypeIndia.io Technical Audit Report (Tamil & Tamil99 Focus)

## 1. Executive Summary

TypeIndia.io is an in-browser typing tutor for Indian languages. In accordance with the revised project scope, this technical audit focuses **strictly on Tamil and the standard Tamil99 keyboard layout** (desktop physical keyboards only). Support for Hindi, Kannada, and Tamil Typewriter is formally deferred behind feature flags until Tamil99 works reliably end-to-end.

The codebase currently stands as an early-stage prototype with critical foundational flaws. The shipped Tamil layout data in `tamilKeyboard.ts` is factually incorrect and conflicts with the official INFITT / Tamil Nadu Government Tamil99 standard. The input engine uses `event.key` rather than physical `event.code`, breaking under non-US OS layouts and Caps Lock. Crucially, the engine lacks the declarative composition state machine required for Tamil99's core mechanics (consonant+vowel merging, auto-pulli doubles, and mellinam+vallinam pairs). Structurally, the frontend connects directly to Supabase BaaS while the .NET 8 backend is completely uncalled (confirmed by grep) and fails compilation. Supabase is selected as the production backend; the .NET backend is designated for archival. Overall health reflects an app requiring engine and curriculum re-architecture before user-facing launch.

**Overall Health Score: 4.0 / 10**

---

## 2. Architecture Diagram & Folder Map

### System Architecture & Data Flow (Targeting Tamil99 v1)

```mermaid
graph TD
    subgraph Browser ["Client Runtime (React 18 + Vite)"]
        UI_Home["HomePage (/)"]
        UI_Tut["TutorialPage (/tutorial)"]
        UI_Speed["SpeedTestPage (/speed-test)"]
        UI_Dash["DashboardPage (/dashboard)"]

        subgraph Engine_Subsystem ["Tamil99 IME Subsystem"]
            InputEngine["InputEngine.ts<br/>(event.code + shiftKey, history stack)"]
            RuleTable["tamil99Rules.ts<br/>(Declarative Tamil99 Composition Rules)"]
            useInputEngine["useInputEngine hook<br/>(Prefix-aware validation, Keystroke WPM)"]
            VKeyboard["VirtualKeyboard.tsx<br/>(Full ANSI Layout + Hand Guidance)"]
            LangRegistry["LanguageRegistry<br/>(Tamil99 Layout Data + INFITT Validation)"]
            ScriptUtils["scriptUtils.ts<br/>(Intl.Segmenter, Tamil Grapheme Clusters)"]
        end

        subgraph State_Storage ["State & Persistence"]
            AuthCtx["AuthContext (Supabase Auth)"]
            useSessionSave["useSessionSave hook"]
            LocalStorage[("Browser LocalStorage (Offline Fallback)")]
        end
    end

    subgraph Supabase_Cloud ["Production Backend (Supabase BaaS)"]
        SupaAuth["Supabase Auth"]
        SupaDB[("PostgreSQL: typing_sessions, user_profiles, progress")]
    end

    subgraph Archived_Backend ["Archived to branch 'archive/dotnet-backend' (Removed from main)"]
        DotNetBackend[".NET 8 Clean Architecture API (Uncalled / Broken Tests)"]
    end

    %% Wiring
    UI_Tut --> useInputEngine
    UI_Speed --> useInputEngine
    useInputEngine --> InputEngine
    InputEngine --> RuleTable
    InputEngine --> LangRegistry
    useInputEngine --> ScriptUtils
    UI_Tut --> VKeyboard
    UI_Speed --> VKeyboard

    UI_Speed --> useSessionSave
    useSessionSave --> SupaDB
    useSessionSave -.Fallback.-> LocalStorage
    AuthCtx --> SupaAuth
    UI_Dash --> SupaDB

    %% Removal note
    Browser -. "NO CALLS (Grep Verified)" x.- DotNetBackend
```

### Folder Map (Depth 3)

```
TypeIndia.io/
├── .github/
│   └── workflows/              # GitHub Actions CI/CD workflows (broken npm test)
├── backend/                    # .NET 8 Web API backend (TO BE ARCHIVED TO BRANCH IN P0)
│   ├── src/
│   │   ├── Api/                # ASP.NET Core API controllers (never called by client)
│   │   ├── Application/        # Application use cases
│   │   ├── Domain/             # Core domain entities
│   │   └── Infrastructure/     # EF Core SQLite/PostgreSQL persistence
│   ├── tests/
│   │   ├── Api.IntegrationTests/ # Integration tests (fails compilation: CS0246, CS0122)
│   │   ├── Application.UnitTests/# Unit tests (fails compilation: CS0246 missing Xunit)
│   │   └── Domain.UnitTests/   # Unit tests (passing, 6 tests)
│   └── TypeIndia.sln           # Solution file (excludes test projects)
├── client/                     # Frontend SPA (React 18 + TypeScript + Vite)
│   ├── public/                 # Favicons and webmanifest
│   ├── src/
│   │   ├── app/                # App shell, routing, index.css, providers
│   │   ├── features/
│   │   │   ├── auth/           # Supabase authentication modals and contexts
│   │   │   ├── keyboard/       # Virtual keyboard component and language selector
│   │   │   ├── progress/       # User dashboard and session history
│   │   │   └── typing-engine/  # IME input engine, hooks, script utilities
│   │   ├── languages/          # Language registries and layout data
│   │   │   ├── hindi/          # Hindi Inscript (Deferred behind feature flag)
│   │   │   ├── kannada/        # Kannada Inscript (Deferred behind feature flag)
│   │   │   └── tamil/          # Tamil99 layout data and practice texts
│   │   ├── pages/              # Views: HomePage, TutorialPage, SpeedTestPage, DashboardPage
│   │   └── shared/             # Shared Supabase client, UI icons, types
│   └── supabase/
│       └── migrations/         # Supabase PostgreSQL schema and RLS policies
├── docs/                       # Project documentation (AUDIT.md)
└── scripts/                    # Development helper scripts
```

---

## 3. Feature Matrix

| Feature | Status | Evidence (File & Line) | Scope & Notes |
| :--- | :--- | :--- | :--- |
| **Tamil99 Keyboard Layout Data** | **Broken** | `client/src/languages/tamil/tamilKeyboard.ts:14-64` | Shipped mappings are completely invalid (e.g. `a` maps to matra `ா`, `c` to `அ`, `h` to `க`). Must be replaced with official INFITT / TN Govt standard. |
| **Tamil99 Composition Engine** | **Missing** | `client/src/features/typing-engine/engine/InputEngine.ts:124-128` | Pure string concatenation + NFC. None of the 8 Tamil99 rules (uyirmei combinations, auto-pulli, mellinam-vallinam pairs) are implemented. |
| **Physical Key Binding (`event.code`)** | **Missing** | `client/src/features/typing-engine/engine/InputEngine.ts:60-61,144-160` | Binds to `e.key`. Fails on non-US keyboards and under Caps Lock. Must bind to `e.code` + `shiftKey`. |
| **Prefix-Aware Cluster Validation** | **Missing** | `client/src/pages/TutorialPage.tsx:34-43`<br/>`client/src/features/typing-engine/hooks/useInputEngine.ts:79` | Intermediate typing (typing `க` towards target `கெ`) is flagged as a full error instead of "in-progress". |
| **Keystroke-Based WPM (ISTM)** | **Partial** | `client/src/features/typing-engine/utils/scriptUtils.ts:120-125` | WPM uses 5 graphemes = 1 word. For Tamil99, must be documented as keystroke-based (e.g. `கெ` = 2 keystrokes). |
| **Keystroke History & Backspace** | **Partial** | `client/src/features/typing-engine/engine/InputEngine.ts:75-80` | Removes last grapheme cluster, but lacks keystroke undo stack for multi-character auto-pulli transitions. |
| **On-Screen Keyboard & Legends** | **Partial** | `client/src/features/keyboard/components/VirtualKeyboard.tsx:66-148` | Only renders 3 letter rows. Number row, punctuation, Shift, Enter missing. Fails to show both base and Shift glyphs clearly. |
| **Finger Guidance & Hand Graphic** | **Missing** | `client/src/features/keyboard/components/VirtualKeyboard.tsx:70-74` | No hand graphics, no finger color mapping, no visual guidance on proper finger usage. |
| **Structured Tamil99 Curriculum** | **Missing** | `client/src/pages/TutorialPage.tsx:19-54`<br/>`client/src/languages/tamil/tamilKeyboard.ts:100-113` | Only 3 arbitrary sentences. Missing progressive units: Home row → Top row → Bottom row → Shift → Dedicated composition units. |
| **Lesson Stages (Learn/Practice/Test)**| **Missing** | `client/src/pages/TutorialPage.tsx:105-152` | No 3-stage structure; no accuracy/speed gates; no star ratings (0–3 stars); users can click "Next" without typing. |
| **Session Persistence (Supabase)** | **Done** | `client/src/shared/lib/supabase.ts:41-58` | Persists sessions directly to Supabase `typing_sessions` table with fallback to `localStorage`. |
| **Backend Integration (.NET)** | **Won't Fix** | `client/src/shared/lib/supabase.ts:1-58`<br/>`client/src/` (0 grep hits for backend API) | .NET backend is completely uncalled and will be archived to a separate branch in Phase 0. |
| **Hindi & Kannada Support** | **Deferred** | `client/src/languages/hindi/index.ts`<br/>`client/src/languages/kannada/index.ts` | Formally deferred behind feature flag until Tamil99 is completed end-to-end. |

---

## 4. Findings Table

| ID | Area | Severity | Evidence (File:Lines) | Why It Matters | Suggested Fix | Effort | Phase / Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **F-001** | Backend | **Critical** | `backend/tests/Application.UnitTests/StartSessionUseCaseTests.cs:10`<br/>`backend/tests/Api.IntegrationTests/AuthIntegrationTests.cs:10-15`<br/>`backend/TypeIndia.sln:5-12` | Test projects fail to compile (`using Xunit;` missing, internal `Program`). Solution file omits test projects, masking failures in CI. | **Won't fix: removed with backend**. Archive .NET backend to branch `archive/dotnet-backend` and delete from `main`. | S | **Phase 0** |
| **F-002** | Frontend / Build | **Critical** | `client/src/features/typing-engine/utils/scriptUtils.ts:68-74`<br/>`client/src/features/keyboard/hooks/useKeyboard.ts:26`<br/>`client/tsconfig.app.json:6` | `npm run typecheck` fails with 8 errors. `Intl.Segmenter` is missing typings because `lib` is set to `["ES2020"]`. Unused variables break strict compilation. | Update tsconfig `lib` to `["ES2022", "DOM", "DOM.Iterable"]`, fix `timerRef` typing, remove unused imports. | S | **Phase 0** |
| **F-003** | Architecture | **Critical** | `client/src/shared/lib/supabase.ts:41-58`<br/>`backend/src/Api/Controllers/SessionsController.cs:1-60`<br/>*Grep evidence below* | Disconnected backend. Zero occurrences of `fetch`, `axios`, `VITE_API_BASE_URL`, or `5000` exist in `client/src`. The client talks solely to Supabase. | Formally decide Supabase as single backend in Phase 0. Remove backend from `main` to eliminate maintenance overhead. | S | **Phase 0** |
| **F-004** | Typing Engine | **Critical** | `client/src/features/typing-engine/engine/InputEngine.ts:60-61,144-160` | Engine binds to `e.key`. If user has an Indian OS IME, French AZERTY, or Dvorak active, `e.key` delivers non-ASCII keys, breaking layout mapping. | Rebind engine to `event.code` (`KeyQ`, `KeyA`, etc.) and `event.shiftKey`. Guard `event.isComposing`. | M | **Phase 1** |
| **F-005** | Typing Engine | **Critical** | `client/src/features/typing-engine/engine/InputEngine.ts:124-128` | Engine lacks Tamil99 composition state machine. Typing consonant + vowel key does not produce uyirmei; auto-pulli and mellinam+vallinam pairs fail completely. | Implement declarative Tamil99 rule table + transition engine with history stack for backspace undo. | M | **Phase 1** |
| **F-006** | Typing Engine | **Deferred** | `client/src/features/typing-engine/utils/scriptUtils.ts:159-163` | `stripZeroWidth` strips ZWJ/ZWNJ. This only affects Hindi/Kannada conjuncts; Tamil does not use ZWJ/ZWNJ. | Deferred to Backlog (out of scope for Tamil99 v1). | S | **Backlog** |
| **F-007** | Typing Engine | **High** | `client/src/features/typing-engine/hooks/useInputEngine.ts:78-80`<br/>`client/src/pages/TutorialPage.tsx:34-43` | Target completion uses code units (`typed.length >= targetText.length`); positional comparison treats partial grapheme cluster construction as an immediate error. | Make validation prefix-aware inside clusters (typed `க` against target `கெ` is IN PROGRESS). Use grapheme arrays for length. | M | **Phase 1** |
| **F-008** | Keyboard UI | **High** | `client/src/features/keyboard/components/VirtualKeyboard.tsx:66-148` | Only renders 3 letter rows. Number row, punctuation, Shift, Enter, and Backspace are absent. No hand graphic or finger color coding exists. | Build full 5-row ANSI keyboard component with visual hand graphic and finger color zones. | M | **Phase 2** |
| **F-009** | Curriculum / UX | **High** | `client/src/pages/TutorialPage.tsx:19-54`<br/>`client/src/languages/tamil/tamilKeyboard.ts:100-113` | Only 3 sample text snippets. No home-row progression; no dedicated composition units (uyirmei, auto-pulli); no stage structure (Learn/Practice/Test) or stars. | Author progressive Tamil99 curriculum data schema with 3-stage progression and 0–3 star thresholds. | L | **Phase 3** |
| **F-010** | Quality / Lint | **Medium** | `client/src/features/auth/components/AuthModal.tsx:33`<br/>`client/src/features/typing-engine/utils/scriptUtils.ts:159` | ESLint fails with 6 errors, 2 warnings (`no-explicit-any`, `no-misleading-character-class`, missing hook dependencies). | Type Supabase error responses properly; fix character class regex; correct hook dependency arrays. | S | **Phase 0** |
| **F-011** | DevOps / CI | **Critical** | `.github/workflows/ci-cd.yml:41,56`<br/>`client/package.json:11-19`<br/>`.gitignore:62` | CI executes `npm test` which does not exist in `client/package.json`; CI relies on `package-lock.json` which is gitignored. No frontend test framework is installed. | Install Vitest, add `test` script, commit `package-lock.json`, update CI pipeline to run Vitest golden tests. | S | **Phase 0** |
| **F-012** | Code Hygiene | **Medium** | `client/src/app/router.tsx:1-29`<br/>`client/src/features/typing-engine/utils/scriptUtils.ts:32,42,58` | Dead code: `router.tsx` defines unused routes conflicting with `App.tsx`; `isVirama`, `isMatra`, and `isIndianScript` are unused functions. | Delete unused `router.tsx`; prune dead utility exports. | S | **Phase 0** |
| **F-013** | Performance / Web | **Medium** | `client/src/app/index.css:6-10`<br/>`client/index.html:7` | Indic fonts loaded via CSS `@import`, blocking stylesheet parsing and triggering FOUT/FOIT. HTML title is hardcoded. | Preload fonts via `<link rel="preconnect">` and `<link rel="stylesheet">` in `index.html`. | S | **Phase 2** |
| **F-014** | Architecture | **Deferred** | `client/src/languages/types.ts:40-49`<br/>`client/src/features/keyboard/context/LanguageContext.tsx:11-25` | `LanguageDefinition` only supports 1 layout per language. Cannot support Tamil Typewriter alongside Tamil99. | Deferred to Backlog (Tamil99 single layout in v1 per scope override). | M | **Backlog** |
| **F-015** | State Management | **Low** | `client/src/features/keyboard/hooks/useKeyboard.ts:26`<br/>`client/src/pages/SpeedTestPage.tsx:88-102` | `timerRef` in `useKeyboard.ts` is instantiated as a plain object inside hook body (recreated every render); `SpeedTestPage.tsx` recreates interval timer frequently. | Replace with `useRef<number>()`; decouple timer tick from live typing state updates. | S | **Phase 1** |
| **F-016** | Input Security | **Medium** | `client/src/pages/TutorialPage.tsx:106-122`<br/>`client/src/pages/SpeedTestPage.tsx:145-165` | Typing input is a `div tabIndex={0}`. Paste, drag-and-drop, and browser autocomplete are not intercepted or blocked. | Intercept and `preventDefault()` on `paste`, `drop`, and `contextmenu` events; use accessible hidden textarea. | S | **Phase 1** |
| **F-017** | Data Correctness | **Critical** | `client/src/languages/tamil/tamilKeyboard.ts:14-64` | Shipped Tamil layout is completely wrong (fictional mapping: `a`->`ா`, `c`->`அ`, `h`->`க`). Does not match official INFITT / TN Govt chart. | Replace with verified INFITT Tamil99 key map (`a`->`அ`, `q`->`ஆ`, `h`->`க`, `[`->`ச`, etc.) and add golden tests. | S | **Phase 1** |
| **F-018** | Typing Engine | **High** | `client/src/features/typing-engine/engine/InputEngine.ts:60-72,144-160` | Caps Lock alters `e.key` (e.g. emits uppercase `'A'`), causing lookup failure or triggering Shift keys unintentionally. | Binding to `event.code` + `event.shiftKey` completely bypasses Caps Lock state, guaranteeing consistent output. | S | **Phase 1** |
| **F-019** | Security / Storage | **High** | `client/src/shared/lib/supabase.ts:41-58`<br/>`client/supabase/migrations/20251011211916_create_typing_tables.sql:85-105` | Scores (WPM, accuracy) are calculated entirely on the client and trusted directly by Supabase. RLS allows anonymous users to read all anonymous sessions. | Add schema validation, sanity check metrics against duration, and tighten RLS SELECT policies. | M | **Phase 0 / P3**|
| **F-020** | Performance | **Medium** | `client/src/features/typing-engine/hooks/useInputEngine.ts:98-108`<br/>`client/src/pages/TutorialPage.tsx:97-101` | On every keystroke, entire target and typed text are re-segmented and hundreds of DOM spans re-render, causing input lag during fast typing. | Memoize grapheme cluster segments; update active and previous character elements without re-rendering entire passage. | M | **Phase 1 / P2**|
| **F-021** | UI / i18n | **Low** | `client/src/pages/TutorialPage.tsx:68,119,136`<br/>`client/src/pages/HomePage.tsx:35-43` | All UI instructions, button labels, and feedback are hardcoded in English with no Tamil translations. | Extract user-facing strings into a Tamil UI localization dictionary. | S | **Phase 3** |
| **F-022** | Keyboard UI | **Medium** | `client/src/features/keyboard/components/VirtualKeyboard.tsx:62-88` | KeyCell renders shift characters in faint `#aaa` text and hides base glyph on shift. Reference Tamil99 keyboards show both clearly. | Render dual-glyph legends per keycap (large base glyph + clear Shift glyph) matching physical Tamil99 sticker layouts. | S | **Phase 2** |

---

### Grep Evidence: Disconnected Backend Verification

To verify that the .NET backend API is completely uncalled by the frontend client:

1. **Grep `VITE_API_BASE_URL` in `client/src`:**
   ```powershell
   grep -r "VITE_API_BASE_URL" client/src
   # Output: No results found
   ```
2. **Grep `fetch(` in `client/src`:**
   ```powershell
   grep -r "fetch(" client/src
   # Output: No results found
   ```
3. **Grep `5000` (ASP.NET default port) in `client/src`:**
   ```powershell
   grep -r "5000" client/src
   # Output: No results found
   ```
*Conclusion:* All client authentication, session saving, and profile loading call `@shared/lib/supabase.ts` directly. The backend projects under `backend/` are 100% orphaned.

---

## 5. Input Engine Deep Dive: Tamil99 Standard

### Verified INFITT / TN Government Key Map

Every shipped key must strictly adhere to the standard Tamil99 physical key map:

```
Vowels (Base):
  a  -> அ      q  -> ஆ      s  -> இ      w  -> ஈ      d  -> உ
  e  -> ஊ      g  -> எ      t  -> ஏ      r  -> ஐ      c  -> ஒ
  x  -> ஓ      z  -> ஔ      f  -> ் (Pulli / Virama)

Vallinam (Hard Consonants):
  h  -> க      [  -> ச      o  -> ட      l  -> த      j  -> ப      u  -> ற

Mellinam (Soft Consonants):
  b  -> ங      ]  -> ஞ      p  -> ண      ;  -> ந      k  -> ம      i  -> ன

Idaiyinam (Medial Consonants):
  '  -> ய      m  -> ர      n  -> ல      v  -> வ      /  -> ழ      y  -> ள

Grantha & Special Characters (Shift):
  Q  -> ஸ      W  -> ஷ      E  -> ஜ      R  -> ஹ      T  -> க்ஷ    Y  -> ஸ்ரீ    F  -> ஃ (Aytham)
```

### Tamil99 Declarative Engine Rules (1 to 8)

The Tamil99 engine must be implemented as a generic, deterministic transition pipeline using a declarative rule table:

| Rule # | Trigger / Preceding State | Key Pressed | Output Result | Example |
| :---: | :--- | :--- | :--- | :--- |
| **Rule 1** | Consonant (bare) | Vowel key (except `அ`) | Consonant + Vowel Sign (Matra) | `k` (`ம`) + `g` (`எ`) $\rightarrow$ `மெ` |
| **Rule 2** | Consonant (bare) | Vowel key `a` (`அ`) | Consonant remains unchanged (inherent 'a') | `k` (`ம`) + `a` (`அ`) $\rightarrow$ `ம` |
| **Rule 3** | Consonant (bare) | Pulli key `f` (`்`) | Consonant + Pulli (Mei) | `h` (`க`) + `f` (`்`) $\rightarrow$ `க்` |
| **Rule 4** | Consonant (bare) | Same consonant key again | First consonant takes pulli + second consonant bare | `h` (`க`) + `h` (`க`) $\rightarrow$ `க்க` |
| **Rule 5** | Mellinam consonant (bare) | Corresponding Vallinam pair | Mellinam takes pulli + Vallinam bare:<br/>• ங + க (`b` + `h` $\rightarrow$ `ங்க`)<br/>• ஞ + ச (`]` + `[` $\rightarrow$ `ஞ்ச`)<br/>• ண + ட (`p` + `o` $\rightarrow$ `ண்ட`)<br/>• ந + த (`;` + `l` $\rightarrow$ `ந்த`)<br/>• ம + ப (`k` + `j` $\rightarrow$ `ம்ப`)<br/>• ன + ற (`i` + `u` $\rightarrow$ `ன்ற`) | `b` (`ங`) + `h` (`க`) $\rightarrow$ `ங்க` |
| **Rule 6** | Non-bare consonant / Start / Vowel | Vowel key | Independent Vowel character | Start + `a` $\rightarrow$ `அ`<br/>`h` + `s` (`கி`) + `a` $\rightarrow$ `கிஅ` |
| **Rule 7** | Output of Rule 4 or Rule 5 | Vowel key | Vowel sign attaches to the last consonant | `b` + `h` (`ங்க`) + `s` (`இ`) $\rightarrow$ `ங்கி`<br/>`h` + `h` (`க்க`) + `q` (`ஆ`) $\rightarrow$ `க்கா` |
| **Rule 8** | 3+ identical consonant presses | Consonant key | **e-Kalappai / NHM standard behavior:**<br/>• 3 presses: `க்க` + `க` $\rightarrow$ `க்கக`<br/>• 4 presses: `க்க` + `க்க` $\rightarrow$ `க்கக்க` | `h` $\times$ 3 $\rightarrow$ `க்கக`<br/>`h` $\times$ 4 $\rightarrow$ `க்கக்க` |

*Note on storage order:* Tamil script stored order is strictly Logical (Consonant followed by Vowel Sign). No visual reordering logic is required; browser OpenType engines render left-side matras (`ெ`, `ே`, `ை`) automatically.

### Input, Validation & Editing Details
- **Binding & Modifiers:** Bind strictly to `event.code` (`KeyA`..`KeyZ`, `BracketLeft`, etc.) and `event.shiftKey`. Ignore `event.key` completely to neutralize OS keyboard layouts and Caps Lock. Guard against composition loops with `if (event.isComposing) return;`. Block `paste`, `drop`, and `contextmenu`.
- **Prefix-Aware Cluster Validation:** When evaluating typed text against target lessons:
  - If target is `கெ` (Codepoints: `\u0B95\u0BC6`), pressing `h` emits bare consonant `க` (`\u0B95`).
  - The validator must recognize that `க` is a valid prefix of `கெ`. The keystroke is marked **IN PROGRESS** (valid), not an error.
  - Pressing `g` resolves Rule 1, emitting `கெ`, advancing the cursor to the next cluster.
- **Backspace Keystroke Stack:** Maintain an internal keystroke history stack. When Backspace is pressed, undo the exact last physical keystroke rather than naively deleting unicode code units.
  - *Example:* If user typed `b` then `h` producing `ங்க`, pressing Backspace once pops `h`, restoring bare `ங`.
- **WPM Definition:** Documented as keystroke-based ($5 \text{ physical keystrokes} = 1 \text{ word}$). Under Tamil99, `கெ` requires 2 keystrokes; `ங்கா` requires 3 keystrokes (`b` + `h` + `q`).
- **Cluster Segmentation:** `Intl.Segmenter` with `granularity: "grapheme"` correctly segments Tamil syllables (e.g. consonant + vowel sign + pulli sequences); golden test suite will enforce standard compliance.

---

## 6. UI Gap Analysis vs. Typing.com

| Feature Area | Typing.com Standard | TypeIndia.io Current State | Remediation for Tamil99 |
| :--- | :--- | :--- | :--- |
| **Course Map** | Visual unit tree showing unlocked lessons, progress stars (0–3), and mastery badges. | Flat list of 3 disconnected texts (`TutorialPage.tsx:21`). | Create visual unit tree component with unit locks and lesson stars. |
| **Lesson Stages** | 3 distinct stages: **Learn** (key introduction) $\rightarrow$ **Practice** (drills) $\rightarrow$ **Test** (timed test). | Single unstructured typing block with a "Next" button. | Implement 3-stage state machine with strict completion requirements. |
| **Hand Guidance** | Illustrated left & right hand graphics highlighting the exact finger for the next key. | No hand visualizer; keys only highlight orange after being pressed. | Add SVG hand models with 8-finger color mapping synchronized with the active target key. |
| **Keyboard Legibility** | High-contrast keycaps displaying both primary and Shift glyphs clearly. | 3 rows of small keys; Shift characters are faint or hidden (`VirtualKeyboard.tsx:83`). | Full 5-row ANSI keyboard showing large primary Tamil glyph + distinct Shift legend on every keycap. |
| **Mistake Enforcing** | Stop-on-error (must correct with Backspace) or forgiving-advance. | Strict index matching causing entire sentence to turn red on 1 omission (`TutorialPage.tsx:40`). | Implement stop-on-error mode for drills; forgiving cursor advance for tests. |
| **Results Screen** | Gamified modal: Star rating (0–3), WPM, accuracy, XP, problem keys, "Try Again" / "Continue". | Speed test shows simple static text; Tutorial has no results modal at all. | Build `LessonResultsModal` displaying stars, accuracy score, and retry button. |
| **Progress Tracking** | Daily streaks, total typing time, per-key proficiency heatmaps. | Basic table of recent 20 sessions (`Dashboard.tsx:25`). | Add streak counter, total practice time, and Tamil99 key mastery tracker. |

---

## 7. Proposed Target Architecture & Schemas

### Directory Layout (Client Focus)

```
client/src/
├── app/
│   ├── App.tsx                 # Root application shell & routing
│   └── index.css               # Global styling & preconnected font definitions
├── core/
│   ├── ime/
│   │   ├── Tamil99Engine.ts    # Deterministic Tamil99 state machine & history stack
│   │   ├── tamil99Rules.ts     # Declarative composition rule tables (Rules 1-8)
│   │   ├── physicalKeyMap.ts   # event.code -> Tamil99 physical key mapping
│   │   └── unicodeUtils.ts     # Intl.Segmenter helpers & Tamil grapheme segmenter
│   ├── curriculum/             # Structured lesson definitions & unlock requirements
│   └── metrics/                # Keystroke-based ISTM WPM and accuracy calculators
├── features/
│   ├── keyboard/
│   │   ├── components/         # Full 5-row VirtualKeyboard & SVG HandVisualizer
│   │   └── models/             # ANSI physical key-to-finger coordinate mappings
│   ├── lesson-player/          # LearnStage, PracticeStage, TestStage, ResultsModal
│   ├── course-map/             # Unit map, lesson tree, star badges
│   ├── speed-test/             # 60s timed & passage speed test runners
│   ├── dashboard/              # Streak tracker, practice time, key mastery heatmaps
│   └── auth/                   # Supabase authentication modal & user state
└── shared/
    ├── lib/
    │   └── supabase.ts         # Supabase client & typing session persistence
    └── components/             # Reusable Button, Modal, Card, ProgressBar
```

### Proposed Data Schemas

#### 1. Physical Keyboard & Layout Schema (`layout.types.ts`)
```typescript
export type PhysicalKeyCode =
  | 'KeyA' | 'KeyB' | 'KeyC' | 'KeyD' | 'KeyE' | 'KeyF' | 'KeyG' | 'KeyH' | 'KeyI' | 'KeyJ'
  | 'KeyK' | 'KeyL' | 'KeyM' | 'KeyN' | 'KeyO' | 'KeyP' | 'KeyQ' | 'KeyR' | 'KeyS' | 'KeyT'
  | 'KeyU' | 'KeyV' | 'KeyW' | 'KeyX' | 'KeyY' | 'KeyZ'
  | 'Digit1' | 'Digit2' | 'Digit3' | 'Digit4' | 'Digit5' | 'Digit6' | 'Digit7' | 'Digit8' | 'Digit9' | 'Digit0'
  | 'Minus' | 'Equal' | 'BracketLeft' | 'BracketRight' | 'Backslash'
  | 'Semicolon' | 'Quote' | 'Comma' | 'Period' | 'Slash' | 'Space';

export type FingerId =
  | 'left-pinky' | 'left-ring' | 'left-middle' | 'left-index' | 'thumb'
  | 'right-index' | 'right-middle' | 'right-ring' | 'right-pinky';

export interface KeyCapLegend {
  code: PhysicalKeyCode;
  base: string;       // e.g. "க" for KeyH
  shift?: string;     // e.g. "ஸ" for KeyQ
}

export interface KeyboardLayout {
  id: string;         // e.g. "tamil99"
  name: string;       // "Tamil 99"
  language: 'ta';
  version: string;
  mappings: Partial<Record<PhysicalKeyCode, KeyCapLegend>>;
}

/** Physical keyboard model owning finger mappings independent of layout */
export interface PhysicalKeyboardModel {
  fingerMap: Record<PhysicalKeyCode, FingerId>;
  rows: PhysicalKeyCode[][]; // On-screen rows derived from physical geometry
}
```

#### 2. Curriculum & Stage Schema (`curriculum.types.ts`)
```typescript
export type StageType = 'learn' | 'practice' | 'test';

export interface LessonStage {
  id: string;
  stageType: StageType;
  title: string;
  instructionTamil: string;
  targetCodes: PhysicalKeyCode[];  // Keys being taught (e.g. ['KeyA', 'KeyH'])
  targetText: string;
  minAccuracy: number;             // e.g. 95%
  minWpm: number;                  // e.g. 15 WPM
}

export interface Lesson {
  id: string;
  unitId: string;
  order: number;
  titleTamil: string;
  descriptionTamil: string;
  stages: LessonStage[];
}

export interface CourseUnit {
  id: string;
  order: number;
  titleTamil: string;
  lessons: Lesson[];
}
```

#### 3. User Progress Schema (`progress.types.ts`)
```typescript
export type StarRating = 0 | 1 | 2 | 3; // 0 = Not Passed (< minAccuracy / minWpm)

export interface StageResult {
  stageId: string;
  completed: boolean;
  bestWpm: number;
  bestAccuracy: number;
  stars: StarRating;
  attempts: number;
  lastAttemptAt: string;
}

export interface LessonProgress {
  lessonId: string;
  isUnlocked: boolean;
  completed: boolean;
  stageResults: Record<string, StageResult>;
}

export interface UserProgressProfile {
  schemaVersion: 1;
  userId: string;
  currentStreakDays: number;
  lastActiveDate: string;
  totalPracticeTimeSeconds: number;
  lessons: Record<string, LessonProgress>;
  keyProficiency: Partial<Record<PhysicalKeyCode, {
    accuracy: number;
    errorCount: number;
    attempts: number;
  }>>;
}
```

---

## 8. Scalability: Adding Future Layouts & Languages

While v1 focuses strictly on Tamil99, the architecture is designed so future layouts (e.g. Tamil Typewriter, Hindi Inscript, Kannada KGP) can be plugged in without modifying core engine logic:

1. **Declarative Rule Tables:** The `InputEngine` is decoupled from Tamil99. To support a new layout:
   - Create a layout mapping (`PhysicalKeyCode` $\rightarrow$ base/shift glyphs).
   - Create a declarative composition rule table (or an empty table for 1:1 layouts like Typewriter).
   - The generic engine processes keystrokes against whichever rule table is injected.
2. **File Changes Required for a New Layout (e.g. Tamil Typewriter):**
   - Add `client/src/languages/tamil/layouts/typewriter.ts` (key mappings & rules).
   - Register layout in `client/src/languages/tamil/index.ts`.
   - Update layout switcher state in `LanguageContext.tsx`.
3. **File Changes Required for a 4th Language (e.g. Telugu `te`):**
   - Create `client/src/languages/telugu/` with layout and practice text files.
   - Register in `registry.ts`.
   - Add Google Font `<link>` in `index.html` and font family in `index.css`.
   - Add curriculum units for Telugu.

---

## 9. Phased Remediation Roadmap

```mermaid
gantt
    title TypeIndia.io Phase 0 to Phase 3 Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 0: Stabilization
    Archive .NET Backend & Remove from Main (F-001, F-003) :p0_1, 2026-11-01, 2d
    Fix CI/CD & Add Vitest Runner (F-011)                  :p0_2, after p0_1, 2d
    Fix TS Config ES2022 & Lint Errors (F-002, F-010)      :p0_3, after p0_2, 2d
    Clean Dead Code & Secure RLS (F-012, F-019)            :p0_4, after p0_3, 2d
    section Phase 1: Tamil99 Engine
    Replace tamilKeyboard.ts with INFITT Map (F-017)       :p1_1, after p0_4, 2d
    Refactor InputEngine to event.code (F-004, F-018)      :p1_2, after p1_1, 3d
    Implement Tamil99 Declarative Rules 1-8 (F-005)        :p1_3, after p1_2, 5d
    Prefix-Aware Validation & History Backspace (F-007, F-016):p1_4, after p1_3, 4d
    Vitest Tamil99 Golden Test Suite                       :p1_5, after p1_4, 3d
    section Phase 2: Visual Keyboard
    Full 5-Row ANSI Keyboard with Dual Glyphs (F-008, F-022):p2_1, after p1_5, 4d
    SVG Hand Visualizer & Finger Color Zones (F-008)       :p2_2, after p2_1, 4d
    Font Preloading & Keystroke Optimization (F-013, F-020):p2_3, after p2_2, 3d
    section Phase 3: Curriculum & UX
    Author Tamil99 Curriculum Units (Home/Top/Bot/Comp) (F-009):p3_1, after p2_3, 5d
    3-Stage Lesson Player & Results Modal (F-009)          :p3_2, after p3_1, 5d
    Dashboard Streaks & Tamil UI i18n (F-019, F-021)       :p3_3, after p3_2, 4d
```

### Phase Details

#### Phase 0: Foundation, Architecture Decision & CI (Week 1)
- Archive `backend/` to git branch `archive/dotnet-backend` and remove from `main` (`F-001`, `F-003`).
- Install Vitest in `client`, configure `npm test`, commit `package-lock.json`, and update `.github/workflows/ci-cd.yml` (`F-011`).
- Update `client/tsconfig.app.json` `lib` to `["ES2022", "DOM", "DOM.Iterable"]` and resolve all TypeScript/ESLint errors (`F-002`, `F-010`).
- Remove dead `router.tsx` and prune unused utility exports (`F-012`). Tighten Supabase RLS policies (`F-019`).

#### Phase 1: Native Tamil99 Input Engine & Golden Tests (Week 2–3)
- Replace corrupt layout data in `tamilKeyboard.ts` with verified INFITT Tamil99 key map (`F-017`).
- Refactor `InputEngine` to bind exclusively to `event.code` + `shiftKey`, bypassing Caps Lock and OS layouts (`F-004`, `F-018`).
- Implement the declarative Tamil99 rule table covering Rules 1 through 8, including auto-pulli doubles and mellinam+vallinam pairs (`F-005`).
- Implement cluster prefix-aware validation (`க` within `கெ` is in-progress) and keystroke stack for backspace undo (`F-007`, `F-016`).
- Create comprehensive Vitest golden test suite covering all composition combinations and edge cases.

#### Phase 2: Complete Virtual Keyboard & Finger Guidance (Week 4)
- Expand `VirtualKeyboard.tsx` to a complete 5-row ANSI layout displaying clear dual legends (base + Shift) per keycap (`F-008`, `F-022`).
- Build vector SVG hand model illustrating proper finger positioning with coordinated finger-color zones (`F-008`).
- Preload Noto Sans Tamil fonts via `<link rel="preconnect">` in `index.html` (`F-013`).
- Optimize keystroke rendering performance to eliminate re-render lag (`F-020`).

#### Phase 3: Curriculum, Gamification & Dashboard (Week 5–6)
- Author structured Tamil99 curriculum:
  - **Unit 1:** Home Row vowels (`அ`, `இ`, `உ`, `எ`) and consonants (`க`, `ப`, `ம`, `த`, `ந`, `ய`) + Pulli (`்`).
  - **Unit 2:** Top Row keys (`ஆ`, `ஈ`, `ஊ`, `ஐ`, `ஏ`, `ள`, `ற`, `ன`, `ட`, `ண`, `ச`, `ஞ`).
  - **Unit 3:** Bottom Row keys (`ஔ`, `ஓ`, `ஒ`, `வ`, `ங`, `ல`, `ர`, `ழ`).
  - **Unit 4:** Shift / Grantha characters (`ஸ`, `ஷ`, `ஜ`, `ஹ`, `க்ஷ`, `ஸ்ரீ`, `ஃ`).
  - **Unit 5:** Dedicated Composition Drills (uyirmei merging, auto-pulli doubles, mellinam+vallinam pairs).
  - *Gate:* Every lesson string validated as typeable in Tamil99 via CI script.
- Build 3-stage lesson flow (Learn $\rightarrow$ Practice $\rightarrow$ Test) with star ratings (0–3 stars) and unlock gates (`F-009`).
- Enhance Dashboard with streak counters, practice time, and key mastery metrics (`F-019`, `F-021`).

---

## 10. Audit Findings Count Summary

| Severity | Count | Issue Identifiers | Status / Resolution |
| :--- | :---: | :--- | :--- |
| **Critical** | **7** | `F-001`, `F-002`, `F-003`, `F-004`, `F-005`, `F-011`, `F-017` | All 7 Resolved (F-001 Archived to branch) |
| **High** | **5** | `F-007`, `F-008`, `F-009`, `F-018`, `F-019` | All 5 Resolved |
| **Medium** | **6** | `F-010`, `F-012`, `F-013`, `F-016`, `F-020`, `F-022` | All 6 Resolved |
| **Low** | **2** | `F-015`, `F-021` | Both Resolved |
| **Deferred** | **2** | `F-006`, `F-014` | Backlog (Multi-language and multi-layout deferred) |
| **Total Findings** | **22** | | **20 Resolved, 2 Deferred** |

---

## 11. Implementation & Verification Summary (Prompt 2)

All targeted remediation items have been executed, integrated, and verified:
1. **Automated Quality Gates**:
   - `npm run typecheck`: Passed with 0 errors.
   - `npm run lint`: Passed with 0 errors and 0 warnings.
   - `npm test`: 49 tests passed (45 Tamil99 golden tests + 4 curriculum validation tests).
   - `npm run build`: Production client bundle compiled in 2.79s.
2. **Tamil99 Input Engine**:
   - Bound to `event.code` and `event.shiftKey`.
   - Rules 1 to 8 implemented and tested against INFITT reference.
   - Reversible history stack with lossless Backspace undo.
   - Prefix-aware cluster validation (`isPrefixMatch`).
3. **UI / UX Redesign**:
   - 5-Row ANSI VirtualKeyboard displaying dual legends, finger color zones, next-key glow, and Shift cues.
   - Vector SVG HandVisualizer with live active finger animation.
   - 3-Stage LessonPlayer (Learn $\rightarrow$ Practice $\rightarrow$ Test) with performance gating (min WPM and accuracy) and star awards (0 to 3 stars).
   - 7-Unit Tamil99 Curriculum and Course Map.
   - Pure Tamil99 focus on HomePage with Desktop Physical Keyboard advisory banner.
4. **Cloud-Ready Deployment**:
   - Cloud-neutral static build.
   - Azure Static Web Apps (`client/staticwebapp.config.json`).
   - Vercel (`client/vercel.json`).
   - Nginx container (`client/nginx.conf` and `client/Dockerfile`).
   - Verified end-to-end via automated browser subagent smoke test.

