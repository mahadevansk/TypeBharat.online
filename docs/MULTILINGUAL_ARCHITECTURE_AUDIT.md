# TypeBharat Multilingual Architecture Technical Audit Report

> **Document Version**: 2.0  
> **Date**: 2026-11-14  
> **Scope**: Repository-wide audit of TypeBharat (`typebharat.online`) for internationalization (i18n), localized text rendering patterns, content vs. UI separation, and architectural readiness for multi-language scaling (English, Tamil, Hindi, Telugu, Kannada, Malayalam, Marathi, Bengali).

---

## Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [Current Architecture Deep-Dive](#2-current-architecture-deep-dive)
3. [Language-Selection and Resolution Flow](#3-language-selection-and-resolution-flow)
4. [Translation Structure and Dictionaries](#4-translation-structure-and-dictionaries)
5. [Repository-Wide Translation Coverage](#5-repository-wide-translation-coverage)
6. [Audit of All Text Rendering Patterns](#6-audit-of-all-text-rendering-patterns)
7. [In-Depth Analysis: VisionPage.tsx](#7-in-depth-analysis-visionpagetsx)
8. [Analysis: Content vs. UI Translations](#8-analysis-content-vs-ui-translations)
9. [Scalability, Maintainability & Technical Debt](#9-scalability-maintainability--technical-debt)
10. [Three Architectural Options for Scaling](#10-three-architectural-options-for-scaling)
11. [Migration Plan & Affected Files Matrix](#11-migration-plan--affected-files-matrix)

---

## 1. Executive Summary

TypeBharat currently operates with **two distinct, decoupled language systems**:

1. **Site UI Localization System (`UiLanguageContext`)**: A custom, zero-dependency React context that currently supports exactly two languages: English (`en`) and Tamil (`ta`). It persists the user's choice to `localStorage` under `typebharat_ui_language` and handles document titles and metadata.
2. **Typing Engine & Layout Registry (`LanguageContext` + `registry.ts`)**: A data-driven registry designed for Indian typing languages (`ta` for Tamil99, `hi` for Hindi InScript, `kn` for Kannada KGP; 13 Indian languages cataloged in `catalog.ts`). This controls the virtual keyboard layout, physical key interception, and in-browser IME composition.

### Key Audit Findings

- **UI Localization is Strictly Hardcoded to Bilingual**: The TypeScript type `UiLanguage = 'en' | 'ta'` in `client/src/shared/i18n/types.ts` is a closed union. Adding any third language (e.g., Hindi, Telugu) breaks the type contract and requires code modifications across core context files.
- **Widespread Text Rendering Anti-Patterns**: Out of the entire codebase, only a few components (such as `NotFoundPage`, `AuthModal`, `SoundSettingsControl`, and parts of `SpeedTestPage`) use centralized `t('key')` calls cleanly. The rest of the codebase is heavily contaminated with:
  - **Inline conditional branching** (`isTamil ? 'தமிழ்...' : 'English...'`) across ~85 locations.
  - **Hardcoded bilingual data structures** (e.g., `OSGuide: { en: string; ta: string }[]` in `VisionPage.tsx`, `KidLetterInfo: { wordTa: string; wordEn: string }` in `kidsCurriculum.ts`).
  - **Entire duplicate JSX trees**: `VisionPage.tsx` renders ~320 lines of completely duplicated JSX trees for Tamil vs. English Founder's Letters.
  - **Hardcoded Typography Classes**: Font classes like `${isTamil ? 'font-tamil' : ''}` are manually applied to hundreds of JSX elements rather than being controlled centrally at the root or typography layer.
- **Entanglement of UI and Learning Content**: Educational explanations (OS setup guides, typing curriculum descriptions, grammar rules, kids letter associations) are mixed into UI components instead of being managed as multilingual content collections.

---

## 2. Current Architecture Deep-Dive

### 2.1 i18n Library / Implementation
The application uses a **100% custom i18n implementation** with zero external dependencies (no `react-i18next`, no `react-intl`, no FormatJS). The system is built with:
- React Context API (`createContext`, `useContext`)
- TypeScript recursive mapped types for type-safe dot-notation keys
- Custom dot-notation key traversal (`getValueByPath`)
- Custom `{param}` interpolation engine (`interpolate`)

### 2.2 Core Files and Responsibilities
- `client/src/shared/i18n/types.ts`: Hardcoded types (`UiLanguage = 'en' | 'ta'`, `TranslationKey`, `TranslationDictionary`).
- `client/src/shared/i18n/UiLanguageContext.tsx`: React Context Provider, state management, hook exports (`useTranslation`, `useDocumentMetadata`).
- `client/src/shared/i18n/utils.ts`: Key resolution algorithm, fallback chain, localStorage persistence, document metadata updater.
- `client/src/shared/i18n/locales/en.ts`: Source-of-truth TypeScript dictionary (~452 lines, ~290 keys).
- `client/src/shared/i18n/locales/ta.ts`: Tamil translation dictionary (~454 lines, typed against `en.ts`).
- `client/src/shared/i18n/i18n.test.ts`: Vitest test suite (13 test cases verifying structural parity, interpolation, persistence, and fallback).

### 2.3 Provider Placement in Component Tree
Located in `client/src/app/providers.tsx` (Lines 20–25):

```tsx
<UiLanguageProvider>          {/* Outermost: UI Localization */}
  <AuthProvider>              {/* Supabase Authentication */}
    <LanguageProvider>        {/* Typing Practice Script & Layout */}
      <KeyboardSoundProvider> {/* Web Audio Feedback */}
        {children}
      </KeyboardSoundProvider>
    </LanguageProvider>
  </AuthProvider>
</UiLanguageProvider>
```

`UiLanguageProvider` wraps the entire application outside `RouterProvider`, making translations accessible to all routes, modals, and error boundaries.

---

## 3. Language-Selection and Resolution Flow

### Flow Diagram

```
User Action (SiteLanguageSelector dropdown)
   │
   ▼
setLanguage('ta') in UiLanguageContext.tsx
   │
   ├── 1. Updates React state: setLanguageState('ta')
   ├── 2. Persists to localStorage: 'typebharat_ui_language' = 'ta'
   └── 3. DOM Updates:
          ├── document.documentElement.lang = 'ta'
          ├── document.title = Localized route title
          └── meta[name="description"] = Localized description
   │
   ▼
Context value memoized -> React re-render triggers across consumers
   │
   ▼
Components invoke t('nav.home')
   │
   ▼
getTranslationValue('ta', 'nav.home', params)
   │
   ├── Step 1: Traverse ta dictionary via dot-notation
   ├── Step 2: If undefined or empty string -> Fallback to en dictionary
   ├── Step 3: If still undefined -> Return raw key string ('nav.home')
   └── Step 4: Run interpolate() for {placeholder} substitution
```

### Persistence and Fallback Logic
1. **Initial Resolution**: Reads `localStorage.getItem('typebharat_ui_language')`. If `'en'` or `'ta'`, uses it. If absent, checks `navigator.languages` for any language tag starting with `'ta'` (e.g., `ta-IN`). Otherwise defaults to `'en'`.
2. **Missing Key Handling**: If a key exists in English but is missing or empty in Tamil, it falls back to the English string. If absent in English as well, it returns the raw key string without crashing the UI.

---

## 4. Translation Structure and Dictionaries

The translation dictionary is partitioned into 17 top-level namespaces:

| Section | Leaf Keys | Description |
|---|---|---|
| `nav` | 14 | Desktop and mobile header links, authentication buttons, theme switcher |
| `typingLanguage` | 16 | Language selector modal, search input, status notices |
| `siteLanguage` | 6 | UI switcher labels and aria metadata |
| `sound` | 12 | Audio profile drawer, volume labels, typewriter sound settings |
| `footer` | 7 | Footer links, mission disclaimer, dynamic copyright |
| `home` | 28 | Hero headings, standard keyboard comparison cards, feature highlights |
| `tutorial` | 12 | Course map header, progress badges, status labels |
| `lessonPlayer` | 19 | Active typing stage HUD, accuracy labels, feedback prompts |
| `resultsModal` | 13 | Star ratings, WPM metrics, ISTM formula note, retry actions |
| `speedTest` | 38 | Duration buttons, timers, live speed HUD, results modal |
| `dashboard` | 17 | Metrics cards, session history table headers, guest alert |
| `auth` | 13 | Login/signup modal, input placeholders, error messages |
| `keyboard` | 31 | Finger names (`left-pinky`, etc.), guidance tooltips |
| `common` | 1 | Generic shared actions (`close`) |
| `kids` | 42 | Stage labels, playful guidance prompts, celebration modals |
| `notFound` | 5 | 404 page headings and recovery navigation |
| `errorPage` | 4 | Route error boundary messages and reload action |
| `meta` | 12 | Route-specific document titles and SEO descriptions |

**Total active keys**: ~290 per locale file (`en.ts` and `ta.ts`).

---

## 5. Repository-Wide Translation Coverage

| Feature / Module | Current Implementation | Translation Mechanism | Hardcoded Text Present | Multi-Language Readiness |
|---|---|---|---|---|
| **App Shell, Navigation & Footer** (`App.tsx`, `routes.tsx`) | Fully centralised | `useTranslation()` / `t()` | Brand name "TypeBharat" | **Fully centralised** |
| **Site Language Selector** (`SiteLanguageSelector.tsx`) | Dropdown menu | `useTranslation()` | `UI_LANGUAGES` array hardcoded to `['en', 'ta']` | **Partially centralised** (blocked by array) |
| **Typing Language Selector** (`TypingLanguageSelector.tsx`) | Searchable modal | `useTranslation()` + `catalog.ts` | Language catalog descriptions in English | **Partially centralised** |
| **Auth Modal** (`AuthModal.tsx`) | Centralised dialog | `useTranslation()` / `t()` | Fallback to raw Supabase error string | **Fully centralised** |
| **Sound Settings** (`SoundSettingsControl.tsx`) | Centralised drawer | `useTranslation()` / `t()` | None | **Fully centralised** |
| **Error Boundary** (`RouteErrorBoundary.tsx`) | Centralised error page | `useTranslation()` / `t()` | None | **Fully centralised** |
| **404 Page** (`NotFoundPage.tsx`) | Centralised page | `useTranslation()` / `t()` | Numeric string `404` | **Fully centralised** |
| **Home Page** (`HomePage.tsx`) | Hybrid implementation | `t()` + inline `isTamil` conditionals | Founder's note teaser (L508–532), comparison badges | **Partially centralised** |
| **Founder's Vision Page** (`VisionPage.tsx`) | Severe hardcoded bilingual | Only 4 `t()` keys; ~60+ inline bilingual pairs | Complete 320-line duplicated JSX letter, 18 OS guide steps | **Hardcoded bilingual** |
| **Tutorial & Course Map** (`TutorialPage.tsx`, `CourseMap.tsx`) | Hybrid implementation | `t()` for UI; curriculum hardcoded in Tamil | Lesson descriptions unconditionally Tamil (`lesson.descriptionTamil`) | **Partially centralised** |
| **Lesson Player** (`LessonPlayer.tsx`, `LessonResultsModal.tsx`) | Hybrid implementation | `t()` for controls; engine hardcoded to Tamil99 | Hardcoded import of `tamil99Layout` and `getNextTamil99Keystroke` | **Partially centralised** |
| **Kids Learning Section** (`KidsPage.tsx`, `KidsHomePage.tsx`, `LetterCard.tsx`) | Bilingual UI + Hardcoded Tamil content | `t()` for UI game prompts; `kidsCurriculum.ts` for letters | Letters data (`wordTa`, `wordEn`, `pronunciation`) hardcoded to Tamil99 | **Partially centralised** |
| **Speed Test Page** (`SpeedTestPage.tsx`) | Mostly centralised UI; Tamil-specific literature | `t()` for test arena controls (~40 keys) | Literature categories (L486–493), tier labels hybrid | **Partially centralised** |
| **Dashboard** (`Dashboard.tsx`, `DashboardPage.tsx`) | Centralised UI; hardcoded language labels | `t()` for metrics and tables | `getLangLabel()` helper (L7–14) hardcoded for `ta`, `hi`, `kn` | **Partially centralised** |
| **Virtual Keyboard & Hand Guide** (`VirtualKeyboard.tsx`, `Tamil99StructureDiagram.tsx`) | Coupled to Tamil99 | Props `isTamil?: boolean` with inline conditionals | Keyboard labels, Grantha descriptions hardcoded inline | **Hardcoded bilingual** |
| **Tamil Literature Corpus** (`languages/tamil/literature/`) | Domain-specific content | None (Data objects) | 100% Tamil literary text (Bharathiar, Gandhi, etc.) | **Tamil only** (Domain content) |

---

## 6. Audit of All Text Rendering Patterns

### Pattern A: Centralised Translations (`t('key')`)
Cleanly used for standard UI controls and headings.
- `client/src/app/App.tsx` Lines 73–78:
  ```typescript
  { to: '/', label: t('nav.home'), icon: <Home size={17} />, end: true, key: 'home' },
  { to: '/vision', label: t('nav.vision'), icon: <Quote size={17} />, key: 'vision' },
  ```
- `client/src/pages/SpeedTestPage.tsx` Lines 383–386:
  ```typescript
  <h1>{t('speedTest.title')}</h1>
  <p>{t('speedTest.subtitle')}</p>
  ```

### Pattern B: Inline Conditional Translations (`isTamil ? ... : ...`)
Found in **~85 instances** across the codebase.
- **Direct Content Switching Anti-pattern**:
  - `client/src/pages/HomePage.tsx` Lines 508–509:
    ```typescript
    {isTamil ? 'நிறுவனர் உரை' : "Founder's Vision"}
    ```
  - `client/src/pages/VisionPage.tsx` Line 577:
    ```typescript
    {isTamil ? 'தமிழ் 99 விசைப்பலகை என்றால் என்ன?' : 'What is Tamil 99 Keyboard?'}
    ```
- **Hybrid Anti-pattern (Tamil hardcoded, English translated)**:
  - `client/src/pages/HomePage.tsx` Line 24:
    ```typescript
    titleSub: isTamil ? 'இரு கை சமநிலை' : t('home.features.splitTitleTa')
    ```
  - `client/src/pages/SpeedTestPage.tsx` Lines 348–349:
    ```typescript
    title: isTamilUi ? 'மின்னல் வேகம்' : t('speedTest.tierExpert')
    ```
- **Conditional Font Class Switching**:
  - `client/src/app/App.tsx` Line 117:
    ```typescript
    <span className={language === 'ta' ? 'font-tamil' : ''}>{item.label}</span>
    ```

### Pattern C: Language-Specific Data Structures
Data contracts that explicitly assume only English and Tamil exist:
- **`OSGuide` Interface** in `client/src/pages/VisionPage.tsx` Lines 25–34:
  ```typescript
  interface OSGuide {
    icon: typeof Monitor;
    title: string;        // English
    nativeTitle: string;  // Tamil
    steps: {
      en: string;
      ta: string;
    }[];
    shortcut?: string;
  }
  ```
- **`KidLetterInfo` and `KidLessonStep`** in `client/src/features/kids/types.ts` Lines 3–25:
  ```typescript
  export interface KidLetterInfo {
    char: string;
    name: string;
    wordTa: string;          // Hardcoded Tamil
    wordEn: string;          // Hardcoded English
    pronunciation: string;
  }
  export interface KidLessonStep {
    customPromptTa?: string; // Hardcoded Tamil
    customPromptEn?: string; // Hardcoded English
  }
  ```
- **`CurriculumLesson`** in `client/src/features/curriculum/curriculumData.ts` Lines 31–40:
  ```typescript
  export interface CurriculumLesson {
    titleTamil: string;
    titleEnglish: string;
    descriptionTamil: string; // Missing descriptionEnglish
  }
  ```
- **`Dashboard Language Label Resolver`** in `client/src/features/progress/components/Dashboard.tsx` Lines 7–14:
  ```typescript
  const getLangLabel = (code: string, isTa: boolean) => {
    switch (code) {
      case 'ta': return { name: isTa ? 'தமிழ்' : 'Tamil', flag: '🇮🇳' };
      case 'hi': return { name: isTa ? 'இந்தி' : 'Hindi', flag: '🇮🇳' };
      case 'kn': return { name: isTa ? 'கன்னடம்' : 'Kannada', flag: '🇮🇳' };
      default: return { name: code.toUpperCase(), flag: '🌐' };
    }
  };
  ```

### Pattern D: Separate Language-Specific JSX Blocks
- **VisionPage Founder's Letter** (`client/src/pages/VisionPage.tsx` Lines 228–550):
  - Lines 228–388: ~160 lines of JSX for the Tamil letter (`வணக்கம்!`, `என் கனவு...`, `மதுரை மகாதேவன்`).
  - Lines 389–549: ~160 lines of JSX for the English letter (`My Dream...`, `Madurai Mahadevan`).
  - The two trees have divergent DOM structures, different paragraph layouts, and distinct inline styling.

### Pattern E: Hardcoded Content Bypassing i18n
- **`CourseMap.tsx`** Lines 161–163:
  ```typescript
  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 font-tamil">
    {lesson.descriptionTamil}
  </p>
  ```
  Rendered unconditionally in Tamil even when UI language is English.
- **`SpeedTestPage.tsx`** Lines 486–493:
  Literature filter categories (`'All Literature'`, `'Bharathiar'`, etc.) are hardcoded inline via chained ternaries.

---

## 7. In-Depth Analysis: VisionPage.tsx

`VisionPage.tsx` (990 lines) is currently the central bottleneck to multilingual scaling:

1. **Near-Zero Translation Coverage**: Despite importing `useTranslation`, only 4 translation keys are called on the entire page (`meta.visionTitle`, `meta.visionDesc`, `home.startLearning`, `home.speedTest`).
2. **Duplicated Founder Letter**: Lines 228 to 550 split into `{isTamil ? (<div className="tamil-letter">...</div>) : (<div className="english-letter">...</div>)}`. To add Hindi, a developer would currently have to copy-paste another 160 lines of JSX for a `{isHindi ? ... : ...}` branch.
3. **OS Configuration Guides**: The 3 OS guides (Windows, macOS, Linux) contain 18 steps represented as `{ en: string, ta: string }`. Adding 6 more Indian languages would turn each step into a cumbersome 8-property object.
4. **Typographic Tweaks**: Throughout the page, line heights and font sizes are conditionally set (`${isTamil ? 'text-xl leading-relaxed font-tamil' : 'text-lg'}`). This should be abstracted into a semantic typographic scale.
5. **Coupled to Tamil99**: The page directly embeds `<Tamil99StructureDiagram>` and discusses Tamil99-specific history and keyboard layout. Under a multi-language platform, this educational content needs to adapt based on either the user's UI language or their active typing language.

---

## 8. Analysis: Content vs. UI Translations

A major architectural insight from this audit is the distinction between **UI Translations** and **Learning Content**:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        TYPEBHARAT ARCHITECTURE                         │
├──────────────────────────────────┬─────────────────────────────────────┤
│         UI TRANSLATIONS          │          LEARNING CONTENT           │
├──────────────────────────────────┼─────────────────────────────────────┤
│ Buttons, Navigation, Modals,     │ Typing Lessons, Exercises, Corpus,  │
│ Tooltips, Status Badges, Titles  │ OS Guides, Kids Letters & Phonics   │
├──────────────────────────────────┼─────────────────────────────────────┤
│ Governed by: UI Language (UiLang)│ Governed by: Typing Language / IME  │
│ (e.g., UI is in Hindi)           │ (e.g., User is typing Tamil99)      │
├──────────────────────────────────┼─────────────────────────────────────┤
│ Storage: JSON/TS locale files    │ Storage: Language Registry / Data   │
│ (`locales/en.json`, `hi.json`)   │ (`curriculum/`, `languages/<lang>/`) │
├──────────────────────────────────┼─────────────────────────────────────┤
│ Nature: 1-to-1 Key-value strings │ Nature: Structured pedagogy, regex, │
│ identical across all languages   │ keystroke maps, literary passages   │
└──────────────────────────────────┴─────────────────────────────────────┘
```

### Current Entanglement
- In `VisionPage.tsx`, the OS Setup Guide (learning content) is embedded directly into the UI component with hardcoded `{ en, ta }`.
- In `curriculumData.ts`, Tamil lesson descriptions are embedded in the curriculum data without English or other language equivalents.
- In `kidsCurriculum.ts`, word associations (`wordTa: 'அணில்'`, `wordEn: 'Squirrel'`) are hardcoded in the letter registry.

### Scalability Implication
A Hindi-speaking user learning Tamil99 needs the **UI and instructions in Hindi**, but the **typing target characters and keyboard layout in Tamil99**. Conversely, a Tamil-speaking user learning Hindi InScript needs the **UI in Tamil**, but the **typing exercises in Devanagari**. The architecture must treat UI Language and Typing Language as independent dimensions.

---

## 9. Scalability, Maintainability & Technical Debt

1. **Closed Type Union**: `type UiLanguage = 'en' | 'ta'` in `shared/i18n/types.ts` makes adding languages a compile-time failure across multiple modules.
2. **Boolean `isTamil` Flag in Context**: Exposing `isTamil: boolean` from `useTranslation()` has encouraged developers to write binary ternary statements throughout components instead of using translation keys.
3. **Direct Locale Import Bypass**: Components like `HomePage.tsx` and `TutorialPage.tsx` import `en.ts` and `ta.ts` directly to access array structures (FAQs, stats, features) because the current `t()` function only returns `string`.
4. **Hardcoded CSS Utility Classes**: Applying `font-tamil` conditionally inside components requires every component to know the exact font class for every language.
5. **Single-Language Curriculum Engine**: `LessonPlayer.tsx` directly imports `tamil99Layout` and `getNextTamil99Keystroke`. It cannot currently run a Hindi InScript or Kannada KGP lesson.
6. **No Dynamic Loading / Code Splitting**: All locale dictionaries and literature corpora are bundled synchronously into the main JS bundle, increasing initial load time as languages grow.

---

## 10. Three Architectural Options for Scaling

### Option A: Minimal Enhancement of Existing Implementation
*Keep custom i18n, expand types and utility helpers.*

- **Architecture**:
  - Expand `UiLanguage` union to `'en' | 'ta' | 'hi' | 'te' | 'kn' | 'ml' | 'mr' | 'bn'`.
  - Deprecate `isTamil` in `UiLanguageContext`; replace with helper `isLang(code)` or language-based CSS variables.
  - Enhance `t()` to support arrays and object paths (`tArray('home.faq')`).
  - Extract `VisionPage` and `HomePage` inline texts into `en.ts` and `ta.ts`.
- **Folder Structure**:
  ```
  client/src/shared/i18n/
  ├── types.ts
  ├── UiLanguageContext.tsx
  └── locales/
      ├── en.ts
      ├── ta.ts
      ├── hi.ts
      └── ...
  ```
- **Pros**: Zero new npm dependencies; preserves existing `t()` call patterns; low immediate cognitive lift.
- **Cons**: TypeScript compilation slows as locale `.ts` files grow; no lazy loading; doesn't solve the content-vs-UI separation for curriculum and OS guides.
- **Complexity**: Low.
- **Migration Effort**: ~3–5 days.
- **Suitability**: Short-term fix; will remain painful when scaling to 8+ languages.

---

### Option B: Centralised JSON-Based i18n Architecture (`i18next` / `react-i18next`)
*Industry standard translation management with namespaces and lazy-loaded JSON.*

- **Architecture**:
  - Adopt `i18next` and `react-i18next` with `i18next-http-backend` for chunked, on-demand loading of locale JSON files.
  - Namespaced translations: `common.json`, `nav.json`, `speedTest.json`, `vision.json`.
  - Global `lang` attribute on `<html>` drives CSS font-family cascading via CSS variables (`--font-active-script`), eliminating all `font-tamil` conditionals in React components.
  - Pluralization and interpolation handled out-of-the-box.
- **Folder Structure**:
  ```
  client/public/locales/
  ├── en/
  │   ├── common.json
  │   ├── nav.json
  │   ├── home.json
  │   ├── vision.json
  │   └── speedTest.json
  ├── ta/
  ├── hi/
  └── kn/
  client/src/shared/i18n/
  ├── i18n.ts             # i18next configuration
  └── LanguageProvider.tsx
  ```
- **Pros**: Clean JSON format compatible with external translation tools (Weblate, Crowdin); lazy-loaded language chunks; rich ecosystem (pluralization, date formatting); components become 100% language-agnostic.
- **Cons**: Introduces external dependencies; requires async translation loading considerations (Suspense or loading spinners during language switch).
- **Complexity**: Medium.
- **Migration Effort**: ~1.5–2 weeks.
- **Suitability**: Excellent for UI translations, but still requires a separate strategy for typing curriculum and literature content.

---

### Option C: Content-Driven Multilingual Architecture (Recommended)
*Unified separation of UI Translations, Content Collections, and IME Engines.*

- **Architecture**:
  - **Layer 1: UI Localization (JSON Namespaces via i18next)**: For all buttons, navigation, headers, and UI feedback.
  - **Layer 2: Content Registry (Collections Pattern)**: Educational content (OS Guides, Founder's Notes, Typing Curricula, Kids Phonics) defined as structured data collections with language fallbacks. Content schemas define multilingual fields via a generic `Localized<T>` type: `type Localized<T> = Record<string, T>`.
  - **Layer 3: Pluggable Curriculum & Engine Adapters**: Abstract `LessonPlayer` and `VirtualKeyboard` so they accept layout definitions from `registry.ts` and keystroke guides dynamically, enabling tutorials in any script.
  - **Layer 4: Automated Typographic Hierarchy**: The root HTML or layout wrapper injects dynamic font CSS variables based on `activeLanguage.code` and `uiLanguage`, removing all inline font classes.
- **Folder Structure**:
  ```
  client/
  ├── public/locales/                 # UI Translations (JSON)
  │   ├── en/{common,nav,home}.json
  │   ├── ta/{common,nav,home}.json
  │   └── hi/{common,nav,home}.json
  └── src/
      ├── content/                    # Educational & Long-form Content
      │   ├── vision/                 # Founder vision & history
      │   │   ├── founderLetter.en.md
      │   │   ├── founderLetter.ta.md
      │   │   └── osGuides.ts         # Localized OS guide data
      │   └── curriculum/             # Multi-language typing courses
      │       ├── types.ts
      │       ├── ta/ (tamil99.ts)
      │       ├── hi/ (inscript.ts)
      │       └── kn/ (kgp.ts)
      ├── languages/                  # IME Layouts & Literature Corpora
      │   ├── registry.ts
      │   ├── tamil/
      │   ├── hindi/
      │   └── kannada/
      └── shared/i18n/               # Localization runtime
  ```
- **Pros**:
  - Adding a new UI language only requires adding JSON files under `public/locales/<lang>/`.
  - Adding long-form articles (like Founder's Vision) uses clean Markdown/MDX without touching React JSX trees.
  - Fully decouples UI language from typing practice language.
  - True scalability across all 8+ Indian languages for both UI and learning curriculum.
- **Cons**: Requires restructuring content files and refactoring `VisionPage.tsx` and `LessonPlayer.tsx`.
- **Complexity**: Medium-High.
- **Migration Effort**: ~2.5–3.5 weeks.
- **Suitability**: Highest. Exactly addresses long-term maintenance pain and multi-language vision.

---

## 11. Migration Plan & Affected Files Matrix

### Core Framework Files
- `client/src/shared/i18n/types.ts`: Remove hardcoded union `UiLanguage`.
- `client/src/shared/i18n/UiLanguageContext.tsx`: Remove `isTamil` boolean; support multi-language resolution.
- `client/src/shared/i18n/utils.ts`: Update browser language detection for all 8 Indian language prefixes.
- `client/src/shared/components/SiteLanguageSelector.tsx`: Expand `UI_LANGUAGES` list to all supported UI languages.
- `client/src/app/index.css`: Import Google Fonts for Devanagari, Telugu, Kannada, Malayalam, Bengali.

### Pages Requiring Major De-duplication
- `client/src/pages/VisionPage.tsx`: Replace duplicated JSX blocks (~320 lines) and OS guides with content data/markdown.
- `client/src/pages/HomePage.tsx`: Replace inline `isTamil` conditionals with `t()` keys.
- `client/src/pages/TutorialPage.tsx`: Replace inline banner conditionals with `t()` keys.
- `client/src/pages/SpeedTestPage.tsx`: Extract literature category labels and tier labels into locale keys; add missing `useDocumentMetadata`.

### Feature Components Requiring Generalization
- `client/src/features/curriculum/curriculumData.ts`: Decouple `TAMIL99_CURRICULUM` into language-agnostic schema with multi-language descriptions.
- `client/src/features/lessons/components/LessonPlayer.tsx`: Remove hardcoded `tamil99Layout` import; inject active layout dynamically.
- `client/src/features/lessons/components/CourseMap.tsx`: Render localized lesson descriptions instead of hardcoded `descriptionTamil`.
- `client/src/features/kids/types.ts` & `kidsCurriculum.ts`: Generalize `wordTa` / `wordEn` to a flexible multilingual structure.
- `client/src/features/progress/components/Dashboard.tsx`: Replace hardcoded `getLangLabel()` switch statement with dynamic lookup from `catalog.ts` or i18n keys.
- `client/src/features/keyboard/components/Tamil99StructureDiagram.tsx`: Move labels to i18n dictionary.

