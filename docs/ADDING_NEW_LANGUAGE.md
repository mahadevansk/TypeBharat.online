# Guide: Adding a New Language to TypeBharat

This step-by-step guide explains how software engineers can onboard a new Indian language into TypeBharat.

Due to the modular architecture, **you do not need to modify existing React pages or presentation components**. Adding a new language is purely a declarative registration and content provision process.

---

## Overview of Steps

| Step | Area | File Location | Responsibility |
|---|---|---|---|
| **1** | Language Registry | `client/src/shared/languages/languageRegistry.ts` | Define language code, script, native name, and capabilities |
| **2** | Typography Engine | `client/src/shared/typography/typographyRegistry.ts` & `client/src/app/index.css` | Configure font family, line height scale, and Google Fonts import |
| **3** | UI Translations | `client/public/locales/<lang>/` | Add namespace JSON files (`common.json`, `navigation.json`, etc.) |
| **4** | Long-Form Content | `client/src/content/vision/<lang>.json` & `os-guides/<lang>.json` | Provide translated founder vision letter and OS setup guides |
| **5** | (Optional) Typing Engine | `client/src/languages/<lang>/` | Provide physical keyboard layout, IME mapping, and practice corpus |
| **6** | Verification | Test suite & build | Run `npm test`, `npm run typecheck`, and `npm run build` |

---

## Step 1: Register the Language in the Language Registry

Open `client/src/shared/languages/languageRegistry.ts`.

Add the new language configuration to the `SUPPORTED_LANGUAGES` record:

```typescript
export const SUPPORTED_LANGUAGES: Record<string, LanguageMeta> = {
  // ... existing languages (en, ta, hi, te, kn, ml, mr, bn)
  gu: {
    code: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    script: 'Gujarati',
    direction: 'ltr',
    fontFamily: "'Noto Sans Gujarati', sans-serif",
    lineHeightScale: 1.6,
    capabilities: {
      ui: true,        // Enable in site UI language selector
      content: false,  // Enable long-form curriculum when translated
      typing: false,   // Enable virtual keyboard once layout is built
    },
  },
};
```

---

## Step 2: Configure Typography and Fonts

### 1. Import Web Font in `client/src/app/index.css`
Add the Google Font `@import` at the top of `index.css`:
```css
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;500;600;700&display=swap');
```

### 2. Verify Typography Registry
Open `client/src/shared/typography/typographyRegistry.ts`. Ensure the language code maps to its font family:
```typescript
const SCRIPT_FONT_MAP: Record<string, { font: string; scale: number }> = {
  // ...
  gu: { font: "'Noto Sans Gujarati', sans-serif", scale: 1.6 },
};
```

The system will automatically apply `fontFamily` and `lineHeightScale` via `--font-ui-script` whenever the user selects Gujarati.

---

## Step 3: Provide UI Translation Namespaces

Generate the namespace structure automatically:
```bash
cd client
npm run locales:generate
```
This creates `client/public/locales/gu/` containing:
- `common.json`
- `navigation.json`
- `home.json`
- `vision.json`
- `tutorial.json`
- `kids.json`
- `speed-test.json`
- `dashboard.json`
- `auth.json`

Each file starts with draft metadata and inherits English keys as fallback until translated:
```json
{
  "_meta": {
    "language": "gu",
    "name": "Gujarati",
    "namespace": "navigation",
    "status": "draft"
  },
  "nav": {
    "home": "Home",
    "vision": "Vision & Tamil 99"
  }
}
```

Translators can update the values directly or using the translation workflow.

---

## Step 4: Add Long-Form Educational Content

Long-form content lives in `client/src/content/`:

1. **Founder's Vision**:
   Create `client/src/content/vision/gu.json` conforming to `FounderVisionContent`:
   ```json
   {
     "salutation": "નમસ્તે,",
     "paragraphs": [ ... ],
     "signoff": "આપનો વિશ્વાસુ,",
     "founderName": "પ્રતિભાશાળી સ્થાપક"
   }
   ```
   *(If not provided, the content loader automatically falls back to `en.json` without breaking the page).*

2. **OS Setup Guides**:
   Create `client/src/content/os-guides/gu.json` with setup instructions for Windows, macOS, and Linux.

---

## Step 5: (Optional) Enable Typing Engine & Keyboard Practice

If you are also introducing native keyboard practice for this language (e.g., Gujarati InScript layout):

1. Create `client/src/languages/gujarati/`:
   - `index.ts` (implementing `LanguageDefinition`)
   - `layout.ts` (physical ANSI key mappings)
   - `practiceTexts.ts` (authentic literature and speed test paragraphs)
2. Register in `client/src/languages/index.ts`:
   ```typescript
   import { gujaratiLanguage } from './gujarati';
   registry.register(gujaratiLanguage);
   ```
3. Update capability in `languageRegistry.ts`:
   ```typescript
   capabilities: {
     ui: true,
     content: true,
     typing: true, // Now active for typing tutor!
   }
   ```

---

## Step 6: Automated Verification

Run the complete test suite and verification commands:
```bash
cd client
npm test
npm run typecheck
npm run build
```

Expected output:
- All unit and integration tests pass (153+ tests).
- Zero TypeScript compilation errors.
- Clean Vite production build.

