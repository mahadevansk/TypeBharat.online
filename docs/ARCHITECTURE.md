# TypeIndia.io System Architecture

## 1. Overview and Design Principles

TypeIndia.io is a production-grade typing tutor designed to teach native Tamil typing using the official Tamil Nadu Government and INFITT-approved **Tamil99 keyboard layout**.

The application is built around four primary architectural principles:
1. **Physical Keyboard Remapping (In-Browser IME)**: Operates directly on standard ANSI 104-key physical keyboards without requiring OS layout modifications or transliteration (Tanglish).
2. **Deterministic Composition Engine**: Isolated from UI components; implemented as a finite state machine with reversible history for Backspace keystroke restoration.
3. **Cloud-Neutral SPA Architecture**: Pure static client bundle deployable to any CDN/static host (Azure Static Web Apps, AWS S3/CloudFront, Vercel) paired with a serverless PostgreSQL/Auth backend (Supabase).
4. **Pedagogical Progression**: Inspired by modern typing instruction platforms (Typing.com), structuring curriculum into progressive units with a 3-stage learning loop (Learn $\rightarrow$ Practice $\rightarrow$ Test) and performance-gated progression.

```mermaid
graph TD
    A[Physical Keyboard Event] --> B[Tamil99Engine]
    B -->|State & Keystrokes| C[useInputEngine Hook]
    C --> D[LessonPlayer / VirtualKeyboard]
    D --> E[CourseMap / Curriculum Engine]
    D --> F[Supabase Client & LocalStorage]
    F --> G[(PostgreSQL / Supabase Auth)]
```

---

## 2. Component Topology & Directory Structure

```
TypeIndia.io/
├── .github/workflows/
│   └── ci-cd.yml                 # 5-stage automated quality gates
├── client/
│   ├── src/
│   │   ├── app/                  # Application shell, provider composition, global styling
│   │   ├── features/
│   │   │   ├── auth/             # Supabase Auth context, modals, session recovery
│   │   │   ├── curriculum/       # 7-Unit declarative curriculum & stage gating logic
│   │   │   ├── keyboard/         # 5-Row ANSI VirtualKeyboard & HandVisualizer SVG
│   │   │   ├── lessons/          # CourseMap, 3-stage LessonPlayer, LessonResultsModal
│   │   │   ├── progress/         # User dashboard & analytics
│   │   │   └── typing-engine/    # Tamil99 FSM engine, UAX #29 segmentation, useInputEngine
│   │   ├── languages/            # Language registry & Tamil layout data bindings
│   │   ├── pages/                # Routed views: HomePage, TutorialPage, SpeedTestPage, DashboardPage
│   │   └── shared/               # Supabase client, input validation, and storage adapters
│   ├── staticwebapp.config.json  # Azure Static Web Apps configuration
│   ├── vercel.json               # Vercel SPA routing and cache rules
│   ├── nginx.conf                # Containerized production Nginx server
│   └── Dockerfile                # Multi-stage production container build
└── docs/                         # Architecture, Engine, Deployment, and Audit specifications
```

---

## 3. Backend Decision and Boundary Verification

- **Status**: Supabase Auth + PostgreSQL is the production persistence layer.
- **Backend Archival**: The disconnected .NET 8 backend (`backend/` directory) was verified uncalled by client code via repository-wide audit, preserved in Git branch `archive/dotnet-backend`, and removed from `main` to eliminate redundant maintenance overhead.
- **Persistence Boundary**:
  - `user_profiles`: Stores user metadata keyed by `auth.users(id)` with Row Level Security (RLS).
  - `typing_sessions`: Stores session metrics (`wpm`, `accuracy`, `duration_seconds`, `mode`, `text_typed`). Guest sessions use anonymous tracking tokens with fallback to `localStorage` backup (`typeindia_local_sessions`), ensuring zero data loss during network disruptions.

---

## 4. Input Engine Architecture

The typing engine is strictly decoupled from React rendering:
- **Event Capture**: Intercepts `keydown` using `event.code` (e.g. `KeyH`, `KeyQ`, `BracketLeft`) and `event.shiftKey`. Physical scan codes are invariant to OS layout settings and Caps Lock state.
- **Tamil99 Finite State Machine**: Implements INFITT rules 1 through 8:
  - Base vowels: Single keystroke produces independent vowel (e.g. `KeyA` $\rightarrow$ `அ`).
  - Consonant + Vowel: Immediate composition of uyirmei character (e.g. `KeyH` + `KeyG` $\rightarrow$ `மெ`).
  - Consonant + Inherent Vowel (`அ`): Produces bare consonant without pulli (e.g. `KeyH` + `KeyA` $\rightarrow$ `க`).
  - Pulli key (`KeyF`): Explicit virama placement (e.g. `KeyH` + `KeyF` $\rightarrow$ `க்`).
  - Auto-Pulli Doubles: Pressing the same consonant twice places a pulli on the first (e.g. `KeyH` + `KeyH` $\rightarrow$ `க்க`).
  - Auto-Pulli Pairs: Mellinam followed by matching Vallinam auto-pullis the mellinam (`ங-க`, `ஞ-ச`, `ண-ட`, `ந-த`, `ம-ப`, `ன-ற`).
  - Reversible History Stack: Every physical keystroke pushes an atomic undo frame containing buffer state and token pointers. Pressing `Backspace` restores the exact prior state without orphan combining marks.
- **Unicode Grapheme Segmentation**: Uses `Intl.Segmenter` configured for `ta` locale (`granularity: 'grapheme'`) adhering to Unicode UAX #29.

---

## 5. Curriculum & Progression System

- **Curriculum Model**: Declarative, versioned TypeScript data in `curriculumData.ts` structured into 7 progressive units:
  1. Unit 1: Home Row (`அ இ உ எ`, `க ப ம த ந ய`, Pulli)
  2. Unit 2: Top Row (`ஆ ஈ ஊ ஐ ஏ`, `ள ற ன ட ண ச ஞ`)
  3. Unit 3: Bottom Row (`ஔ ஓ ஒ`, `வ ங ல ர ழ`)
  4. Unit 4: Shift Layer (`ஸ ஷ ஜ ஹ க்ஷ ஸ்ரீ ஃ`)
  5. Unit 5: Uyirmei Composition (Consonant-vowel joins)
  6. Unit 6: Auto-Pulli & Double Consonants
  7. Unit 7: Sentences & Real-World Tamil Passages
- **3-Stage Learning Loop**:
  - **Learn**: Target keys introduced with stop-on-error drill mode.
  - **Practice**: Shuffled sequence drills reinforcing muscle memory.
  - **Test**: Timed assessment with forgiving advance and star rating (0 to 3 stars) based on minimum WPM and accuracy criteria.
- **Stage Gating**: Stages are locked until the preceding stage is completed with $\ge 1$ star.

---

## 6. Scoring & Metrics Convention

- **WPM Standard**: ISTM standard based on physical keystrokes:
  $$\text{WPM} = \frac{\text{Physical Keystrokes} / 5}{\text{Duration in Minutes}}$$
- **Accuracy**: Keystroke-based ratio of correct keystrokes to total physical keystrokes:
  $$\text{Accuracy (\%)} = \max\left(0, \frac{\text{Total Keystrokes} - \text{Errors}}{\text{Total Keystrokes}} \times 100\right)$$
