# TypeBharat: Scalable Multilingual Architecture Specification

## 1. Executive Summary

TypeBharat (`typebharat.online`) is an open-source typing and language learning platform engineered to teach official computer standard keyboards for Indian languages (such as Tamil 99 for Tamil and InScript for Hindi and other Indic scripts).

This document specifies the redesign and implementation of TypeBharat's multilingual architecture. The architecture decouples website UI localization, educational content, typing input engines, and typographic styling into clean, independent subsystems. As a result, adding new Indian languages requires zero modifications to existing React presentation components.

Target languages supported in this architecture:
- English (`en`) - Reference language
- Tamil (`ta`) - Complete UI & Tamil 99 Typing Curriculum
- Hindi (`hi`) - UI & InScript typing foundation
- Telugu (`te`) - UI & Typography ready
- Kannada (`kn`) - UI & Typography ready
- Malayalam (`ml`) - UI & Typography ready
- Marathi (`mr`) - UI & Typography ready
- Bengali (`bn`) - UI & Typography ready

---

## 2. Core Architectural Principles

### Principle 1: Separation of UI Localization and Educational Content
- **UI Localization**: Short, interface-bound strings (buttons, navigation, form labels, tooltips, validation messages, system toasts, and document metadata). Managed via namespace-organized JSON/TypeScript translation dictionaries.
- **Educational Content**: Long-form, pedagogical content (founder vision letter, OS keyboard configuration instructions, lesson syllabi, stories, poems, and finger guides). Managed via structured JSON schemas and dedicated content loaders in `client/src/content/`.

### Principle 2: Separation of UI Language and Typing Language
The user's interface language is completely decoupled from their typing practice session:
- A user can view the interface and educational explanations in Hindi (`hi`) or English (`en`) while practicing typing in Tamil 99 (`ta`).
- Changing the site UI language in `SiteLanguageSelector` updates the `UiLanguageContext`, document title, and typographic font variables, but **never** alters the active keyboard layout, Tamil 99 finite state machine, or typing lesson stream.

### Principle 3: Data-Driven React Components
- Eliminates hardcoded inline conditional checks such as `{isTamil ? 'தமிழ்' : 'English'}`.
- Eliminates duplicate JSX trees for different languages (such as the legacy 320-line duplicate tree in `VisionPage.tsx`).
- React components render structured data returned by hooks (`useTranslation()`, `useVisionContent()`) and apply generic typography classes (`.font-script`).

### Principle 4: Zero Unnecessary Dependencies
- Rather than importing heavy external libraries like `react-i18next` that add bundle bloat and migration friction, TypeBharat's custom i18n runtime is expanded into a modular, zero-dependency architecture.
- Full support for React Context, dot-notation key resolution, `{param}` interpolation, multi-tier fallback, and document metadata.

### Principle 5: Centralized Typography Engine
- Script-specific fonts and line-heights are managed centrally via CSS custom properties (`--font-ui-script`, `--line-height-scale`) and HTML root attributes (`data-ui-lang`, `data-script`, `lang`, `dir`).
- Components simply use the Tailwind utility `.font-script`, which dynamically resolves to the appropriate Google Font (Noto Sans Tamil, Noto Sans Devanagari, Noto Sans Telugu, etc.) depending on the active language.

---

## 3. High-Level Architecture Diagram

```
+-----------------------------------------------------------------------------------+
|                                React Application                                  |
|            (App.tsx, Routes, Header Nav, Footer, SiteLanguageSelector)            |
+-----------------------------------------------------------------------------------+
                                          |
         +--------------------------------+-------------------------------+
         |                                                                |
         v                                                                v
+-------------------------------+                               +-------------------+
|     UiLanguageContext         |                               |  LanguageContext  |
|  (Active UI Language: hi, ta) |                               | (Typing IME: ta)  |
+-------------------------------+                               +-------------------+
         |                                                                |
         +--------------+-----------------------------+                   |
         |              |                             |                   |
         v              v                             v                   v
+----------------+ +--------------------+ +--------------------+ +------------------+
|  Translation   | |     Typography     | |  Content Loaders   | |  Typing Engine   |
|    Resolver    | |      Registry      | | (Vision, OS Guides)| | (InputEngine.ts, |
| (4-Tier Lookup)| |(--font-ui-script,  | | (src/content/...)  | | Tamil99Engine)   |
+----------------+ |  lang, dir, scale) | +--------------------+ +------------------+
         |         +--------------------+              |                  |
         v                                             v                  v
+----------------+                              +--------------+ +------------------+
| In-Memory &    |                              | Structured   | | Virtual Keyboard |
| Public Locales |                              | Content JSON | | & Lesson Player  |
+----------------+                              +--------------+ +------------------+
```

---

## 4. Directory Structure & Layer Responsibilities

```text
client/
├── public/
│   └── locales/                     <-- Static namespace JSON bundles for all languages
│       ├── en/ (common, navigation, home, vision, tutorial, kids, speed-test, dashboard, auth)
│       ├── ta/ (...)
│       ├── hi/, te/, kn/, ml/, mr/, bn/ (...)
│
├── src/
│   ├── app/
│   │   ├── App.tsx                  <-- Top-level UI shell with .font-script integration
│   │   ├── index.css                <-- Google Fonts imports and .font-script definition
│   │   └── providers.tsx            <-- Root provider tree (UiLanguageProvider, LanguageProvider)
│   │
│   ├── content/                     <-- Structured educational content (Separated from UI)
│   │   ├── os-guides/               <-- OS setup guides (Windows, Mac, Linux) per language
│   │   ├── vision/                  <-- Founder vision letter and manifesto per language
│   │   └── types/                   <-- Schemas for long-form content
│   │
│   ├── features/                    <-- Domain features using data-driven components
│   │   ├── curriculum/              <-- Multilingual curriculum titles, descriptions, helpers
│   │   ├── keyboard/                <-- Virtual keyboard and Typing Language context
│   │   ├── kids/                    <-- Kids mode curriculum and letter cards
│   │   ├── lessons/                 <-- CourseMap, LessonPlayer, and ResultsModal
│   │   └── progress/                <-- Dashboard statistics and language labels
│   │
│   └── shared/
│       ├── i18n/                    <-- Zero-dependency i18n runtime
│       │   ├── config.ts            <-- Default, fallback languages, and namespaces
│       │   ├── types.ts             <-- UiLanguage, TranslationKey, and translation interfaces
│       │   ├── interpolation.ts     <-- Parameter interpolation engine ({param})
│       │   ├── translationResolver.ts <-- 4-tier resolution and dictionary registry
│       │   ├── translationLoader.ts <-- Dynamic namespace loader with fetch caching
│       │   ├── utils.ts             <-- Storage persistence, browser detection, metadata
│       │   ├── UiLanguageContext.tsx<-- React Context provider and useTranslation hook
│       │   ├── validation/          <-- Automated parity and placeholder validators
│       │   └── workflow/            <-- Translation status lifecycle and AI provider interfaces
│       │
│       ├── languages/
│       │   └── languageRegistry.ts  <-- Central registry of language metadata and capabilities
│       │
│       └── typography/
│           └── typographyRegistry.ts<-- Root CSS variables and script typography manager
```

---

## 5. Translation Resolution Pipeline (4-Tier Fallback)

When a component calls `t('home.heroTitlePart1')`:

```mermaid
flowchart TD
    Start["Call t(key, params)"] --> Tier1{"Key exists in active language dictionary?"}
    Tier1 -- Yes --> Formatter["Interpolate parameters ({param}) and return text"]
    Tier1 -- No --> Tier2{"Key exists in English reference dictionary?"}
    Tier2 -- Yes --> WarnTier2["Return English text (Graceful fallback)"]
    Tier2 -- No --> Tier3{"Is NODE_ENV === 'development'?"}
    Tier3 -- Yes --> ConsoleWarn["Emit console.warn: Missing translation"] --> Tier4["Return raw key string"]
    Tier3 -- No --> Tier4
```

1. **Tier 1 (Active Language)**: Looks up the requested key in `dictionaries[activeLang]`.
2. **Tier 2 (English Fallback)**: If missing or empty in active language, looks up in `dictionaries['en']`.
3. **Tier 3 (Dev Warning)**: Emits a descriptive development warning if the key is completely unmapped.
4. **Tier 4 (Safe Key Return)**: Returns the raw key string, guaranteeing the UI never crashes or renders blank spaces.

---

## 6. Typography & Script Management

Indian scripts have distinct typographic requirements:
- Tamil, Devanagari, and Kannada require proportional vertical line-heights to prevent matras and viramas from clipping.
- Urdu and Sindhi (future) require Right-to-Left (`dir="rtl"`).

The Typography Registry dynamically manages document root properties on every language change:
```typescript
// Automatically applied to <html> element:
html.lang = meta.code;
html.dir = meta.direction;
html.dataset.uiLang = meta.code;
html.dataset.script = meta.script;
html.style.setProperty('--font-ui-script', meta.fontFamily);
html.style.setProperty('--line-height-scale', String(meta.lineHeightScale));
```

In Tailwind CSS:
```css
.font-script {
  font-family: var(--font-ui-script, 'Inter', sans-serif);
  line-height: var(--line-height-scale, 1.5);
}
```

Components simply apply `className="font-script"` without any ternary conditionals.

---

## 7. Performance & Bundle Size Optimization

1. **In-Memory Core Dictionaries**: Reference English (`en`) and complete Tamil (`ta`) dictionaries are bundled synchronously to guarantee instantaneous initial render and zero layout shift.
2. **On-Demand Public Namespaces**: Additional languages and non-critical namespaces are loaded asynchronously from `client/public/locales/${lang}/${ns}.json`.
3. **Memoized Key Resolution**: Resolved strings are memoized in the translation resolver.
4. **Zero Heavy Dependencies**: Preserves a tiny bundle footprint without including 45KB+ external i18n libraries.

