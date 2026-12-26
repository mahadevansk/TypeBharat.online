# Contributing to TypeBharat (TypeIndia.io)

Thank you for helping make native Indian script touch typing accessible to everyone! Whether you are fixing a bug, improving the typing engine, adding translations, or onboarding a new Indian language, your contributions are welcome.

---

## Ways to Contribute

- **Code & Bug Fixes**: Improve the typing engine, curriculum player, virtual keyboard guidance, accessibility, or UI.
- **UI & Content Translations**: Translate interface strings and educational content by following the [Translation Contribution Guide](docs/TRANSLATION_CONTRIBUTION_GUIDE.md).
- **New Indian Languages & Layouts**: Add new scripts, keyboard layouts, and practice corpora using the [Adding a New Language Guide](docs/ADDING_NEW_LANGUAGE.md).
- **Issues & Feedback**: Report bugs, Tamil99 / script edge cases, or layout inaccuracies with clear reproduction steps and expected vs. actual Unicode output.

---

## Local Development Setup

### Prerequisites
- **Node.js** v18+ (CI runs on Node 18) and **npm**
- **Git**

### Setup & Run
1. Fork this repository on GitHub and clone your fork:
   ```bash
   git clone <your-fork-url>
   cd TypeIndia.io/client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. *(Optional)* Copy `env.example` from the repo root to `client/.env` if you want to connect your own Firebase project for auth/session sync. Without `.env`, the app falls back to browser `localStorage` for practice sessions.
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/`. See [docs/RUNNING.md](docs/RUNNING.md) for Docker and additional run details.

---

## Contribution Guidelines

### 1. Indic Script & Unicode Integrity
- Preserve UTF-8 encoding and keep script literals **NFC-normalized**.
- **Never use `string.length`** for visible character counts, cursor positions, or accuracy on Indian scripts. Use the grapheme-cluster utilities in `client/src/features/typing-engine/utils/scriptUtils.ts` (`splitGraphemes`, `countGraphemes`, `removeLastGrapheme`, `calculateWpm`, `calculateAccuracy`).
- Be careful with matras, viramas / pulli (`்`), zero-width joiners, and Tamil99 backspace history stacks (see [docs/TAMIL99-ENGINE.md](docs/TAMIL99-ENGINE.md)).

### 2. Architecture & Scope
- Keep keyboard layouts and language packs data-driven under `client/src/languages/` rather than hardcoding language rules in pages or components.
- Avoid modifying the finalized keycap layout, styling, or overlay layers of `Tamil99SvgKeyboard.tsx` and `VirtualKeyboard.tsx` unless specifically discussed in an issue.
- Preserve offline `localStorage` fallback and `typeindia_*` storage migration compatibility.
- Keep pull requests focused on one clear change.
- **Never commit `.env` files, API keys, or secrets.**

### 3. Tests & Verification
Before opening a pull request, run the exact CI quality gates from `client/`:

```bash
cd client
npm run typecheck
npm run lint
npm test
npm run build
```

If you changed typing behavior, keyboard layouts, or UI copy, also verify the affected flow manually in a browser (checking grapheme cursor highlights, backspace behavior, and both light/dark themes if UI changed).

---

## Submitting a Pull Request

1. Create a descriptive branch from `main`:
   ```bash
   git checkout -b fix/short-description
   ```
2. Make your changes and add/update unit tests (Vitest) for any non-trivial logic or bug fix.
3. Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` in `client/`.
4. Commit with a clear message and open a Pull Request against `main` describing what changed, why, and how you tested it.

---

## Support the Project

If you find TypeBharat useful and want to support ongoing development:

- Buy me a chai: [https://buymeachai.in/maduraimahadevan](https://buymeachai.in/maduraimahadevan)
