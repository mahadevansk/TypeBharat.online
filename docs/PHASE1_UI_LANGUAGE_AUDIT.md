# TypeBharat — Phase 1 Website Language Support Technical Audit Report

## 1. Executive Summary

This audit evaluates the architectural requirements, string inventory, typography constraints, and implementation path for introducing dual-language website UI support (**English `en`** and **Tamil `ta`**) to TypeBharat in Phase 1.

### Key Audit Findings

1. **Clean Separation of Concerns Is Mandatory**:
   The existing application already contains a context named `LanguageContext` and hook `useLanguage()` located in `client/src/features/keyboard/context/LanguageContext.tsx`. This context governs the **typing practice script & keyboard layout** (`ta` for Tamil99, `hi`, `kn`), persisting to `typebharat_active_language`. The website UI translation system **must not overload or collide with this context**. It requires an independent `UiLanguageContext` (or i18n hook `useTranslation()`) with storage key `typebharat_ui_language`.
2. **Current UI Text State**:
   Currently, the application displays a hybrid mix of English and Tamil strings directly in JSX across components. Navigation items in `client/src/app/App.tsx` contain hardcoded bilingual labels (`label: 'Home', labelTa: 'முகப்பு'`), while `SpeedTestPage.tsx`, `CourseMap.tsx`, `LessonPlayer.tsx`, and `VirtualKeyboard.tsx` have inline bilingual strings like `"வேகப் பரிசோதனை (Speed Test)"`, `"பயன்படுத்த வேண்டிய விரல் (Recommended Finger)"`, and `"மீண்டும் செய் (Try Again)"`.
3. **Recommended Translation Architecture**:
   For Phase 1 with 2 target languages and 4 routed pages, a **lightweight, type-safe TypeScript dictionary module with React Context** is recommended over external libraries like `react-i18next`. It adds **0 KB** in dependency overhead, integrates seamlessly with Vite and TypeScript, prevents missing key errors at compile time, and can be migrated effortlessly to `i18next` if the site expands to 10+ languages in Phase 2.
4. **Typographic & Layout Preparedness**:
   `client/index.html` and `client/src/app/index.css` already preconnect and import `Noto Sans Tamil` (weights 400–800) alongside `Inter`. Tailwind is already configured with `font-tamil` in `client/tailwind.config.js`. Tamil text requires vertical clearance and slightly relaxed line-heights to prevent matra clipping.
5. **Persistence & Defaults**:
   The default UI language for first-time visitors should be **English (`en`)** with an automatic option to detect Tamil or toggle to **Tamil (`ta`)**, persisted in `localStorage` under `typebharat_ui_language`. No backend database migrations are required for Phase 1.

---

## 2. Existing Architecture & Relevant File Paths

The client is a single-page React 18 application bundled with Vite and styled with Tailwind CSS.

### File Participation Matrix

| Category | File Path | Role in Application | Participation in Multilingual UI |
| :--- | :--- | :--- | :--- |
| **Bootstrap & HTML** | `client/index.html` | Root HTML template, font preconnects, SEO metadata, `<html lang="ta">` | Dynamic `lang` attribute and `<title>` / `<meta>` updates |
| **Application Entry** | `client/src/main.tsx` | Imports `@languages/index`, runs migration, renders `<App />` | Early initialization of UI language before mount |
| **Shell & Router** | `client/src/app/App.tsx` | Owns `Shell`, desktop & mobile navbar, theme toggle, footer, and `createBrowserRouter` routes | Mounts UI language switcher in header/mobile menu; translates nav items, auth button, and footer |
| **Providers** | `client/src/app/providers.tsx` | Composes application contexts: `AuthProvider` & `LanguageProvider` (typing) | Single mount point for the new `UiLanguageProvider` |
| **Home Page** | `client/src/pages/HomePage.tsx` | Landing view: hero banner, curriculum overview cards, feature cards | Translates advisory banner, hero heading, highlights, and feature explanations |
| **Tutorial Page** | `client/src/pages/TutorialPage.tsx` | Controller for curriculum: switches between `CourseMap` and `LessonPlayer` via URL query `?lesson=` | Preserves route and active lesson ID across UI language switches |
| **Course Map** | `client/src/features/lessons/components/CourseMap.tsx` | Visual 7-unit curriculum progress map with lesson cards and star ratings | Translates unit titles/descriptions, unlock badges, lesson order badges, and CTA buttons |
| **Lesson Player** | `client/src/features/lessons/components/LessonPlayer.tsx` | Active typing stage execution: HUD, timer, guidance, live comparison | Translates stage instructions, typo alert banners, guidance labels, and HUD stats |
| **Results Modal** | `client/src/features/lessons/components/LessonResultsModal.tsx` | End-of-stage performance summary: stars, WPM, accuracy, ISTM formula note | Translates congratulatory headings, feedback criteria, metric labels, and retry/continue buttons |
| **Speed Test Page** | `client/src/pages/SpeedTestPage.tsx` | Timed speed test arena (1, 2, 3, 5 min) with Tamil literature passages | Translates page title, duration selector, work picker labels, stats HUD, arena prompts, and results modal |
| **Dashboard** | `client/src/features/progress/components/Dashboard.tsx` | Progress dashboard: stats cards, session breakdown, history table, guest alert | Translates page title, guest alert, stat titles, table column headers, and empty states |
| **Auth UI** | `client/src/features/auth/components/AuthModal.tsx` | Sign In / Sign Up dialog | Translates form headings, field labels, placeholders, buttons, and error messages |
| **Virtual Keyboard** | `client/src/features/keyboard/components/VirtualKeyboard.tsx` | 5-row virtual keyboard, SVG hand visualizer, settings modal, finger legend | Translates keyboard settings modal, finger hint bar, guidance tooltips, and finger zone legend |
| **Hand Visualizer** | `client/src/features/keyboard/components/HandVisualizer.tsx` | Standalone hand visualizer card placed below keyboard | Translates `"Recommended Finger"` badge and status hints |
| **Typing Language Selector** | `client/src/features/keyboard/components/LanguageSelector.tsx` | Switcher for typing script (currently Tamil99, with Hindi/Kannada hidden behind flag) | Must remain untouched or clearly differentiated from Website UI language switcher |
| **Typing Context** | `client/src/features/keyboard/context/LanguageContext.tsx` | Stores active typing layout definition (`LanguageDefinition`) | Must remain independent of UI translation |
| **Data Migration** | `client/src/shared/lib/localStorageMigration.ts` | Idempotent migration helper for localStorage keys | Reads and sets storage keys with fallback safety |
| **Supabase Client** | `client/src/shared/lib/supabase.ts` | Supabase client, typing session persistence, user profile helpers | Can persist optional UI language preference in user profile or metadata |

---

## 3. Complete UI String Inventory by Page/Component

Categorization:
- **[Static UI]**: Fixed labels, buttons, navigation items, dialog titles, table headers.
- **[Dynamic UI]**: Messages containing interpolated values (e.g., `{wpm}`, `{count}`, `{percent}%`).
- **[User Content]**: Dynamic user data such as `display_name` or `user.email`.
- **[Typing Content]**: Sacred typing target text and literary passages (never translated).
- **[Technical ID]**: Enums, CSS classes, localStorage keys, database columns (must never be translated).

### A. Global Shell, Navigation & Footer (`client/src/app/App.tsx`)

| Location | String / Element | Category | Current Value (English / Mixed) | Target Tamil (`ta`) Translation |
| :--- | :--- | :--- | :--- | :--- |
| Header Brand | Text logo | [Technical ID] | `"Type"` / `"Bharat"` | Untranslated brand name |
| Navigation | Nav link 1 | [Static UI] | `"Home"` (mobile: `"முகப்பு"`) | `"முகப்பு"` |
| Navigation | Nav link 2 | [Static UI] | `"Tutorial"` (mobile: `"பயிற்சி"`) | `"பயிற்சி"` |
| Navigation | Nav link 3 | [Static UI] | `"Speed Test"` (mobile: `"வேகம்"`) | `"வேகப் பரிசோதனை"` |
| Navigation | Nav link 4 | [Static UI] | `"Dashboard"` (mobile: `"முன்னேற்றம்"`) | `"முன்னேற்றம்"` |
| Header Controls | Theme toggle `aria-label` | [Static UI] | `"Switch to light mode"` / `"Switch to dark mode"` | `"வெளிச்ச பயன்முறைக்கு மாறுக"` / `"இருண்ட பயன்முறைக்கு மாறுக"` |
| Header Controls | Sign In button | [Static UI] | `"Sign In"` | `"உள்நுழைக"` |
| Header Controls | Sign Out button | [Static UI] | `"Sign Out"` | `"வெளியேறுக"` |
| Header Controls | Mobile menu `aria-label` | [Static UI] | `"Toggle menu"` | `"பட்டியலைத் திற/மூடு"` |
| Footer | Tagline | [Static UI] | `"நேர்த்தியான தமிழ் தட்டச்சு பயிற்சி"` | `"நேர்த்தியான தமிழ் தட்டச்சு பயிற்சி"` (EN: `"Master Tamil Touch Typing with Precision"`) |
| Footer | Subtitle text | [Static UI] | `"Tamil99 keyboard layout designed per the INFITT standard for phonetic Tamil typing."` | `"இன்பிட் (INFITT) தரநிலையின்படி வடிவமைக்கப்பட்ட தமிழ்99 விசைப்பலகை அமைப்பு."` |
| Footer | Copyright line | [Dynamic UI] | `© {year} TypeBharat. Built with care for Tamil learners.` | `© {year} TypeBharat. தமிழ் கற்போருக்காக அன்புடன் உருவாக்கப்பட்டது.` |
| Footer | Footer nav links | [Static UI] | `"Tutorial"`, `"Speed Test"`, `"Dashboard"` | `"பயிற்சி"`, `"வேகப் பரிசோதனை"`, `"முன்னேற்றம்"` |

### B. Home Page (`client/src/pages/HomePage.tsx`)

| Location | String / Element | Category | Current Value | Target Tamil (`ta`) Translation |
| :--- | :--- | :--- | :--- | :--- |
| Advisory Banner | Prefix | [Static UI] | `"கணினிப் பரிந்துரை: "` | `"கணினிப் பரிந்துரை: "` (EN: `"Desktop Notice: "`) |
| Advisory Banner | Body text | [Static UI] | `"Tamil99 touch typing is designed for physical desktop keyboards. Mobile users may browse lessons, but a desktop experience is recommended for full practice."` | `"தமிழ்99 தட்டச்சு கணினி விசைப்பலகைக்காக வடிவமைக்கப்பட்டது. முழுமையான பயிற்சி பெற கணினியைப் பயன்படுத்தப் பரிந்துரைக்கிறோம்."` |
| Hero Badge | Badge text | [Static UI] | `"INFITT-Standard Tamil99 Keyboard Layout"` | `"இன்பிட் தரநிலை தமிழ்99 விசைப்பலகை"` |
| Hero Title | Main H1 | [Static UI] | `"Master Tamil Touch Typing with Precision"` | `"முறையான தமிழ் தட்டச்சு பயிற்சியை தொடங்குங்கள்"` |
| Hero Subtitle | Tamil subtitle | [Static UI] | `"நேர்த்தியான தமிழ் தட்டச்சு பயிற்சி — Tamil99 முறையில் விரல் நிலைகளை முறைப்படி வைத்து, வேகமாக தட்டச்சு செய்ய..."` | `"நேர்த்தியான தமிழ் தட்டச்சு பயிற்சி — Tamil99 முறையில் விரல் நிலைகளை முறைப்படி வைத்து, விரைவாகவும் துல்லியமாகவும் தட்டச்சு செய்யக் கற்றுக்கொள்ளுங்கள்."` (EN: `"Master touch typing with finger guidance..."`) |
| Hero Note | Tanglish warning | [Static UI] | `"Not transliteration (Tanglish). Learn proper Tamil99 touch typing with structured lessons..."` | `"இது ஒலிபெயர்ப்பு (Tanglish) அல்ல. முறையான தமிழ்99 தட்டச்சு விதிகளுடன் கூடிய விரல் வழிகாட்டுப் பயிற்சி."` |
| Hero CTAs | Button 1 | [Static UI] | `"Start Learning"` | `"பயிற்சியைத் தொடங்கு"` |
| Hero CTAs | Button 2 | [Static UI] | `"Speed Test"` | `"வேகப் பரிசோதனை"` |
| Feature Badges | 4 Highlights | [Static UI] | `"ANSI 104-Key Physical Mapping"`, `"Smart Character Composition"`, `"3-Stage Lessons (Learn · Practice · Test)"`, `"ISTM WPM Calculation"` | `"ANSI 104 விசைப்பலகை பொருத்தம்"`, `"புத்திசாலித்தனமான எழுத்துப் புணர்ச்சி"`, `"3-நிலை பாடங்கள் (கற்றல் · பயிற்சி · தேர்வு)"`, `"ISTM சொல் கணக்கீட்டு முறை"` |
| Course Preview | Section heading | [Static UI] | `"Tamil99 Course Progression"` | `"தமிழ்99 பாடத்திட்ட முன்னேற்றம்"` |
| Course Preview | Section sub | [Static UI] | `"அடிப்படை முகப்பு வரிசை முதல் முழு வாக்கியங்கள் வரை 7 நிலைகள்"` | `"அடிப்படை முகப்பு வரிசை முதல் முழு வாக்கியங்கள் வரை 7 நிலைகள்"` (EN: `"7 units from home row to full sentences"`) |
| Course Preview | Link | [Static UI] | `"View Full Course"` | `"முழு பாடத்திட்டத்தைக் காண்க"` |
| Unit Card | Unit progress | [Dynamic UI] | `"{up.percentage}%"` | `"{up.percentage}%"` |
| Unit Card | Lesson count | [Dynamic UI] | `"{unit.lessons.length} lessons"` | `"{unit.lessons.length} பாடங்கள்"` |
| Unit Card | Action link | [Static UI] | `"Practice"` | `"பயிற்சி செய்"` |
| Why Tamil99 | Heading | [Static UI] | `"Why Tamil99 Touch Typing?"` | `"ஏன் தமிழ்99 தட்டச்சு முறை?"` |
| Why Tamil99 | Subtitle | [Static UI] | `"விரல்களுக்கு அதிக அலைச்சல் தராமல், இயல்பான தமிழ் இலக்கண அமைப்பிற்கு ஏற்ப உருவாக்கப்பட்ட விசைப்பலகை"` | `"விரல்களுக்கு அதிக அலைச்சல் தராமல், இயல்பான தமிழ் இலக்கண அமைப்பிற்கு ஏற்ப உருவாக்கப்பட்ட விசைப்பலகை"` (EN: `"Ergonomically designed for natural Tamil grammar..."`) |
| Feature 1 | Title & Desc | [Static UI] | `"Vowel & Consonant Split"` / `"Left hand controls vowels..."` | `"உயிர் மற்றும் மெய் பிரிப்பு"` / `"இடது கை உயிரெழுத்துக்களையும், வலது கை மெய்யெழுத்துக்களையும் கையாள்கிறது..."` |
| Feature 2 | Title & Desc | [Static UI] | `"Smart Composition"` / `"Type a consonant followed by a vowel..."` | `"புத்திசாலித்தனமான புணர்ச்சி"` / `"மெய்யெழுத்தைத் தொடர்ந்து உயிரெழுத்தை அழுத்தினால் உயிர்மெய் தானாக உருவாகும் (எ.கா: க + இ = கி)."` |
| Feature 3 | Title & Desc | [Static UI] | `"Auto-Pulli"` / `"Nasal-stop pairs automatically receive pulli..."` | `"தானியங்கி புள்ளி"` / `"மெல்லின-வல்லின இணைகள் மற்றும் இரட்டை மெய்களுக்கு தானாக புள்ளி வைக்கப்படும்."` |
| Feature 4 | Title & Desc | [Static UI] | `"Precision Tracking"` / `"Real-time WPM speed, accuracy..."` | `"துல்லியக் கண்காணிப்பு"` / `"நிகழ்நேர WPM வேகம் மற்றும் துல்லிய சதவீதம் மூலம் உங்கள் திறனை மேம்படுத்துங்கள்."` |

### C. Tutorial & Course Map (`client/src/pages/TutorialPage.tsx`, `client/src/features/lessons/components/CourseMap.tsx`)

| Location | String / Element | Category | Current Value | Target Tamil (`ta`) Translation |
| :--- | :--- | :--- | :--- | :--- |
| Course Banner | Badge | [Static UI] | `"தமிழ்99 அதிகாரப்பூர்வ பாடத்திட்டம் (INFITT Standard)"` | `"தமிழ்99 அதிகாரப்பூர்வ பாடத்திட்டம் (இன்பிட் தரநிலை)"` (EN: `"Official Tamil99 Curriculum (INFITT Standard)"`) |
| Course Banner | Title | [Static UI] | `"தமிழ்99 தட்டச்சு பாடநெறி (Tamil99 Course)"` | `"தமிழ்99 தட்டச்சு பாடநெறி"` (EN: `"Tamil99 Typing Course"`) |
| Course Banner | Description | [Static UI] | `"முகப்பு வரிசை முதல் முழுமையான வாக்கியங்கள் வரை..."` | `"முகப்பு வரிசை முதல் முழுமையான வாக்கியங்கள் வரை, முறையான விரல் நிலைகளுடன் தமிழ் தட்டச்சு பயிலுங்கள்."` (EN: `"Master Tamil typing from home row to full sentences..."`) |
| Unit Header | Progress Label | [Dynamic UI] | `"முன்னேற்றம் {completed}/{total}"` | `"முன்னேற்றம் {completed}/{total}"` (EN: `"Progress {completed}/{total}"`) |
| Lesson Card | Lesson Order | [Dynamic UI] | `"பாடம் {lesson.order}"` | `"பாடம் {lesson.order}"` (EN: `"Lesson {lesson.order}"`) |
| Lesson Card | Status: Done | [Static UI] | `"நிறைவுற்றது"` | `"நிறைவுற்றது"` (EN: `"Completed"`) |
| Lesson Card | Status: Locked | [Static UI] | `"பூட்டப்பட்டுள்ளது"` | `"பூட்டப்பட்டுள்ளது"` (EN: `"Locked"`) |
| Lesson Card | Status: Open | [Static UI] | `"திறக்கப்பட்டது"` | `"திறக்கப்பட்டது"` (EN: `"Unlocked"`) |
| Lesson Card | Stages hint | [Static UI] | `"3 நிலைகள் (Learn, Practice, Test)"` | `"3 நிலைகள் (கற்றல், பயிற்சி, தேர்வு)"` (EN: `"3 Stages (Learn, Practice, Test)"`) |
| Lesson Card | Button: Completed | [Static UI] | `"மீண்டும் செய்"` | `"மீண்டும் செய்"` (EN: `"Practice Again"`) |
| Lesson Card | Button: Start | [Static UI] | `"தொடங்கு"` | `"தொடங்கு"` (EN: `"Start"`) |

### D. Lesson Player & Results Modal (`client/src/features/lessons/components/LessonPlayer.tsx`, `client/src/features/lessons/components/LessonResultsModal.tsx`)

| Location | String / Element | Category | Current Value | Target Tamil (`ta`) Translation |
| :--- | :--- | :--- | :--- | :--- |
| Player Top Nav | Back button | [Static UI] | `"பாடப் பட்டியல்"` | `"பாடப் பட்டியல்"` (EN: `"Course Map"`) |
| Player Top Nav | Stage badges | [Static UI] | `"கற்றல் (Learn)"`, `"பயிற்சி (Practice)"`, `"தேர்வு (Test)"` | `"கற்றல்"`, `"பயிற்சி"`, `"தேர்வு"` (EN: `"Learn"`, `"Practice"`, `"Test"`) |
| Stage Banner | Criteria line | [Dynamic UI] | `"குறைந்தபட்ச வேகம்: {minWpm} WPM • துல்லியம்: {minAccuracy}%"` | `"குறைந்தபட்ச வேகம்: {minWpm} WPM • துல்லியம்: {minAccuracy}%"` (EN: `"Min Speed: {minWpm} WPM • Accuracy: {minAccuracy}%"`) |
| Error Alert | Typo notice | [Static UI] | `"பிழை! தொடர Backspace விசையை அழுத்தி பிழையை நீக்கவும்."` | `"பிழை! தொடர Backspace விசையை அழுத்தி நீக்கவும்."` (EN: `"Error! Press Backspace to correct and continue."`) |
| Typing Box | Focus hint | [Static UI] | `"● விசைப்பலகை தயாராக உள்ளது"` / `"👆 தட்டச்சு செய்ய இங்கு கிளிக் செய்யவும்"` | `"● விசைப்பலகை தயார் - தட்டச்சு செய்க"` / `"👆 தட்டச்சு செய்ய இங்கு கிளிக் செய்க"` (EN: `"● Keyboard ready - start typing"` / `"👆 Click here to focus"`) |
| Typing Box | Reset helper | [Static UI] | `"Esc / Reset செய்து மீண்டும் தொடங்கலாம்"` | `"Esc அல்லது Reset அழுத்தி மீண்டும் தொடங்கலாம்"` (EN: `"Press Esc or Reset to restart"`) |
| Key Guidance | Next Key label | [Static UI] | `"அடுத்த விசை (Next key):"` | `"அடுத்த விசை:"` (EN: `"Next key:"`) |
| Key Guidance | Step 2 badge | [Static UI] | `"கூட்டு எழுத்து (Step 2)"` | `"கூட்டு எழுத்து (படி 2)"` (EN: `"Compound glyph (Step 2)"`) |
| Key Guidance | Finger prompt | [Static UI] | `"பயன்படுத்த வேண்டிய விரல்:"` | `"பயன்படுத்த வேண்டிய விரல்:"` (EN: `"Finger to use:"`) |
| Key Guidance | Finished banner| [Static UI] | `"அனைத்து எழுத்துக்களும் தட்டச்சு செய்யப்பட்டன! (All characters completed!)"` | `"அனைத்து எழுத்துக்களும் தட்டச்சு செய்யப்பட்டன!"` (EN: `"All characters completed!"`) |
| HUD Bar | Metric labels | [Static UI] | `"வேகம் (WPM)"`, `"துல்லியம்"`, `"முன்னேற்றம்"` | `"வேகம் (WPM)"`, `"துல்லியம்"`, `"முன்னேற்றம்"` (EN: `"Speed (WPM)"`, `"Accuracy"`, `"Progress"`) |
| HUD Bar | Reset button | [Static UI] | `"மீளமை (Reset)"` | `"மீளமை"` (EN: `"Reset"`) |
| Results Modal | Passed Title | [Static UI] | `"வாழ்த்துகள்! தேர்ச்சி பெற்றுவிட்டீர்கள்!"` | `"வாழ்த்துகள்! தேர்ச்சி பெற்றுவிட்டீர்கள்!"` (EN: `"Congratulations! You Passed!"`) |
| Results Modal | Failed Title | [Static UI] | `"மீண்டும் பயிற்சி செய்யுங்கள்!"` | `"மீண்டும் பயிற்சி செய்யுங்கள்!"` (EN: `"Keep Practicing!"`) |
| Results Modal | Subtitle | [Dynamic UI] | `"{stage.title} • {passed ? 'வெற்றிகரமாக முடிக்கப்பட்டது' : 'தேவையான தகுதியை அடையவில்லை'}"` | `"{stage.title} • {passed ? 'வெற்றிகரமாக முடிந்தது' : 'தகுதி மதிப்பெண் பெறவில்லை'}"` |
| Results Modal | Passed criteria| [Dynamic UI] | `"அருமை! நீங்கள் குறைந்தபட்ச இலக்கான {minWpm} WPM மற்றும் {minAccuracy}% துல்லியத்தை எட்டிவிட்டீர்கள்."` | `"அருமை! நீங்கள் {minWpm} WPM வேகம் மற்றும் {minAccuracy}% துல்லியத்தை எட்டிவிட்டீர்கள்."` (EN: `"Great job! You met the minimum goal..."`) |
| Results Modal | Failed criteria| [Dynamic UI] | `"தேர்ச்சி பெற குறைந்தபட்சம் {minWpm} WPM வேகம் மற்றும் {minAccuracy}% துல்லியம் தேவை."` | `"தேர்ச்சி பெற குறைந்தபட்சம் {minWpm} WPM வேகம் மற்றும் {minAccuracy}% துல்லியம் தேவை."` (EN: `"To pass, minimum {minWpm} WPM and {minAccuracy}% accuracy required."`) |
| Results Modal | Card titles | [Static UI] | `"வேகம் (Net)"`, `"துல்லியம்"`, `"விசை அழுத்தங்கள்"`, `"நேரம்"` | `"வேகம் (Net)"`, `"துல்லியம்"`, `"விசை அழுத்தங்கள்"`, `"நேரம்"` (EN: `"Speed (Net)"`, `"Accuracy"`, `"Keystrokes"`, `"Duration"`) |
| Results Modal | Keystroke stat | [Dynamic UI] | `"/{total} ({errors} தவறு)"` | `"/{total} ({errors} பிழை)"` (EN: `"/{total} ({errors} errors)"`) |
| Results Modal | ISTM footnote | [Dynamic UI] | `"ISTM முறை: 5 விசை அழுத்தங்கள் = 1 சொல். Gross WPM: {grossWpm}."` | `"ISTM முறை: 5 விசை அழுத்தங்கள் = 1 சொல். மொத்த WPM: {grossWpm}."` (EN: `"ISTM Standard: 5 keystrokes = 1 word. Gross WPM: {grossWpm}."`) |
| Results Modal | Buttons | [Static UI] | `"மீண்டும் செய் (Retry)"`, `"தொடர்க (Continue)"`, `"பாடப் பட்டியல் (Course Map)"` | `"மீண்டும் செய்"`, `"தொடர்க"`, `"பாடப் பட்டியல்"` (EN: `"Retry"`, `"Continue"`, `"Course Map"`) |

### E. Speed Test Page (`client/src/pages/SpeedTestPage.tsx`)

| Location | String / Element | Category | Current Value | Target Tamil (`ta`) Translation |
| :--- | :--- | :--- | :--- | :--- |
| Header Badge | Tag badge | [Static UI] | `"தமிழ்99 இலக்கியத் தட்டச்சு"` | `"தமிழ்99 இலக்கியத் தட்டச்சு"` (EN: `"Tamil99 Literature Typing"`) |
| Header | Title | [Static UI] | `"வேகப் பரிசோதனை (Speed Test)"` | `"வேகப் பரிசோதனை"` (EN: `"Speed Test"`) |
| Header | Subtitle | [Static UI] | `"1, 2, 3 மற்றும் 5 நிமிட இலக்கியப் பயிற்சிகள் • ISTM முறை: 5 விசை அழுத்தங்கள் = 1 சொல்"` | `"1, 2, 3 மற்றும் 5 நிமிட இலக்கியப் பயிற்சிகள் • ISTM முறை: 5 விசையழுத்தம் = 1 சொல்"` (EN: `"1, 2, 3, and 5-minute typing tests • ISTM Standard: 5 strokes = 1 word"`) |
| Duration Bar | Label | [Static UI] | `"பாடத்தின் கால அளவு (Lesson Duration):"` | `"தேர்வு கால அளவு:"` (EN: `"Test Duration:"`) |
| Duration Bar | Locked badge | [Static UI] | `"தேர்வு இயங்குகிறது (Locked)"` | `"தேர்வு இயங்குகிறது"` (EN: `"Test In Progress"`) |
| Keyboard Toggle | Button label | [Static UI] | `"விசைப்பலகை:"` | `"விசைப்பலகை:"` (EN: `"Virtual Keyboard:"`) |
| Keyboard Toggle | State labels | [Static UI] | `"ஆன் (ON)"` / `"ஆஃப் (OFF)"` | `"ஆன்"` / `"ஆஃப்"` (EN: `"ON"` / `"OFF"`) |
| Duration Cards | Target hint | [Dynamic UI] | `"இலக்கு: ~{preferred} எழுத்து"` | `"இலக்கு: ~{preferred} எழுத்து"` (EN: `"Target: ~{preferred} characters"`) |
| Literature Bar | Category label | [Static UI] | `"இலக்கியப் பிரிவு (Tamil Literature Category):"` | `"இலக்கியப் பிரிவு:"` (EN: `"Literature Category:"`) |
| Literature Bar | Works count | [Dynamic UI] | `"{count} மூலப் படைப்புகள்"` | `"{count} மூலப் படைப்புகள்"` (EN: `"{count} Original Works"`) |
| Work Dropdown | Dropdown label | [Static UI] | `"குறிப்பிட்ட படைப்பைத் தேர்ந்தெடுக்க:"` | `"குறிப்பிட்ட படைப்பைத் தேர்ந்தெடுக்க:"` (EN: `"Select Specific Work:"`) |
| Work Dropdown | Random option | [Static UI] | `"🎲 சீரற்ற தேர்வு (Random Literature)"` | `"🎲 சீரற்ற தேர்வு"` (EN: `"🎲 Random Literature"`) |
| Passage Card | Char count | [Dynamic UI] | `"{targetGraphemes.length} எழுத்துக்கள்"` | `"{targetGraphemes.length} எழுத்துக்கள்"` (EN: `"{targetGraphemes.length} characters"`) |
| Live Stats | 4 Cards | [Static UI] | `"மீதமுள்ள நேரம்"`, `"வேகம் (WPM)"`, `"துல்லியம்"`, `"முன்னேற்றம்"` | `"மீதமுள்ள நேரம்"`, `"வேகம் (WPM)"`, `"துல்லியம்"`, `"முன்னேற்றம்"` (EN: `"Time Remaining"`, `"Speed (WPM)"`, `"Accuracy"`, `"Progress"`) |
| Live Stats | Card subs | [Static UI] | `"சொற்கள்/நிமிடம்"`, `"சரியான விசையழுத்தம்"`, `"/ {total} எழுத்துக்கள்"` | `"சொற்கள்/நிமிடம்"`, `"சரியான விசையழுத்தம்"`, `"/ {total} எழுத்துக்கள்"` (EN: `"Words/min"`, `"Correct keystrokes"`, `"/ {total} chars"`) |
| Arena Header | Title & Hint | [Static UI] | `"தட்டச்சுப் பகுதி (Interactive Typing Arena)"` / `"• கிளிக் செய்து நேரடியாகத் தட்டச்சு செய்க"` | `"தட்டச்சுப் பகுதி"` / `"• நேரடியாகத் தட்டச்சு செய்க"` (EN: `"Typing Arena"` / `"• Click and start typing"`) |
| Arena Status | Running state | [Static UI] | `"● தேர்வு இயங்குகிறது • தொடர்ந்து தட்டச்சு செய்க (Esc அழுத்தி மீளமைக்கலாம்)"` | `"● தேர்வு இயங்குகிறது • தொடர்ந்து தட்டச்சு செய்க (Esc அழுத்தி மீளமைக்கலாம்)"` (EN: `"● Test in progress • Keep typing (Press Esc to reset)"`) |
| Arena Status | Idle state | [Static UI] | `"💡 மேலே உள்ள கட்டத்தில் கிளிக் செய்து நேரடியாகத் தட்டச்சு செய்க..."` | `"💡 மேலே உள்ள கட்டத்தில் கிளிக் செய்து நேரடியாகத் தட்டச்சு செய்க"` (EN: `"💡 Click inside the arena above and start typing"`) |
| Arena Status | Direct input | [Static UI] | `"நேரடி உள்ளீடு:"` | `"நேரடி உள்ளீடு:"` (EN: `"Live Input:"`) |
| Test Controls | Start button | [Dynamic UI] | `"▶ {minutes} நிமிடத் தேர்வைத் தொடங்கு (Start {minutes}m Test)"` | `"▶ {minutes} நிமிடத் தேர்வைத் தொடங்கு"` (EN: `"▶ Start {minutes}-Minute Test"`) |
| Test Controls | Reset button | [Static UI] | `"மீண்டும் தொடங்கு (Reset / Esc)"` | `"மீண்டும் தொடங்கு (Reset)"` (EN: `"Reset Test (Esc)"`) |
| Test Controls | Next passage | [Static UI] | `"அடுத்த இலக்கியம் (Next Passage)"` | `"அடுத்த இலக்கியம்"` (EN: `"Next Passage"`) |
| Save Feedback | Saving | [Static UI] | `"முடிவுகள் சேமிக்கப்படுகின்றன…"` | `"முடிவுகள் சேமிக்கப்படுகின்றன…"` (EN: `"Saving results…"`) |
| Save Feedback | Saved | [Static UI] | `"முடிவுகள் வெற்றிகரமாக சேமிக்கப்பட்டன!"` | `"முடிவுகள் வெற்றிகரமாக சேமிக்கப்பட்டன!"` (EN: `"Results saved successfully!"`) |
| Save Feedback | Local backup | [Dynamic UI] | `"உள்ளூர் நினைவகத்தில் சேமிக்கப்பட்டது ({saveError})"` | `"உள்ளூர் நினைவகத்தில் சேமிக்கப்பட்டது ({saveError})"` (EN: `"Saved to local backup ({saveError})"`) |
| Speed Results | Modal Title | [Static UI] | `"வேகப் பரிசோதனை முடிந்தது!"` | `"வேகப் பரிசோதனை முடிந்தது!"` (EN: `"Speed Test Completed!"`) |
| Speed Results | Modal Subtitle | [Dynamic UI] | `"{minutes} நிமிட நேர வரம்புத் தட்டச்சுப் பயிற்சி"` | `"{minutes} நிமிட நேர வரம்புத் தட்டச்சுப் பயிற்சி"` (EN: `"{minutes}-Minute Timed Typing Test"`) |
| Speed Results | Metric Cards | [Static UI] | `"வேகம்"`, `"துல்லியம்"`, `"நேரம்"`, `"எழுத்துருக்கள்"` | `"வேகம்"`, `"துல்லியம்"`, `"நேரம்"`, `"எழுத்துருக்கள்"` (EN: `"Speed"`, `"Accuracy"`, `"Time"`, `"Characters"`) |
| Speed Results | Time sub | [Dynamic UI] | `"வினாடிகள் ({minutes}m)"` | `"வினாடிகள் ({minutes}m)"` (EN: `"Seconds ({minutes}m)"`) |
| Speed Results | Char sub | [Dynamic UI] | `"({keystrokes} விசை • {errors} பிழை)"` | `"({keystrokes} விசை • {errors} பிழை)"` (EN: `"({keystrokes} strokes • {errors} errors)"`) |
| Speed Results | Buttons | [Static UI] | `"மீண்டும் செய் (Try Again)"`, `"அடுத்த இலக்கியம் (Next Passage)"` | `"மீண்டும் செய்"`, `"அடுத்த இலக்கியம்"` (EN: `"Try Again"`, `"Next Passage"`) |

### F. Dashboard & Progress Page (`client/src/features/progress/components/Dashboard.tsx`)

| Location | String / Element | Category | Current Value | Target Tamil (`ta`) Translation |
| :--- | :--- | :--- | :--- | :--- |
| Header | Page title | [Static UI] | `"உங்கள் முன்னேற்றம் (Your Progress)"` | `"உங்கள் முன்னேற்றம்"` (EN: `"Your Progress"`) |
| Header | Welcome user | [User Content] | `"வரவேற்கிறோம், {displayName}"` | `"வரவேற்கிறோம், {displayName}"` (EN: `"Welcome, {displayName}"`) |
| Header | Guest notice | [Static UI] | `"விருந்தினர் முறை — கணினியில் தற்காலிகமாக பதிவு செய்யப்படுகிறது (Sign in to persist across devices)"` | `"விருந்தினர் பயன்முறை — கணினியில் தற்காலிகமாக சேமிக்கப்படுகிறது"` (EN: `"Guest Mode — saved locally on this computer (Sign in to sync across devices)"`) |
| Header | Refresh button | [Static UI] | `"புதுப்பி (Refresh)"` | `"புதுப்பி"` (EN: `"Refresh"`) |
| Loading State | Spinner text | [Static UI] | `"Loading your progress…"` | `"உங்கள் விவரங்கள் ஏற்றப்படுகின்றன…"` (EN: `"Loading your progress…"`) |
| Stats Cards | 4 Metric cards | [Static UI] | `"மொத்த அமர்வுகள்"` / `"சிறந்த வேகம்"` / `"சராசரி வேகம்"` / `"சராசரி துல்லியம்"` | `"மொத்த அமர்வுகள்"`, `"சிறந்த வேகம்"`, `"சராசரி வேகம்"`, `"சராசரி துல்லியம்"` (EN: `"Total Sessions"`, `"Best Speed"`, `"Average Speed"`, `"Avg Accuracy"`) |
| Language Breakdown | Section title | [Static UI] | `"மொழிப் பகுப்பாய்வு (Sessions by Language)"` | `"மொழிப் பகுப்பாய்வு"` (EN: `"Sessions by Language"`) |
| Language Breakdown | Sub | [Dynamic UI] | `"{count} sessions"` | `"{count} அமர்வுகள்"` (EN: `"{count} sessions"`) |
| Guest Alert Box | Nudge text | [Static UI] | `"💡 உள்நுழையவும் (Sign in) உங்கள் முன்னேற்றத்தை அனைத்து சாதனங்களிலும் சேமிக்கலாம்."` | `"💡 உள்நுழைவதன் மூலம் முன்னேற்றத்தை அனைத்து சாதனங்களிலும் சேமிக்கலாம்."` (EN: `"💡 Sign in to sync your progress across all your devices."`) |
| Session Table | Heading | [Static UI] | `"சமீபத்திய அமர்வுகள் (Recent Sessions)"` | `"சமீபத்திய அமர்வுகள்"` (EN: `"Recent Sessions"`) |
| Empty State | Heading & Sub | [Static UI] | `"இன்னும் அமர்வுகள் எதுவும் இல்லை (No sessions yet)"` / `"வேகப் பரிசோதனை அல்லது பாடங்களை முடித்து..."` | `"இன்னும் அமர்வுகள் எதுவும் இல்லை"` / `"பாடங்கள் அல்லது வேகப் பரிசோதனையை முடித்து முடிவுகளை இங்கே காணுங்கள்."` (EN: `"No sessions yet"` / `"Complete lessons or speed tests to track your stats here."`) |
| Table Headers | 6 Columns | [Static UI] | `"தேதி (Date)"`, `"மொழி (Language)"`, `"வேகம் (WPM)"`, `"துல்லியம் (Accuracy)"`, `"காலம் (Duration)"`, `"முறை (Mode)"` | `"தேதி"`, `"மொழி"`, `"வேகம்"`, `"துல்லியம்"`, `"கால அளவு"`, `"முறை"` (EN: `"Date"`, `"Language"`, `"Speed"`, `"Accuracy"`, `"Duration"`, `"Mode"`) |

### G. Auth Modal (`client/src/features/auth/components/AuthModal.tsx`)

| Location | String / Element | Category | Current Value | Target Tamil (`ta`) Translation |
| :--- | :--- | :--- | :--- | :--- |
| Dialog Header | Form Title | [Static UI] | `"Welcome Back"` / `"Create Account"` | `"மீண்டும் வருக"` / `"கணக்கை உருவாக்குக"` |
| Dialog Header | Subtitle | [Static UI] | `"Sign in to continue"` / `"Sign up to track your progress"` | `"தொடர உள்நுழையவும்"` / `"முன்னேற்றத்தை சேமிக்க கணக்கை உருவாக்கவும்"` |
| Form Field 1 | Label & Placeholder| [Static UI] | `"Display Name (Optional)"` / `"Your name"` | `"காட்சிப் பெயர் (விருப்பத்திற்குரியது)"` / `"உங்கள் பெயர்"` |
| Form Field 2 | Label & Placeholder| [Static UI] | `"Email"` / `"you@example.com"` | `"மின்னஞ்சல்"` / `"you@example.com"` |
| Form Field 3 | Label & Placeholder| [Static UI] | `"Password"` / `"••••••••"` | `"கடவுச்சொல்"` / `"••••••••"` |
| Submit Button | Action label | [Static UI] | `"Sign In"` / `"Sign Up"` / `"Please wait..."` | `"உள்நுழைக"` / `"கணக்கை உருவாக்குக"` / `"காத்திருக்கவும்…"` |
| Mode Toggle | Link button | [Static UI] | `"Already have an account? Sign in"` / `"Don't have an account? Sign up"` | `"ஏற்கனவே கணக்கு உள்ளதா? உள்நுழையவும்"` / `"புதிய பயனரா? கணக்கை உருவாக்குக"` |
| Error Message | Auth error text | [Dynamic UI] | `error` (e.g. `"Invalid login credentials"`) | Translated fallback message or raw error |

### H. Virtual Keyboard & Guidance (`client/src/features/keyboard/components/VirtualKeyboard.tsx`, `client/src/features/keyboard/components/HandVisualizer.tsx`)

| Location | String / Element | Category | Current Value | Target Tamil (`ta`) Translation |
| :--- | :--- | :--- | :--- | :--- |
| Space Bar | Key Label | [Static UI] | `"Space Bar (வெற்றிடம்)"` | `"வெற்றிடம் (Space)"` (EN: `"Space Bar"`) |
| Key Legend | Legend tags | [Static UI] | `"அடுத்த விசை (Next key)"`, `"Shift விசை (Shift required)"` | `"அடுத்த விசை"`, `"Shift விசை"` (EN: `"Next key"`, `"Shift required"`) |
| Key Legend | Hands mode label | [Static UI] | `"✋ Integrated Hand Guidance"`, `"📋 Separate Hand Card"`, `"🚫 Hand Guidance Off"` | `"✋ ஒருங்கிணைந்த கை வழிகாட்டி"`, `"📋 தனித்த கை வழிகாட்டி அட்டை"`, `"🚫 கை வழிகாட்டி ஆஃப்"` |
| Finger Prompt | Prompt label | [Static UI] | `"பரிந்துரைக்கப்பட்ட விரல்:"` | `"பரிந்துரைக்கப்பட்ட விரல்:"` (EN: `"Recommended Finger:"`) |
| Finger Prompt | Shift finger cue | [Dynamic UI] | `"வலது சிறுவிரல் (Right Pinky) + {char}"` | `"வலது சிறுவிரல் + {char}"` (EN: `"Right Pinky + {char}"`) |
| Finger Legend | Title | [Static UI] | `"கை விரல் வண்ண வழிகாட்டி (Finger Zones Legend)"` | `"விரல் மண்டல வண்ண வழிகாட்டி"` (EN: `"Finger Zones Legend"`) |
| Settings Modal | Modal Title | [Static UI] | `"விசைப்பலகை அமைப்புகள் (Keyboard Settings)"` | `"விசைப்பலகை அமைப்புகள்"` (EN: `"Keyboard Settings"`) |
| Settings Modal | Style Setting | [Static UI] | `"விசைப்பலகை பாணி (Keyboard Style)"` | `"விசைப்பலகை பாணி"` (EN: `"Keyboard Style"`) |
| Settings Modal | Hands Mode | [Static UI] | `"கை வழிகாட்டுதல் முறை (Hands Display Mode)"` | `"கை வழிகாட்டுதல் முறை"` (EN: `"Hands Display Mode"`) |
| Settings Modal | Animation Setting | [Static UI] | `"அனிமேஷன் இயக்கம் (Hand Animation)"` | `"அனிமேஷன் இயக்கம்"` (EN: `"Hand Animation"`) |
| Settings Modal | Opacity Setting | [Static UI] | `"கை ஒளி ஊடுருவல் (Hand Opacity)"` | `"கை ஒளி ஊடுருவல்"` (EN: `"Hand Opacity"`) |
| Settings Modal | Additional | [Static UI] | `"கூடுதல் வழிகாட்டிகள் (Additional Guidance)"` | `"கூடுதல் வழிகாட்டிகள்"` (EN: `"Additional Guidance"`) |
| Settings Modal | Accent Color | [Static UI] | `"அடுத்த விசை நிறம் (Active Key Theme)"` | `"அடுத்த விசை நிறம்"` (EN: `"Active Key Theme"`) |
| Hand Visualizer | Finger badge | [Dynamic UI] | `"பயன்படுத்த வேண்டிய விரல் (Recommended Finger): {name}"` | `"பயன்படுத்த வேண்டிய விரல்: {name}"` (EN: `"Recommended Finger: {name}"`) |
| Hand Visualizer | Idle status | [Static UI] | `"விசையை அழுத்த தயாராக இருங்கள் (Ready to type)"` | `"விசையை அழுத்த தயாராக இருங்கள்"` (EN: `"Ready to type"`) |

---

## 4. Recommended Translation Architecture & Rationale

We evaluated two main approaches:
1. **Lightweight TypeScript Dictionary + React Context** (`src/shared/i18n/`)
2. **`react-i18next` + `i18next`**

### Evaluation & Comparison

| Criterion | Option A: Lightweight TS Dictionary (Recommended) | Option B: `react-i18next` |
| :--- | :--- | :--- |
| **New Dependencies** | **0 packages** | 2 packages (`i18next`, `react-i18next`) |
| **Bundle Size Overhead** | **~1.2 KB** (zero library code, just dictionary files) | **~35–45 KB** parsed JS |
| **Type Safety** | **100% strict autocompletion**; missing keys or invalid keys fail at `npm run typecheck` | Requires manual generic type augmentation (`declare module 'i18next'`) |
| **Interpolation** | Simple function call `t('speedTest.targetChars', { count: 450 })` | Handled via template tags `{count}` |
| **Build & Tooling Impact** | Pure TypeScript, works instantly with Vite + Vitest without mocks | Requires test mocking or i18next test harness in Vitest |
| **Maintenance Burden** | Minimal — clean, readable TypeScript files | Moderate — requires understanding i18next lifecycle and plugins |
| **Future Extensibility** | Easy to add Kannada (`kn`), Hindi (`hi`), or convert to i18next later | High out-of-the-box support for 20+ languages |

### Rationale for Recommending Option A

TypeBharat Phase 1 targets exactly **two languages** (`en` and `ta`) across 4 main routes. The app is a performance-focused typing tool where minimizing runtime overhead and preventing latency jitter is essential.
- With Option A, adding a new key to English immediately flags a TypeScript compile-time error if omitted from Tamil.
- There are no asynchronous translation loading states, eliminating UI flicker or flashing untranslated keys.
- If Phase 2 expands to 10+ languages with lazy-loaded backend CDN chunks, the dictionary files can be migrated directly into standard i18next JSON resources without changing the call sites.

---

## 5. Proposed Translation Resource Structure with Sample Key Names

### Directory Structure

```text
client/src/shared/i18n/
├── index.ts               # Hook (useTranslation) and UiLanguageContext provider
├── types.ts               # Type definitions: UiLanguage, TranslationDictionary
├── locales/
│   ├── en.ts              # English dictionary (source of truth schema)
│   └── ta.ts              # Tamil dictionary (strictly typed against en.ts)
└── utils.ts               # Interpolation and storage helpers
```

### Type Definition Contract (`client/src/shared/i18n/types.ts`)

```typescript
export type UiLanguage = 'en' | 'ta';

export interface UiLanguageContextType {
  language: UiLanguage;
  setLanguage: (lang: UiLanguage) => void;
  t: <T extends TranslationKey>(key: T, params?: InterpolationParams) => string;
}
```

### Sample Resource Keys (`locales/en.ts` & `locales/ta.ts`)

```typescript
// en.ts
export const en = {
  nav: {
    home: 'Home',
    tutorial: 'Tutorial',
    speedTest: 'Speed Test',
    dashboard: 'Dashboard',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    themeLight: 'Switch to light mode',
    themeDark: 'Switch to dark mode',
  },
  home: {
    advisoryPrefix: 'Desktop Notice: ',
    advisoryText: 'Tamil99 touch typing is designed for physical desktop keyboards. A desktop experience is recommended.',
    badgeInfitt: 'INFITT-Standard Tamil99 Keyboard Layout',
    heroTitle: 'Master Tamil Touch Typing with Precision',
    heroSubtitle: 'Learn proper Tamil99 touch typing with structured lessons, real-time accuracy tracking, and finger guidance.',
    startLearning: 'Start Learning',
    speedTest: 'Speed Test',
    courseProgress: 'Tamil99 Course Progression',
    viewFullCourse: 'View Full Course',
    lessonsCount: '{count} lessons',
  },
  tutorial: {
    courseBannerBadge: 'Official Tamil99 Curriculum (INFITT Standard)',
    courseBannerTitle: 'Tamil99 Typing Course',
    courseBannerDesc: 'From home row to full sentences, learn Tamil typing with proper finger placements and techniques.',
    progress: 'Progress',
    lessonPrefix: 'Lesson {order}',
    completed: 'Completed',
    locked: 'Locked',
    unlocked: 'Unlocked',
    start: 'Start',
    practiceAgain: 'Practice Again',
  },
  lessonPlayer: {
    minSpeed: 'Min Speed: {wpm} WPM',
    minAccuracy: 'Accuracy: {accuracy}%',
    typoAlert: 'Error! Press Backspace to correct and continue.',
    keyboardReady: '● Keyboard ready - start typing',
    clickToFocus: '👆 Click here to focus',
    nextKey: 'Next key:',
    fingerToUse: 'Finger to use: {finger}',
    wpm: 'Speed (WPM)',
    accuracy: 'Accuracy',
    progress: 'Progress',
    reset: 'Reset',
  },
  speedTest: {
    title: 'Speed Test',
    subtitle: '1, 2, 3, and 5-minute typing tests • ISTM Standard: 5 keystrokes = 1 word',
    durationLabel: 'Test Duration:',
    locked: 'Test In Progress',
    toggleKeyboard: 'Virtual Keyboard:',
    on: 'ON',
    off: 'OFF',
    targetChars: 'Target: ~{count} characters',
    categoryLabel: 'Tamil Literature Category:',
    selectWorkLabel: 'Select Specific Work:',
    randomWork: '🎲 Random Literature',
    timeRemaining: 'Time Remaining',
    speedWpm: 'Speed (WPM)',
    charsProgress: 'Characters',
    arenaTitle: 'Typing Arena',
    arenaHint: '• Click inside and start typing',
    startTestBtn: '▶ Start {minutes}-Minute Test',
    resetBtn: 'Reset (Esc)',
    nextPassageBtn: 'Next Passage',
  },
  dashboard: {
    title: 'Your Progress',
    guestNotice: 'Guest Mode — saved locally on this computer (Sign in to sync across devices)',
    refresh: 'Refresh',
    loading: 'Loading your progress…',
    totalSessions: 'Total Sessions',
    bestWpm: 'Best Speed',
    avgWpm: 'Average Speed',
    avgAccuracy: 'Avg Accuracy',
    sessionsByLang: 'Sessions by Language',
    recentSessions: 'Recent Sessions',
    noSessions: 'No sessions yet',
    colDate: 'Date',
    colLang: 'Language',
    colWpm: 'Speed (WPM)',
    colAccuracy: 'Accuracy',
    colDuration: 'Duration',
    colMode: 'Mode',
  },
  auth: {
    welcomeBack: 'Welcome Back',
    createAccount: 'Create Account',
    signInSubtitle: 'Sign in to continue',
    signUpSubtitle: 'Sign up to track your progress',
    displayName: 'Display Name (Optional)',
    email: 'Email',
    password: 'Password',
    signInBtn: 'Sign In',
    signUpBtn: 'Sign Up',
    loadingBtn: 'Please wait...',
    haveAccount: 'Already have an account? Sign in',
    needAccount: "Don't have an account? Sign up",
  },
  keyboard: {
    spaceBar: 'Space Bar',
    nextKey: 'Next key',
    shiftRequired: 'Shift required',
    settingsTitle: 'Keyboard Settings',
    settingsStyle: 'Keyboard Style',
    settingsHandsMode: 'Hands Display Mode',
    settingsAnimation: 'Hand Animation',
    settingsOpacity: 'Hand Opacity',
    settingsGuidance: 'Additional Guidance',
    fingerHintPrompt: 'Finger Hint Bar',
    fingerZonesLegend: 'Finger Zones Legend',
    activeKeyTheme: 'Active Key Theme',
    recommendedFinger: 'Recommended Finger: {name}',
    readyToType: 'Ready to type',
  },
};
```

---

## 6. Language Selector Placement & Behaviour

### Location in the Interface

1. **Desktop Header Navigation**:
   Place the UI Language Selector immediately to the left of the Theme Toggle button in `client/src/app/App.tsx`:
   ```
   [Logo]  [Home | Tutorial | Speed Test | Dashboard]  ...  [🌐 EN | தமிழ்]  [🌙 Theme]  [Sign In]
   ```
2. **Mobile Menu**:
   Inside the mobile slide-down menu in `client/src/app/App.tsx`, place a dedicated language switcher row with clear touch targets.

### Visual Appearance

- Pill-shaped segmented toggle with two options:
  - **English** (rendered as `English` or `EN`)
  - **தமிழ்** (rendered in `Noto Sans Tamil` as `தமிழ்`)
- Active selection highlighted using `--brand-primary` or `--bg-surface-secondary` with strong contrast.
- Tooltip/`aria-label`: `"Select Website Language"` / `"வலைத்தள மொழியைத் தேர்ந்தெடுக்கவும்"`.

### Operational Behaviour

- **Immediate Reactive Update**: Switching language triggers an immediate React state update via Context. **Zero page reload** is required.
- **Route Preservation**: The user stays on the exact same route (`/`, `/tutorial`, `/speed-test`, `/dashboard`) without any redirects.
- **Active Session Preservation**:
  - If a user is midway through a timed speed test or lesson, switching UI language **does not reset** the timer, the `useInputEngine` keystroke state, or current typed text. The passage remains in Tamil script.
  - Selected curriculum lesson (`?lesson=unit-1-lesson-1`) remains intact because route search parameters are unaffected.

---

## 7. Default Language & Persistence Recommendation

### Recommended Initial Resolution Algorithm

```typescript
export function resolveInitialUiLanguage(): UiLanguage {
  try {
    const saved = localStorage.getItem('typebharat_ui_language');
    if (saved === 'en' || saved === 'ta') {
      return saved;
    }
    // Auto-detect browser preference
    const browserLangs = navigator.languages || [navigator.language];
    const prefersTamil = browserLangs.some(l => l.toLowerCase().startsWith('ta'));
    return prefersTamil ? 'ta' : 'en';
  } catch {
    return 'en';
  }
}
```

### Persistence Strategy

1. **Guest / Anonymous Users**:
   Stored in `localStorage` under key `typebharat_ui_language` (values: `'en'` | `'ta'`).
   - If invalid/corrupted value is found in `localStorage`, safely fallback to `'en'`.
2. **Authenticated Users**:
   - Primary: Stored in `localStorage` for instant synchronous rendering on app load (no flicker).
   - Secondary (Optional Cloud Sync): When logged in, sync to Supabase user metadata via `supabase.auth.updateUser({ data: { ui_language: lang } })`.
   - **No Database Schema Change Required**: Storing `ui_language` in Supabase's built-in `auth.users.raw_user_meta_data` avoids altering `user_profiles` or writing database migrations.

---

## 8. Tamil Typography & Responsive Considerations

### Font Loading & Family

1. **Preloaded Fonts**:
   `client/index.html` already loads:
   `family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Tamil:wght@400;500;600;700;800`.
   No new font imports are required.
2. **Font-Family Cascade**:
   When UI language is `ta`, apply `.font-tamil` or set `document.documentElement.setAttribute('lang', 'ta')` with CSS:
   ```css
   html[lang="ta"] body {
     font-family: 'Noto Sans Tamil', system-ui, sans-serif;
   }
   ```

### Vertical Metrics & Matra Overflow

- Tamil vowel signs (e.g. ி, ீ, ு, ூ, ்) extend higher and lower than Latin ascenders and descenders.
- **Rule**: Avoid tight line-heights (`leading-none` or `leading-tight`) on Tamil text. Use at least `leading-normal` or `leading-relaxed` (`1.5` to `1.75`) to prevent diacritic clipping on keycaps, badges, and table headers.

### Label Length Variations

- Tamil words are frequently **20% to 40% longer** in character count than their English equivalents.
  - Example: `"Speed Test"` (10 chars) → `"வேகப் பரிசோதனை"` (14 graphemes, 34 bytes).
  - Example: `"Dashboard"` (9 chars) → `"முன்னேற்றம்"` (11 graphemes, 30 bytes).
- **Responsive Flex/Grid Safeguards**:
  - Buttons and navbar links must use `whitespace-nowrap` or adequate `min-width` so text does not awkwardly break into single-letter rows.
  - Mobile navbar items in `client/src/app/App.tsx` should stack cleanly.
  - Stats cards on Dashboard and Speed Test have enough grid spacing (`grid-cols-2 sm:grid-cols-4`) to accommodate Tamil strings without wrapping out of bounds.

---

## 9. Separation Between UI Language & Typing Content

```
┌────────────────────────────────────────────────────────────────────────┐
│                        TYPEBHARAT APPLICATION                          │
├───────────────────────────────────┬────────────────────────────────────┤
│       WEBSITE UI LANGUAGE         │       TYPING SCRIPT & LAYOUT       │
├───────────────────────────────────┼────────────────────────────────────┤
│ • Managed by: UiLanguageContext   │ • Managed by: LanguageContext      │
│ • State: 'en' | 'ta'              │ • State: LanguageDefinition (Tamil)│
│ • Storage Key:                    │ • Storage Key:                     │
│   'typebharat_ui_language'        │   'typebharat_active_language'     │
│ • Controls: Navbar, buttons,      │ • Controls: Tamil99 virtual keys,  │
│   instructions, tooltips, dialogs,│   typing engine IME, literature    │
│   card headings, stats labels     │   passages, practice texts         │
└───────────────────────────────────┴────────────────────────────────────┘
```

### Existing Coupling Risks & Mitigations

1. **`LanguageSelector.tsx` Naming Ambiguity**:
   The existing component `client/src/features/keyboard/components/LanguageSelector.tsx` controls the **typing practice language** (Tamil vs Hindi vs Kannada). It is rendered inside `SpeedTestPage.tsx` at line 386.
   *Mitigation*: The new UI switcher must be named `UiLanguageSelector.tsx` located in `client/src/shared/components/UiLanguageSelector.tsx` to prevent any confusion.
2. **`SpeedTestPage.tsx` Guard `isTamil`**:
   `SpeedTestPage.tsx` line 42 checks `const isTamil = activeLanguage.code === 'ta'`. This checks whether the *typing script* is Tamil. This must **not** be linked to the UI language. The Tamil literature passages should continue to display regardless of whether the UI is in English or Tamil.
3. **Practice Passages & Lesson Texts**:
   The canonical texts in `allTamilLiterature` and `TAMIL99_CURRICULUM` must remain strictly in original Tamil Unicode. Switching the website UI to English does not translate Bharathiar’s poems or Gandhi’s letters into English.

---

## 10. Routing, Metadata, Accessibility & SEO Considerations

### Routing Strategy

- **Recommendation for Phase 1**: **Single Canonical Route Pattern**.
  Do **not** introduce prefixed routes like `/en/tutorial` or `/ta/tutorial` in Phase 1.
  - Keeping canonical routes (`/`, `/tutorial`, `/speed-test`, `/dashboard`) guarantees 100% backward compatibility for all existing bookmarks, direct URLs, and browser refresh operations.

### HTML `lang` Attribute & Metadata

- Whenever `uiLanguage` changes, dynamically update:
  ```typescript
  document.documentElement.lang = uiLanguage; // 'en' or 'ta'
  ```
- **Document Title & Meta Description**:
  Update dynamically per page and language:
  - English: `TypeBharat — Master Tamil Touch Typing`
  - Tamil: `TypeBharat — நேர்த்தியான தமிழ் தட்டச்சு பயிற்சி`

### Accessibility (a11y)

- The UI Language Selector button must include `aria-label="Select website language"`.
- All icons (`Home`, `BookOpen`, `Keyboard`, `BarChart3`) retain `aria-hidden="true"`, with localized visible text labels.

---

## 11. Testing Strategy

Existing tests in the client repository are run using Vitest (`npm test` / `npx vitest run`).

### New Tests to Add

Create a dedicated test file: `client/src/shared/i18n/i18n.test.ts` covering:
1. **Dictionary Schema Parity**: All keys in `en.ts` exist in `ta.ts` and vice versa, verifying zero missing translation keys.
2. **Interpolation Unit Tests**: Verify `{count}`, `{minutes}`, `{wpm}` parameter replacements work correctly in English and Tamil.
3. **Fallback Behaviour**: Verify that a missing key or empty string falls back gracefully to English without throwing errors.
4. **Language Persistence & Detection**: Test `localStorage` reading, writing, and browser language auto-detection logic with simulated `window.navigator`.
5. **No Regression on Typing Engine**: Run existing `Tamil99Engine.test.ts` and `curriculumValidation.test.ts` to ensure 100% pass rate.

---

## 12. Potential Risks, Edge Cases & Regressions

| Risk / Edge Case | Likelihood | Impact | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **Accidental coupling with `LanguageContext`** | Medium | High | Keep `UiLanguageContext` completely independent. Do not import or mix types. |
| **Layout overflow with longer Tamil labels** | Medium | Medium | Use responsive flex wrapping, avoid fixed pixel widths on buttons, verify with browser subagent. |
| **Typing session reset on UI language switch** | Low | High | Ensure `useInputEngine` and active lesson state are hosted above or outside the re-rendered text nodes. |
| **Flash of untranslated text on initial load** | Low | Low | Resolve initial language synchronously from `localStorage` before rendering `<App />`. |
| **Corrupted `localStorage` value** | Low | Low | Validate stored value against whitelist `['en', 'ta']`; fallback to `'en'` on unexpected string. |
| **Browser title / metadata out of sync** | Low | Low | Sync `document.title` and `document.documentElement.lang` in a `useEffect` inside `UiLanguageProvider`. |

---

## 13. Exact Implementation Sequence

1. **Step 1: Create Type Definitions & Translation Dictionaries**
   - Create `client/src/shared/i18n/types.ts`
   - Create `client/src/shared/i18n/locales/en.ts` (all English strings)
   - Create `client/src/shared/i18n/locales/ta.ts` (all Tamil strings)
   - Create `client/src/shared/i18n/utils.ts` (interpolation & detection helpers)
2. **Step 2: Create `UiLanguageContext` and Provider**
   - Create `client/src/shared/i18n/UiLanguageContext.tsx`
   - Export hook `useTranslation()` / `useUiLanguage()`
   - Add unit tests in `client/src/shared/i18n/i18n.test.ts` and run `npm test`
3. **Step 3: Register Provider in Application Shell**
   - In `client/src/app/providers.tsx`, wrap children with `<UiLanguageProvider>`
4. **Step 4: Create UI Language Selector Component**
   - Create `client/src/shared/components/UiLanguageSelector.tsx`
   - Insert it into header and mobile navigation in `client/src/app/App.tsx`
5. **Step 5: Replace Hardcoded Strings in Components**
   - Update `client/src/app/App.tsx` (nav, auth button, footer)
   - Update `client/src/pages/HomePage.tsx`
   - Update `client/src/features/lessons/components/CourseMap.tsx`
   - Update `client/src/features/lessons/components/LessonPlayer.tsx`
   - Update `client/src/features/lessons/components/LessonResultsModal.tsx`
   - Update `client/src/pages/SpeedTestPage.tsx`
   - Update `client/src/features/progress/components/Dashboard.tsx`
   - Update `client/src/features/auth/components/AuthModal.tsx`
   - Update `client/src/features/keyboard/components/VirtualKeyboard.tsx`
6. **Step 6: Quality Verification & Regressions**
   - Run `npm run typecheck`
   - Run `npm run lint`
   - Run `npm test`
   - Run `npm run build`
   - Validate live visual rendering and language switching in both English and Tamil using browser automation.

---

## 14. Files Expected to be Modified During Implementation

### New Files to Create

1. `client/src/shared/i18n/types.ts`
2. `client/src/shared/i18n/locales/en.ts`
3. `client/src/shared/i18n/locales/ta.ts`
4. `client/src/shared/i18n/utils.ts`
5. `client/src/shared/i18n/UiLanguageContext.tsx`
6. `client/src/shared/i18n/index.ts`
7. `client/src/shared/i18n/i18n.test.ts`
8. `client/src/shared/components/UiLanguageSelector.tsx`

### Existing Files to Modify

1. `client/src/app/providers.tsx` — Mount `<UiLanguageProvider>`
2. `client/src/app/App.tsx` — Mount `UiLanguageSelector`, translate navbar, auth button, and footer
3. `client/src/pages/HomePage.tsx` — Translate hero, highlights, course preview, and features
4. `client/src/features/lessons/components/CourseMap.tsx` — Translate course banner, unit status, lesson cards, and action buttons
5. `client/src/features/lessons/components/LessonPlayer.tsx` — Translate HUD, guidance hints, criteria banner, and typo alert
6. `client/src/features/lessons/components/LessonResultsModal.tsx` — Translate result headings, criteria text, metric cards, and buttons
7. `client/src/pages/SpeedTestPage.tsx` — Translate header, duration bar, literature selection, stats HUD, and results dialog
8. `client/src/features/progress/components/Dashboard.tsx` — Translate header, guest nudge, metric cards, breakdown bar, and session table
9. `client/src/features/auth/components/AuthModal.tsx` — Translate titles, form fields, submit buttons, and toggle links
10. `client/src/features/keyboard/components/VirtualKeyboard.tsx` — Translate keyboard settings modal, finger hints, and zone legends
11. `client/src/features/keyboard/components/HandVisualizer.tsx` — Translate finger recommendation cue

---

## 15. Dependencies That May Need to Be Added, with Justification

### Recommendation: **Zero (0) New Dependencies**

- **Justification**:
  A fully type-safe TypeScript dictionary pattern requires **no external packages**.
  - `i18next` and `react-i18next` are unnecessary overhead for a 2-language app at this scale.
  - Adding zero packages prevents dependency bloat, security audit vulnerabilities, bundle weight increase, and Vitest mocking overhead.
  - All requirements (key translation, parameter interpolation, language switching, localStorage persistence, fallback) are implemented in ~120 lines of clean, tested TypeScript code.

---

## 16. Acceptance Criteria for Phase 1

1. **Language Switching**:
   - The user can toggle between English and Tamil from any page via the header selector.
   - The UI updates immediately without a full page reload or route transition.
2. **Translation Coverage**:
   - In English mode, all navigation items, buttons, page headings, instructions, tooltips, dialogs, and table headers display in natural English.
   - In Tamil mode, all those same UI elements display in accurate, grammatical Tamil.
3. **Typing Separation**:
   - Switching the UI language has **no effect** on the typing practice language, Tamil99 keyboard layout, input engine composition, literary texts, or curriculum target text.
4. **State & Progress Preservation**:
   - Switching UI language during an active speed test or lesson does not reset the timer, clear typed text, or reset score counters.
5. **Persistence**:
   - Refreshing the browser preserves the chosen UI language (`typebharat_ui_language` in `localStorage`).
   - First-time visitors are presented with the auto-detected language (or English default) without errors.
6. **Accessibility & SEO**:
   - Document `lang` attribute dynamically matches active UI language (`<html lang="en">` vs `<html lang="ta">`).
   - Browser tab title reflects the active UI language.
   - The language selector is keyboard focusable and accessible.
7. **Zero Regressions**:
   - `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` all pass cleanly.
