# TypeBharat: Translation Contribution Guide

Thank you for your interest in contributing translations to TypeBharat! Our mission is to empower millions of people across India and the global diaspora to touch-type in their mother tongues using official computer standard keyboards.

This guide explains everything you need to know to translate TypeBharat's user interface and educational content accurately and respectfully.

---

## 1. How Translations Are Structured

TypeBharat organizes user interface translations into **namespaces** stored in `client/public/locales/<language-code>/`:

| Namespace File | Purpose | Examples |
|---|---|---|
| `navigation.json` | Header navigation, footer links, copyright | Home, Tutorial, Speed Test, Footer tagline |
| `common.json` | Reusable buttons, modal actions, sound settings, language selectors, metadata | Sound On, Volume, Select Site Language, 404 text |
| `home.json` | Home page hero banner, features, standards overview | "Type in Official Indian Languages", "ANSI Mapping" |
| `vision.json` | Headings and badges for founder's vision page | "Founder's Vision", "Vision & Tamil 99" |
| `tutorial.json` | Tutorial headers, stage badges, lesson player controls | "Learn", "Practice", "Test", "Accuracy", "WPM" |
| `speed-test.json`| Speed test tiers, duration selectors, completion metrics | "Expert", "60 Seconds", "Characters Typed" |
| `dashboard.json` | User progress stats, speed charts, session history | "Total Practice Time", "Average Speed" |
| `auth.json` | Authentication modals, sign-in/sign-out prompts | "Sign in with Google", "Anonymous Session" |
| `kids.json` | Kids learning mode prompts, cheerful encouragement | "Find the key", "Great job!", "Star badge" |

---

## 2. Rules for Translating

### Rule 1: Preserve Parameter Placeholders
Strings containing `{param}` (such as `{lang}`, `{count}`, `{year}`, `{query}`) are dynamically populated by the application at runtime.

- **DO NOT** translate, modify, or remove the word inside the curly braces.
- **DO** reposition the placeholder if the natural grammatical order of your language requires it.

**Example (English to Hindi):**
- English: `"Typing in {lang}"`
- Correct Hindi: `"{lang} में टाइपिंग"`
- Incorrect Hindi: `"{भाषा} में टाइपिंग"` (Broken placeholder!)

**Example (English to Tamil):**
- English: `"Only {count} lessons remaining"`
- Correct Tamil: `"இன்னும் {count} பாடங்களே உள்ளன"`

### Rule 2: What NOT to Translate
Keep standard technical, brand, and layout names in their recognizable form or official transliteration:
- **Product Name**: `TypeBharat` (or `டைப் பாரத்` / `टाइपभारत` as subtitle, but keep TypeBharat identifiable).
- **Keyboard Standards**: `QWERTY`, `Tamil 99` (or `தமிழ் 99`), `InScript` (or `இன்ஸ்கிரிப்ட்` / `इनस्क्रिप्ट`), `ANSI 104-Key`.
- **Keyboard Keys**: `Shift`, `Backspace`, `Enter`, `Tab`, `Spacebar`, `Caps Lock`.
- **Typing Metrics**: `WPM` (Words Per Minute), `CPM` (Characters Per Minute), `ISTM Standard`.

### Rule 3: Tone, Register, and Politeness
Indian languages have distinct levels of honorifics and politeness.
- **Tone**: Professional, encouraging, clear, and culturally dignified.
- **Register**: Use polite standard forms rather than overly casual slang or archaic literary prose.
  - In Hindi: Use the polite *आप* imperative form (e.g., `"अभ्यास शुरू करें"`, not *"अभ्यास करो"*).
  - In Tamil: Use standard polite verbal forms (e.g., `"பயிற்சியைத் தொடங்குங்கள்"`, not *"பயிற்சி செய்"*).
  - In Telugu: Use respectful honorific phrasing (e.g., `"ప్రారంభించండి"`).

### Rule 4: Punctuation and Script Rules
- Use script-appropriate marks where standard (e.g., Devanagari danda `।` for full stops in formal educational prose, or standard punctuation `.` for modern digital UI).
- Ensure zero-width joiners (`ZWJ`) or zero-width non-joiners (`ZWNJ`) are not inadvertently inserted into UI keys.

---

## 3. Step-by-Step Contribution Workflow

### Step 1: Fork and Clone the Repository
```bash
git clone https://github.com/your-username/TypeIndia.io.git
cd TypeIndia.io/client
npm install
```

### Step 2: Locate or Create Your Language Files
Locate your language directory under `client/public/locales/<language_code>/`:
For example, for Hindi (`hi`), look at `client/public/locales/hi/navigation.json`.

Notice the `_meta` block at the top of draft files:
```json
{
  "_meta": {
    "language": "hi",
    "name": "Hindi",
    "namespace": "navigation",
    "status": "draft"
  },
  "nav": {
    "home": "Home",
    "vision": "Vision & Tamil 99"
  }
}
```

### Step 3: Translate the Values
Translate the English values into your target script:
```json
{
  "_meta": {
    "language": "hi",
    "name": "Hindi",
    "namespace": "navigation",
    "status": "in_review"
  },
  "nav": {
    "home": "मुखपृष्ठ",
    "vision": "संस्थापक का दृष्टिकोण एवं तमिल 99"
  }
}
```

### Step 4: Validate Your Translations
Run TypeBharat's automated translation test suite:
```bash
npm test
```
The test suite will automatically:
1. Verify that all placeholders `{...}` match the reference English dictionary.
2. Check for missing keys or malformed JSON structures.
3. Validate that no empty strings exist.

### Step 5: Submit a Pull Request
1. Commit your changes:
   ```bash
   git checkout -b translation/hindi-ui
   git commit -m "i18n: Add Hindi translations for navigation and common namespaces"
   ```
2. Push to your fork and open a Pull Request on GitHub.
3. Our native language maintainers will review the PR, mark the status as `approved`, and merge!

---

## 4. Translation Status Lifecycle

Every translation file and key moves through five distinct lifecycle states:

```
  [missing]
      │
      ▼
   [draft]   ──(Automated / AI translation or first-pass draft)
      │
      ▼
 [in_review] ──(Community or peer review)
      │
      ▼
  [approved] ──(Verified by native speaker maintainer; ready for production)
      │
      ▼ (When English source changes)
  [outdated]
```

If you notice an `outdated` or `draft` translation, you are welcome to submit an updated PR!

