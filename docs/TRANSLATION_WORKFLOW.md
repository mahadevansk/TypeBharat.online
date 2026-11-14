# TypeBharat: Translation Workflow & Automation Guide

This document outlines the operational translation workflow for TypeBharat, including translation status management, automated parity validation, AI-assisted translation batching, and the future web-based translation administration interface.

---

## 1. The Translation Lifecycle State Machine

Every individual key and namespace in TypeBharat progresses through a structured status lifecycle:

```
                  ┌─────────────┐
                  │   missing   │ (Key in English reference, not in target)
                  └──────┬──────┘
                         │
        (AI draft generated or first pass contributed)
                         ▼
                  ┌─────────────┐
                  │    draft    │ (Machine translation or unreviewed text)
                  └──────┬──────┘
                         │
             (Linguistic review commenced)
                         ▼
                  ┌─────────────┐
                  │  in_review  │ (Community/peer review active)
                  └──────┬──────┘
                         │
            (Native speaker approved)
                         ▼
                  ┌─────────────┐
                  │  approved   │ (Production-ready text)
                  └──────┬──────┘
                         │
       (English source string modified in code)
                         ▼
                  ┌─────────────┐
                  │  outdated   │ (Requires re-review / re-translation)
                  └─────────────┘
```

### Definitions:
- `missing`: The string exists in `en` reference dictionary but has no entry in the target language.
- `draft`: Preliminary translation, either imported from an AI provider (e.g., Gemini API) or contributed without review.
- `in_review`: A contributor or community member has submitted an update that is awaiting maintainer sign-off.
- `approved`: Audited and verified by a native language maintainer. Deployed to production builds.
- `outdated`: The English source text was updated after the target string was approved, indicating the translation may no longer match the UI context.

---

## 2. Automated Parity & Placeholder Validation

TypeBharat includes an automated translation verification engine (`client/src/shared/i18n/validation/validateTranslations.ts`).

### Running Validation
Run the validator directly or as part of the test suite:
```bash
cd client
npm test src/shared/i18n/i18n.test.ts
```

### What Validation Checks
1. **Structural Parity**: Ensures every key present in `en.ts` exists in the target dictionary.
2. **Placeholder Integrity**: Verifies that `{param}` tokens in target translations match the exact tokens defined in English. If English has `{count}` and target has `{number}` or `{संख्या}`, the test fails with an informative error.
3. **Empty String Prevention**: Rejects whitespace-only or empty strings that would produce blank UI elements.

---

## 3. AI-Assisted Translation Integration

TypeBharat provides an extensible translation provider contract (`client/src/shared/i18n/workflow/translationWorkflow.ts`):

```typescript
export interface TranslationProvider {
  name: string;
  translate(text: string, fromLang: string, toLang: string, context?: string): Promise<string>;
  translateBatch?(
    items: Array<{ key: string; text: string; context?: string }>,
    fromLang: string,
    toLang: string
  ): Promise<Record<string, string>>;
}
```

### Plugging in Google Gemini API
An automated script can utilize the Gemini 1.5/2.0 API with structured system prompts:
```typescript
import { GoogleGenAI } from '@google/genai';

export class GeminiTranslationProvider implements TranslationProvider {
  name = 'Gemini-2.0';
  private ai: GoogleGenAI;

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  async translate(text: string, fromLang: string, toLang: string, context?: string): Promise<string> {
    const prompt = `You are an expert translator for Indian languages.
Translate the following software UI string from ${fromLang} to ${toLang}.
Rules:
1. Preserve all placeholders like {param} exactly.
2. Keep layout names like "Tamil 99", "QWERTY", "InScript" intact.
3. Use respectful, standard polite forms.
Context: ${context || 'Typing tutor user interface'}
Source: "${text}"
Output only the translated text.`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
    });
    return response.text?.trim() || text;
  }
}
```

Translations produced by AI are automatically tagged with `status: "draft"` until reviewed by a native speaker.

---

## 4. Future Web-Based Translation Admin Interface

To enable community contributors and linguists to translate TypeBharat without using Git or editing JSON files in code editors, a web-based Translation Admin panel is planned:

### Architecture of Admin Interface
1. **Route**: `/admin/translations` (protected by Supabase Auth with `role: "translator"` or `"admin"` in `user_profiles`).
2. **Features**:
   - **Language Dashboard**: Visual progress bars showing percentage completion (`approved` vs `draft` vs `missing`).
   - **Filter by Status**: View all `missing` or `outdated` strings for a selected language.
   - **Side-by-Side Editor**: English reference string on the left, target language input on the right with virtual keyboard assistance.
   - **One-Click AI Draft**: Button to fetch a suggested draft from Gemini API.
   - **Validation Warning**: In-browser real-time check ensuring `{params}` are intact before saving.
   - **Direct Export / Supabase Sync**: Saves draft translations to Supabase database table `i18n_translations` with fallback export to static JSON.

