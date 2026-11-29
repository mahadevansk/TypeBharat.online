# TypeBharat Website Copy Audit

**Scope:** Static copy, microcopy, metadata, localization (`en` / `ta`), and legal/account messaging across `client/index.html`, `client/src/app/App.tsx`, `client/src/pages/*`, `client/src/features/*`, and `client/src/shared/i18n/locales/*`.  
**Brand:** TypeBharat (`typebharat.online`)

---

## Executive Summary

Overall, the core landing, tutorial, speed test, and kids copy is clear, mission-driven, and well-aligned with the "direct native typing without transliteration" value proposition. However, the audit found **four high-priority copy/localization gaps** and several **medium/low consistency issues**:

1. **Privacy Policy contradicts the live Profile UI** regarding account deletion and omits contact details.
2. **Two full pages (`ProfilePage.tsx`, `PrivacyPolicyPage.tsx`) are hardcoded in English**, bypassing the `en`/`ta` i18n system.
3. **HTML language metadata mismatch**: `index.html` declares `lang="ta"` and `og:locale="ta_IN"` while all static `<title>`, `<meta>`, and JSON-LD copy is in English.
4. **Duplicate & mixed-language copy** in `HomePage.tsx`, `KidsHomePage.tsx`, `UserMenu.tsx`, and `ta.ts` (including untranslated English strings inside the Tamil locale).

---

## 1. High-Priority Findings (Accuracy, Legal & Trust)

### 1.1 Privacy Policy vs. Self-Service Account Deletion Contradiction
- **Location:** [PrivacyPolicyPage.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/pages/PrivacyPolicyPage.tsx#L130-L132) vs. [ProfilePage.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/pages/ProfilePage.tsx#L130-L182)
- **Issue:** `PrivacyPolicyPage.tsx` (Section 4, *Account & Cloud Data Removal*) states:
  > *"If you signed in with email or Google and want your Firebase account or Firestore session records deleted, please reach out via the project repository or site contact channels."*
  
  In reality, `ProfilePage.tsx` already provides a self-service **"Delete My Account"** button (`deleteAccount()`), and no actual repository URL or contact email is linked on the Privacy Policy page.
- **Recommendation:** Update Section 4 of `PrivacyPolicyPage.tsx` to direct signed-in users to their **Profile** page (`/profile`) to delete their account immediately, and add an explicit contact/repository link if manual requests are also supported.

### 1.2 `index.html` Language Attribute vs. English Metadata
- **Location:** [index.html](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/index.html#L2-L52)
- **Issue:** `<html lang="ta">` and `<meta property="og:locale" content="ta_IN" />` are hardcoded to Tamil, while `<title>`, `meta[name="description"]`, `og:title`, `og:description`, `twitter:title`, `twitter:description`, and the Schema.org JSON-LD `description` are all in English. This can confuse screen readers and search-engine crawlers.
- **Recommendation:** Either set `<html lang="en">` as the initial default (matching the English static meta tags and `UiLanguageContext` updating `document.documentElement.lang` dynamically if applicable) or align `og:locale` with the default document language.

### 1.3 Inconsistent Lesson Structure Terminology (`3-Stage` vs. `6-section` vs. `5` Stages)
- **Location:**
  - [en.ts](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/shared/i18n/locales/en.ts#L86): `home.threeStageLessons` → `'3-Stage Lessons (Learn · Practice · Test)'`
  - [en.ts](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/shared/i18n/locales/en.ts#L140): `tutorial.stagesCount` → `'{count} Stages (Learn, Practice, Test)'`
  - [en.ts](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/shared/i18n/locales/en.ts#L145): `tutorial.lessonsAvailabilityNotice` → `'Structured 6-section typing lessons are currently available for Tamil (Tamil 99)...'` (same in [ta.ts](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/shared/i18n/locales/ta.ts#L147): `'6-பிரிவு'`)
  - [en.ts](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/shared/i18n/locales/en.ts#L159-L163): `lessonPlayer` defines 5 numbered stages (`1. Keys`, `2. Repeat`, `3. Combos`, `4. Words`, `5. Challenge`).
- **Recommendation:** Standardize the copy across `HomePage`, `TutorialPage`, and `LessonPlayer` so learners see one consistent description of how lessons are structured.

### 1.4 Expectation Setting for Non-Tamil Languages
- **Location:** [index.html](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/index.html#L9-L13), [HomePage.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/pages/HomePage.tsx#L312-L355), [en.ts](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/shared/i18n/locales/en.ts#L31)
- **Issue:** SEO metadata and the Home hero pitch *"Learn to type official Indian languages directly on computer standard keyboards (like Tamil 99 for Tamil, InScript for Hindi)"*, while `typingLanguage.footerNote` clarifies *"Only Tamil (Tamil 99) is currently supported for typing practice. More Indian languages are coming soon!"*
- **Recommendation:** Add a small **"Active Now"** vs. **"Coming Soon"** distinction on the Home standard-keyboard cards (and in `SpeedTestPage` when non-Tamil is selected) so users looking for Hindi/Kannada InScript know what is live today.

---

## 2. Localization (i18n) & Hardcoded Copy Gaps

### 2.1 Entirely Unlocalized Pages
| File | What is hardcoded | Notes |
| --- | --- | --- |
| [ProfilePage.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/pages/ProfilePage.tsx#L17-L185) | All UI copy (`Loading profile...`, `Sign in required`, `Back to Home`, `TypeBharat User`, `Signed in with ...`, `Delete My Account`, confirmation dialog, `Cancel`) | Also missing `useDocumentMetadata(...)` for page title/description. |
| [PrivacyPolicyPage.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/pages/PrivacyPolicyPage.tsx#L17-L143) | Entire policy body (Sections 1–5) is English-only | Only the two bottom navigation links use `t(...)`; `meta.privacyTitle` & `footer.privacy` are already translated in `ta.ts`. |

### 2.2 Hardcoded Strings in Localized Components
- **[App.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/app/App.tsx):**
  - Line 114: `aria-label="TypeBharat Home"`
  - Line 207: `<span>Profile</span>` in mobile nav (also duplicated in [UserMenu.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/features/auth/components/UserMenu.tsx#L128))
  - Line 270: `· Logo by Chandrusankar` in footer
- **[UserMenu.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/features/auth/components/UserMenu.tsx):**
  - Line 85: `aria-label={... || 'Account menu'}`
  - Line 111: `{user.displayName || 'TypeBharat User'}`
- **[HomePage.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/pages/HomePage.tsx):**
  - Lines 119, 129, 139: Hero CTA `aria-label`s and highlights `<ul>` `aria-label` are English-only.
  - Lines 166, 176: Logo `alt` attributes are English-only.
  - Lines 238, 284, 308, 330, 354: Standard-keyboard card badges/footers (`English`, `தமிழ் • Active`, `இடது கை: உயிரெழுத்துக்கள் • வலது கை: மெய்யெழுத்துக்கள்`, `हिंदी / ಕನ್ನಡ / etc.`, `BIS Standardized (12 Indian Scripts)`) are hardcoded.
  - Line 452: Renders `unit.descriptionTamil` unconditionally, even when UI language is English (unlike [CourseMap.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/features/lessons/components/CourseMap.tsx#L114), which uses `getUnitDescription(unit, language)`).
- **[KidsHomePage.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/features/kids/components/KidsHomePage.tsx#L81):**
  - Renders `{progress.introducedLetters.length} எழுத்துகள்` hardcoded in Tamil even when UI language is English.
- **[VisionPage.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/pages/VisionPage.tsx#L592):** `title="Copy step"` is hardcoded in English.
- **[SpeedTestPage.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/pages/SpeedTestPage.tsx#L415):** `title="Toggle Virtual Keyboard"` is hardcoded in English.

### 2.3 Untranslated English & Duplicate Text in Tamil Locale (`ta.ts`)
- **Untranslated English in [ta.ts](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/shared/i18n/locales/ta.ts):**
  - Line 263 (`dashboard.guestNotice`): `... (Sign in to persist across devices)`
  - Line 279 (`dashboard.colAccuracy`): `'Accuracy'` (should be `'துல்லியம்'`, matching `speedTest.accuracy` and `resultsModal.accuracy`)
  - Lines 319–338 (`keyboard`): `'🌈 Rainbow Vector'`, `'⌨️ Classic Tiles'`, `'Hands Below'`, `'Subtle (40%)'`, `'Balanced (80%)'`, `'Solid (100%)'`
- **Duplicate Headings on HomePage in Tamil Mode:**
  - In [ta.ts](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/shared/i18n/locales/ta.ts#L113-L124), `splitTitle` and `splitTitleTa` (and the other 3 `home.features.*` pairs) have identical Tamil strings. Because [HomePage.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/pages/HomePage.tsx#L525-L530) renders both `feature.title` and `feature.titleSub`, Tamil users see the exact same heading repeated twice on every feature card.
  - **Fix:** Only render `feature.titleSub` when `!isTamil` (or when `feature.title !== feature.titleSub`).

---

## 3. UX Microcopy & Error Handling Polish

- **Raw Firebase Errors in AuthModal:** [AuthModal.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/features/auth/components/AuthModal.tsx#L51-L58) displays `err.message` directly unless it contains `'invalid'` or `'credentials'`. This can expose raw strings like `Firebase: Error (auth/email-already-in-use).` to users instead of clean, localized messages.
- **SpeedTestPage Language-Specific Copy:** [SpeedTestPage.tsx](file:///d:/Works/TypeIndia_Project/TypeIndia.io/client/src/pages/SpeedTestPage.tsx#L379-L389) includes `<TypingLanguageSelector />`, but `speedTest.badge` (`Tamil99 Literature Typing`) and `meta.speedTestDesc` assume Tamil regardless of the active typing language.
- **Brand Naming Hygiene:** User-facing copy consistently uses **TypeBharat** (`typebharat.online`). Legacy `TypeIndia` references only remain in internal code comments and `localStorageMigration.ts` backward-compatibility keys (intentional per project rules).

---

## 4. Recommended Action Checklist

1. **Fix Privacy Policy & Profile consistency:** Document `/profile` self-service deletion in `PrivacyPolicyPage.tsx` and add a real contact/repo link.
2. **Fix duplicate feature headings in Tamil:** Guard `feature.titleSub` in `HomePage.tsx` when `isTamil` is true, and use `getUnitDescription(unit, language)` on Home course cards.
3. **Complete i18n coverage:**
   - Add `nav.profile` and `profile.*` keys to `en.ts` and `ta.ts`; localize `ProfilePage.tsx`, `UserMenu.tsx`, and `App.tsx`.
   - Translate the remaining English strings in `ta.ts` (`dashboard.colAccuracy`, `dashboard.guestNotice`, `keyboard.*`).
   - Replace hardcoded strings in `KidsHomePage.tsx` (`எழுத்துகள்`), `HomePage.tsx` (card badges, `aria-label`s, `alt` text), `VisionPage.tsx` (`Copy step`), and `SpeedTestPage.tsx` (`Toggle Virtual Keyboard`).
   - Decide whether `PrivacyPolicyPage.tsx` should also have a Tamil translation or an explicit English-legal-version notice when `language === 'ta'`.
4. **Align `client/index.html` `lang` / `og:locale`:** Match the language of the static `<title>` and `<meta>` tags (`en` / `en_IN` or `en_US`).
5. **Unify lesson-stage copy:** Align `"3-Stage"`, `"6-section"`, and `"5 stages"` across `en.ts` and `ta.ts`.
