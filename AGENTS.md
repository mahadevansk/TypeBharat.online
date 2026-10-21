# TypeIndia.io Agent Context

## Project Purpose
TypeIndia.io is a multi-language typing practice application for Indian languages. The core product is a browser-based typing tutor/speed-test experience that maps a physical keyboard to native Indian script output without requiring users to change their OS keyboard layout.

Current supported languages are Tamil (`ta`), Hindi (`hi`), and Kannada (`kn`). The frontend is designed so new languages can be added through the language registry and layout data.

## Tech Stack
- Frontend: React 18, TypeScript, Vite, Tailwind CSS, React Router, Supabase client, lucide-react.
- Backend: .NET 8 Web API using Clean Architecture/DDD, EF Core, SQLite in development, PostgreSQL in production, JWT auth.
- Tests: xUnit/Moq backend unit and integration tests. The client currently has lint/typecheck/build scripts but no `npm test` script in `client/package.json`.
- Runtime: Docker Compose runs Postgres, backend, and frontend.

## Common Commands
From the repo root:
- Full stack with Docker: `docker compose up --build`

Backend:
- Restore: `cd backend; dotnet restore`
- Build: `cd backend; dotnet build`
- Run API: `cd backend; dotnet run --project src/Api/TypeIndia.Api.csproj`
- Test all backend projects: `cd backend; dotnet test`
- Add EF migration: `cd backend; dotnet ef migrations add <Name> --project src/Infrastructure --startup-project src/Api`
- Apply EF migrations: `cd backend; dotnet ef database update --project src/Infrastructure --startup-project src/Api`

Frontend:
- Install dependencies: `cd client; npm install`
- Dev server: `cd client; npm run dev`
- Build: `cd client; npm run build`
- Type check: `cd client; npm run typecheck`
- Lint: `cd client; npm run lint`
- Preview build: `cd client; npm run preview`

## Repository Map
- `client/src/app/`: React application shell, provider composition, global CSS.
- `client/src/pages/`: Routed pages: Home, Tutorial, Speed Test, Dashboard.
- `client/src/languages/`: Pluggable language registry, language definitions, keyboard layouts, practice text, speed-test text.
- `client/src/features/keyboard/`: Language selector, active language context, virtual keyboard rendering.
- `client/src/features/typing-engine/`: In-browser IME/input engine, React hook wrapper, Unicode/grapheme utilities, session-save hook.
- `client/src/features/auth/`: Supabase auth context, hook, modal, and auth service.
- `client/src/features/progress/`: Dashboard UI backed by Supabase session/profile queries.
- `client/src/shared/lib/supabase.ts`: Supabase client plus typing session/profile persistence helpers.
- `backend/src/Domain/`: Core entities such as `KeyboardLayout`, `Lesson`, `User`, and `TypingSession`.
- `backend/src/Application/`: Use cases and repository/service interfaces.
- `backend/src/Infrastructure/`: EF Core DbContext, repositories, auth service, migrations, seed data.
- `backend/src/Api/`: Controllers, DTOs, middleware, dependency injection, auth/CORS/pipeline configuration.
- `backend/tests/`: xUnit tests split into domain unit, application unit, and API integration projects.
- `docs/debugging/` and `scripts/debug/`: Existing debugging guides and helper scripts.

## Frontend Architecture
- `client/src/main.tsx` imports `@languages/index` before rendering `App`; this bootstraps the language registry. Do not remove or delay this import unless replacing the registry bootstrap deliberately.
- `client/src/app/App.tsx` currently owns the shell layout and `createBrowserRouter` routes. `client/src/app/router.tsx` also defines standalone routes, but the active app entry uses the router in `App.tsx`.
- Use path aliases from `client/tsconfig.app.json` and `client/vite.config.ts`: `@`, `@app`, `@features`, `@languages`, `@pages`, `@shared`.
- Prefer functional React components, hooks, named helper functions, and local feature folders.
- UI should stay app-first: improve the actual typing workflows rather than adding a separate marketing landing page.

## Language And Typing Rules
- Language data is represented by `LanguageDefinition` in `client/src/languages/types.ts`.
- To add a language:
  1. Create `client/src/languages/<language>/index.ts` and any layout file(s).
  2. Implement a `LanguageDefinition` with code, name, nativeName, font info, layout, speed-test texts, and practice texts.
  3. Import it in `client/src/languages/index.ts`.
  4. Register it with `registry.register(...)`.
  5. Update UI metadata only where needed, such as `LANG_META` in `HomePage` or dashboard language labels.
- Keep keyboard layouts data-driven. Avoid hard-coding language-specific behavior inside `VirtualKeyboard`, pages, or the input hook when the registry/layout can own it.
- Preserve Unicode text exactly. Use UTF-8, keep text NFC-normalized, and be careful with matras, viramas, pulli/halant marks, zero-width characters, and grapheme clusters.
- Do not use `string.length` for visible-character logic in Indian scripts. Use helpers from `client/src/features/typing-engine/utils/scriptUtils.ts`, especially `splitGraphemes`, `countGraphemes`, `removeLastGrapheme`, `calculateWpm`, and `calculateAccuracy`.
- The WPM rule used by the client is ISTM-style: 5 grapheme clusters equals 1 word.
- Backspace behavior should remove one grapheme cluster, not one code unit.
- PowerShell output may display Indian script text incorrectly depending on console encoding. Verify script text in a UTF-8-aware editor or in the browser before assuming data corruption.

## Backend Architecture
- Preserve the dependency direction:
  - Domain has entities/business rules and no infrastructure dependencies.
  - Application defines use cases and interfaces.
  - Infrastructure implements repositories/services and owns EF Core persistence.
  - Api wires services, middleware, auth, CORS, and controllers.
- Add business behavior in Application use cases before exposing it in controllers.
- Keep persistence details in Infrastructure; do not make Domain depend on EF Core or ASP.NET packages.
- Auth currently exists in the backend via JWT, while the frontend currently uses Supabase auth/session persistence. Treat this as an active architectural split. Do not silently migrate one path into the other without an explicit decision.
- Development uses SQLite through `EnsureCreatedAsync`; production uses PostgreSQL migrations.

## Data And Config Boundaries
- Never commit `.env`, secrets, local database files, generated build outputs, `node_modules`, or `bin/obj`.
- Use `env.example` as the environment variable reference.
- `JWT__Secret` must be 32+ characters outside tests.
- Frontend Supabase env vars are `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Custom backend API base URL is `VITE_API_BASE_URL`, though current client persistence/auth code primarily calls Supabase helpers.
- Ask before changing database schema, auth strategy, or the frontend/backend persistence boundary.

## Testing Expectations
- For backend business rules, add or update xUnit tests near the relevant layer:
  - Domain rules: `backend/tests/Domain.UnitTests/`
  - Use cases: `backend/tests/Application.UnitTests/`
  - API behavior: `backend/tests/Api.IntegrationTests/`
- For frontend changes, run `npm run typecheck`, `npm run lint`, and `npm run build` from `client` when practical.
- When changing typing behavior, manually test at least one target language in the browser and verify grapheme-aware cursor/comparison/backspace behavior.
- When changing layouts or sample text, test the language selector, tutorial page, speed test page, and virtual keyboard rendering.

## Known Mismatches And Gotchas
- The root README and CI mention frontend tests, but `client/package.json` currently does not define `npm test`.
- `.github/workflows/ci-cd.yml` expects `client/package-lock.json`, while `.gitignore` currently ignores `package-lock.json`.
- `client/src/app/router.tsx` defines routes that are not currently used by `App`; avoid editing it as the active router unless you first consolidate routing.
- The frontend has Supabase auth/session persistence, while the backend has JWT auth/session APIs. Decide the product direction before connecting or removing either path.
- Many source files contain Indian script literals. Avoid bulk rewrites or tools that may alter encoding, normalization, or zero-width characters.
