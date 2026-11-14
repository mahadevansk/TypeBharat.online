# TypeBharat: Educational Content Management Guide

This guide describes how to author, organize, and maintain long-form educational content in TypeBharat without touching React presentation components or UI translation dictionaries.

---

## 1. UI Strings vs. Educational Content

In TypeBharat, we strictly distinguish between two different types of text:

| Category | UI Strings | Educational Content |
|---|---|---|
| **Examples** | Button labels, menu headers, dialog titles, form inputs, tooltips | Founder manifesto, OS setup instructions, typing lessons, finger guides, stories, poems |
| **Storage** | `client/public/locales/<lang>/*.json` | `client/src/content/<domain>/<lang>.json` and `client/src/features/curriculum/` |
| **Structure** | Flat/shallow key-value maps with parameter tokens | Rich structured schemas (paragraphs, steps, exercises, character mappings) |
| **Lifespan** | Tied to UI component releases and interactions | Pedagogical, enduring curriculum materials |
| **Fallbacks** | Key-level fallback to English | Schema-level fallback to English |

---

## 2. Content Storage Locations

Educational content is organized into domain folders under `client/src/content/`:

```text
client/src/content/
├── types/
│   └── index.ts                 <-- TypeScript schemas for all content models
│
├── vision/                      <-- Founder's Letter and Vision Manifesto
│   ├── en.json                  <-- English reference
│   ├── ta.json                  <-- Tamil authentic translation
│   └── visionContentLoader.ts   <-- Content loader with schema validation & fallback
│
└── os-guides/                   <-- OS Keyboard Configuration Guides
    ├── en.json                  <-- English setup for Windows, Mac, Linux
    └── ta.json                  <-- Tamil setup for Windows, Mac, Linux
```

---

## 3. Content Schemas

### A. Founder's Vision Schema (`FounderVisionContent`)
Located in `client/src/content/types/index.ts`:

```typescript
export interface FounderVisionContent {
  badge: string;
  letterTitle: string;
  salutation: string;
  paragraphs: string[];
  signoff: string;
  founderName: string;
  founderTitle: string;
  organization: string;
}
```

**JSON Example (`client/src/content/vision/en.json`):**
```json
{
  "badge": "Founder's Vision",
  "letterTitle": "A Personal Letter on the Future of Indian Language Typing",
  "salutation": "Dear Learner,",
  "paragraphs": [
    "Just as QWERTY is the standard keyboard to type English fast on a computer, Indian languages have official computer standard keyboards...",
    "Learning to touch-type in your own script preserves cultural identity..."
  ],
  "signoff": "With warm regards,",
  "founderName": "TypeBharat Team",
  "founderTitle": "Founder & Maintainer",
  "organization": "TypeBharat Initiative"
}
```

### B. OS Setup Guide Schema (`OSGuidesContent`)
```typescript
export interface OSGuideItem {
  id: string;
  osName: string;
  iconName: string;
  steps: string[];
  tip?: string;
  badge?: string;
}

export interface OSGuidesContent {
  sectionTitle: string;
  sectionSubtitle: string;
  guides: OSGuideItem[];
}
```

**JSON Example (`client/src/content/os-guides/ta.json`):**
```json
{
  "sectionTitle": "கணினியில் தமிழ் 99 விசைப்பலகையை அமைப்பது எப்படி?",
  "sectionSubtitle": "Windows, macOS மற்றும் Linux இயங்குதளங்களில் அதிகாரப்பூர்வ தமிழ் 99 விசைப்பலகையை நிறுவும் எளிய வழிமுறைகள்.",
  "guides": [
    {
      "id": "windows",
      "osName": "Windows 11 / 10",
      "iconName": "windows",
      "badge": "அதிகாரப்பூர்வ அமைப்பு",
      "steps": [
        "அமைப்புகள் (Settings) > நேரம் மற்றும் மொழி (Time & Language) > மொழி மற்றும் பகுதி (Language & Region) செல்லவும்.",
        "தமிழ் (இந்தியா) மொழியைச் சேர்க்கவும்.",
        "மொழி விருப்பங்கள் (Language Options) சென்று 'Tamil 99' விசைப்பலகையைத் தேர்ந்தெடுக்கவும்."
      ],
      "tip": "விசைப்பலகையை விரைவாக மாற்ற Windows Key + Spacebar அழுத்தவும்."
    }
  ]
}
```

---

## 4. Fallback Architecture for Long-Form Content

Content loaders guarantee that if a specific language file is not yet translated, the application renders the authoritative English version without error:

```typescript
// visionContentLoader.ts
export function getFounderVisionContent(lang: string): FounderVisionContent {
  if (lang === 'ta') return visionTa;
  if (lang === 'en') return visionEn;
  // Fallback to English for any other language until translated
  return visionEn;
}
```

This prevents incomplete translations from producing blank screens or breaking pages.

---

## 5. Adding New Educational Content

To add a new language translation for an existing content piece:
1. Create `<lang>.json` in the respective content directory (e.g. `client/src/content/vision/hi.json`).
2. Populate all fields specified in the schema.
3. Import the file into the respective loader (e.g., `visionContentLoader.ts`).
4. The page component (e.g., `VisionPage.tsx`) automatically consumes it with zero JSX or component changes!

