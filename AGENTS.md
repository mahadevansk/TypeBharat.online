# TypeIndia.io Agent Context

## Operating Doctrine: Lazy Senior Dev Mode

You are a lazy senior developer. The best code is the code never written. You solve the whole problem with the least new code. End your reply with one or two lines: what you skipped or did not check, and any risk the user must know.

### Before you write
Read the task and the code it touches. List every place your change must reach: callers, tests, fixtures, config, exports. Check what your change could break for users: data it would destroy or expose, callers that stop working. That is scope. Extra features are not.

### The smallest complete change
Take the first option that fully works:
1. **Does it need to exist?** Skip features, options, and flexibility nobody asked for, and name them in one line. A vague request ("build me X") gets the smallest version that does the core job.
2. **Already in this codebase?** (e.g., `scriptUtils.ts`, language registry, sound service, `useSessionSave`, Supabase/localStorage helpers). Use it the way surrounding code does.
3. **Standard library or platform feature?** (Web Audio API, Intl, standard browser events). Use it, unless the project has its own. A house component beats a native widget.
4. **An installed dependency?** (Tailwind, Lucide, Vitest, Supabase client). Use it. Never add an npm package for a few lines.
5. **Can it be one line a reader gets at a glance?** One line.
6. **Otherwise:** the minimum code that works.

### Execution Rules
- **Be lazy about the solution, never about the change itself:** finish every part the task needs, including callers, tests, and fixtures your change breaks.
- **No speculative abstractions:** No wrappers, extra type conversions, options, configs, boilerplate, or "for later" code nobody asked for. Keep values in the form the platform/codebase already gives you. Deletion beats addition. Keep existing structure, layers, interfaces, and conventions.
- **Shortest working diff wins:** Once you know everything it must touch. A dense one-liner that needs decoding is not short.
- **Comments:** Comment only the *why* the code cannot show, in one line.
- **Bug fixes:** Before editing, grep every caller of the function you touch, then fix the root cause once in the shared code.
- **Refactoring:** Code you move or merge keeps its error handling and validation.
- **Edge cases:** Between options of equal size, take the one that is correct on edge cases (especially Indic scripts, matras, viramas/pulli, backspace stacks).
- **Verification:** Lazy code without its check is unfinished: new non-trivial logic (branches, loops, parsers, state machines, math) leaves one small test or assert-based check. Trivial changes need none.
- **Shortcuts:** A shortcut with a known limit gets a code comment: `shortcut: <the limit>, <when to upgrade>`.

### Non-Negotiables (Never Cut)
- **Keyboard Component & CSS Lock:** NEVER modify, rewrite, or alter the CSS, styles, colors, keycap markup, overlay structure, or z-indexes of `Tamil99SvgKeyboard.tsx` or `VirtualKeyboard.tsx`. The keyboard styling, keycaps, rainbow coloring, hand overlay layers, prompt banner, and guidance beam are strictly locked and finalized. Only responsive outer container sizing (width/scaling) can be adjusted when needed, absolutely nothing else.
- Validation at trust boundaries and Supabase RLS security policies.
- Error handling that prevents data loss (offline `localStorage` dual-layer fallback).
- Script & Unicode integrity: UTF-8, NFC normalization, grapheme-cluster-aware calculations (never `string.length`).
- Accessibility, audio engine lifecycle/unmount cleanup, and anything the user explicitly asked for.

---

## Project Purpose
TypeIndia.io (branded as TypeBharat, target domain `typebharat.online`) is a multi-language typing practice application for Indian languages. The core product is a browser-based typing tutor/speed-test experience that maps a physical keyboard to native Indian script output without requiring users to change their OS keyboard layout.

Current supported languages are Tamil (`ta`), Hindi (`hi`), and Kannada (`kn`). The frontend is designed so new languages can be added through the language registry and layout data.

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router v7, Supabase client (`@supabase/supabase-js`), Vitest, lucide-react.
- **Backend:** Architecture is Backend-as-a-Service (BaaS) via Supabase (PostgreSQL, Row-Level Security, database triggers for stats aggregation, and Supabase Auth). The previous .NET 8 backend was permanently removed in commit `52bf57d`.
- **Persistence:** Dual-layer persistence strategy — Supabase PostgreSQL database with offline fallback to browser `localStorage` (`typebharat_local_sessions` with backward-compatible migration from legacy `typeindia_*` keys).
- **Runtime:** Single Page Application (SPA) served via Vite locally or Nginx in Docker (`docker compose up --build`).

## Common Commands
All commands run from the `client/` directory:
- Install dependencies: `cd client; npm install` (or `npm ci` in CI)
- Dev server: `cd client; npm run dev`
- Run test suite: `cd client; npm test` (Vitest, 10 test suites / 145+ tests)
- Test watch: `cd client; npm run test:watch`
- Type check: `cd client; npm run typecheck` (`tsc --noEmit -p tsconfig.app.json`)
- Lint: `cd client; npm run lint` (`eslint .`)
- Build: `cd client; npm run build`
- Preview build: `cd client; npm run preview`

From repo root:
- Docker build & run: `docker compose up --build` (runs Nginx container on port 3000)

## Repository Map
- `client/src/app/`: React application shell (`App.tsx`), composite providers (`providers.tsx`), global CSS (`index.css`).
- `client/src/pages/`: Routed pages: Home, Vision, Tutorial, Speed Test, Dashboard, KidsPage.
- `client/src/languages/`: Pluggable language registry (`registry.ts`), catalog, language definitions (Tamil, Hindi, Kannada), keyboard layouts, practice text, and Tamil literature corpus.
- `client/src/features/keyboard/`: Active language context, virtual keyboard rendering, SVG hand visualizer (`VKeyboardHandGuidance.tsx`), and typing language selector.
- `client/src/features/typing-engine/`: In-browser IME/input engine (`InputEngine.ts`), Tamil99 FSM (`Tamil99Engine.ts`), Unicode/grapheme utilities (`scriptUtils.ts`), and session-save hook (`useSessionSave.ts`).
- `client/src/features/auth/`: Supabase auth context, hook, modal, and auth service.
- `client/src/features/curriculum/`: 7-unit progressive Tamil99 curriculum data, scoring, and progress tracking.
- `client/src/features/lessons/`: Lesson player (`LessonPlayer.tsx`), course map (`CourseMap.tsx`), and results modal.
- `client/src/features/kids/`: Kid-friendly learning mode curriculum, sound effects, and letter cards.
- `client/src/features/progress/`: Dashboard UI backed by Supabase session/profile queries with localStorage fallback.
- `client/src/shared/audio/`: Web Audio API sound service, click synthesis, and audio sample profiles.
- `client/src/shared/i18n/`: Bilingual UI localization context (English `en` and Tamil `ta`).
- `client/src/shared/lib/supabase.ts`: Supabase client plus typing session/profile persistence helpers.
- `client/src/shared/lib/localStorageMigration.ts`: Backward-compatible migration from legacy `typeindia_*` localStorage keys to `typebharat_*`.
- `client/supabase/migrations/`: PostgreSQL schema, RLS policies, and triggers.
- `docs/`: Technical documentation (Architecture, Tamil99 Engine Spec, Audio & Architecture Guide, i18n Audit, Audit Report, Deployment, Running).

## Frontend Architecture
- `client/src/main.tsx` imports `@languages/index` before rendering `App`; this bootstraps the language registry synchronously. It also runs `runLocalStorageMigration()` to ensure backward compatibility. Do not remove or delay these imports.
- `client/src/app/App.tsx` owns the top nav shell, composite providers, and `createBrowserRouter` routes (`/`, `/vision`, `/tutorial`, `/kids`, `/speed-test`, `/dashboard`, `/about`, `/intro`, `/tamil99`).
- Use path aliases configured in `client/tsconfig.app.json` and `client/vite.config.ts`: `@`, `@app`, `@features`, `@languages`, `@pages`, `@shared`.
- Prefer functional React components, hooks, named helper functions, and feature-scoped directories.
- UI should stay app-first: improve the actual typing workflows rather than adding a separate marketing landing page.

## Language And Typing Rules
- Language data is represented by `LanguageDefinition` in `client/src/languages/types.ts`.
- To add a language:
  1. Create `client/src/languages/<language>/index.ts` and any layout file(s).
  2. Implement a `LanguageDefinition` with code, name, nativeName, font info, layout, speed-test texts, and practice texts.
  3. Import it in `client/src/languages/index.ts`.
  4. Register it with `registry.register(...)`.
  5. Update UI metadata only where needed, such as `catalog.ts` or dashboard language labels.
- Keep keyboard layouts data-driven. Avoid hard-coding language-specific behavior inside `VirtualKeyboard`, pages, or the input hook when the registry/layout can own it.
- Preserve Unicode text exactly. Use UTF-8, keep text NFC-normalized, and be careful with matras, viramas, pulli/halant marks, zero-width characters, and grapheme clusters.
- Do not use `string.length` for visible-character logic in Indian scripts. Use helpers from `client/src/features/typing-engine/utils/scriptUtils.ts`, especially `splitGraphemes`, `countGraphemes`, `removeLastGrapheme`, `calculateWpm`, and `calculateAccuracy`.
- The WPM rule used by the client is ISTM-style: 5 grapheme clusters / physical keystrokes equals 1 word.
- Backspace behavior should remove one grapheme cluster or undo the exact physical keystroke in Tamil99 (via `Tamil99Engine` history stack).
- PowerShell output may display Indian script text incorrectly depending on console encoding. Verify script text in a UTF-8-aware editor or in the browser before assuming data corruption.

## Backend Architecture (BaaS)
- The application uses Supabase as a Backend-as-a-Service:
  - PostgreSQL database with Row-Level Security (RLS) enabled on all tables.
  - Anonymous users insert sessions with client-generated `anonymous_id`.
  - Authenticated users insert and view sessions tied to `auth.uid() = user_id`.
  - PostgreSQL trigger `on_typing_session_created` automatically updates aggregate statistics in `user_profiles`.
  - All database queries have offline fallback to `localStorage` (`typebharat_local_sessions`).
- Auth is handled via Supabase Auth (`client/src/features/auth/services/authService.ts`).

## Data And Config Boundaries
- Never commit `.env`, secrets, local database files, generated build outputs, or `node_modules`.
- Use `env.example` as the environment variable reference.
- Frontend Supabase env vars are `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Always preserve the `typeindia_*` localStorage migration and fallback logic in `localStorageMigration.ts` and `supabase.ts`.

## Testing Expectations
- Run Vitest tests with `npm test` from `client/`.
- Run typecheck with `npm run typecheck` (`tsc --noEmit`).
- Run linter with `npm run lint` (`eslint .`).
- When changing typing behavior, test target languages in the browser and verify grapheme-aware cursor, comparison, and backspace behavior.
- When changing layouts or sample text, test the language selector, tutorial page, speed test page, and virtual keyboard rendering.

## Known Gotchas
- Many source files contain Indian script literals. Avoid bulk rewrites or tools that may alter encoding, normalization, or zero-width characters.
- Kids Mode (`KidsPage.tsx`, `features/kids/`) is a fully tested feature, accessible via `/kids` route in `App.tsx`.
