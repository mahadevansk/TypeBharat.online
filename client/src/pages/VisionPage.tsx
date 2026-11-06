import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Quote,
  Keyboard,
  Zap,
  CheckCircle,
  Monitor,
  Apple,
  Terminal,
  GraduationCap,
  Heart,
  ArrowRight,
  BookOpen,
  Sparkles,
  Info,
  Languages,
  Check,
  Copy,
} from 'lucide-react';
import { useTranslation, useDocumentMetadata } from '@shared/i18n';

interface OSGuide {
  icon: typeof Monitor;
  title: string;
  nativeTitle: string;
  steps: {
    en: string;
    ta: string;
  }[];
  shortcut?: string;
}

export default function VisionPage() {
  const { t, language } = useTranslation();
  useDocumentMetadata(t('meta.visionTitle'), t('meta.visionDesc'));

  const [activeOS, setActiveOS] = useState<'windows' | 'mac' | 'linux'>('windows');
  const [copiedStep, setCopiedStep] = useState<number | null>(null);
  const [showEnglishSynopsis, setShowEnglishSynopsis] = useState(false);

  const isTamil = language === 'ta';

  const osGuides: Record<'windows' | 'mac' | 'linux', OSGuide> = {
    windows: {
      icon: Monitor,
      title: 'Windows 10 / 11',
      nativeTitle: 'விண்டோஸ் கணினி',
      shortcut: 'Win + Space (Switch Keyboards)',
      steps: [
        {
          en: 'Open Settings by pressing Win + I.',
          ta: 'Settings (அமைப்புகள்) பக்கத்தைத் திறக்கவும் (Win + I).',
        },
        {
          en: 'Go to "Time & Language" from the left sidebar.',
          ta: 'இடதுபுறப் பட்டியலில் "Time & Language" (நேரம் மற்றும் மொழி) என்பதைத் தேர்ந்தெடுக்கவும்.',
        },
        {
          en: 'Select "Language & Region".',
          ta: '"Language & Region" (மொழி மற்றும் பகுதி) என்பதைத் தேர்ந்தெடுக்கவும்.',
        },
        {
          en: 'Click "Add a language" and search for "Tamil (India)".',
          ta: '"Add a language" என்பதைக் கிளிக் செய்து "Tamil" என்று தேடி சேர்க்கவும்.',
        },
        {
          en: 'Once added, click the three dots (...) next to Tamil and select "Language options".',
          ta: 'சேர்த்த பிறகு, தமிழின் அருகில் உள்ள மூன்று புள்ளிகளை (...) கிளிக் செய்து "Language options" செல்லவும்.',
        },
        {
          en: 'Under Keyboards, click "Add a keyboard" and select "Tamil 99".',
          ta: 'Keyboards பிரிவில், "Add a keyboard" என்பதைக் கிளிக் செய்து "Tamil 99" என்பதைத் தேர்ந்தெடுக்கவும்.',
        },
      ],
    },
    mac: {
      icon: Apple,
      title: 'macOS (Apple Mac)',
      nativeTitle: 'மேக் கணினி',
      shortcut: 'Ctrl + Space or Globe Key (Switch Keyboards)',
      steps: [
        {
          en: 'Open Apple Menu  → System Settings.',
          ta: 'Apple Menu  → System Settings (கணினி அமைப்புகள்) பக்கத்தைத் திறக்கவும்.',
        },
        {
          en: 'Scroll down and select "Keyboard" from the sidebar.',
          ta: 'பக்கப்பட்டியலில் கீழ் நோக்கி உருட்டி "Keyboard" (விசைப்பலகை) என்பதைத் தேர்ந்தெடுக்கவும்.',
        },
        {
          en: 'Under the "Text Input" section, click "Edit..." next to Input Sources.',
          ta: 'Text Input பகுதியில், Input Sources அருகில் உள்ள "Edit..." என்பதைக் கிளிக் செய்யவும்.',
        },
        {
          en: 'Click the "+" button at the bottom-left of the dialog.',
          ta: 'கீழ் இடது மூலையில் உள்ள "+" பொத்தானைக் கிளிக் செய்யவும்.',
        },
        {
          en: 'Search for "Tamil" and select "Tamil - Tamil 99".',
          ta: '"Tamil" என்று தேடி "Tamil - Tamil 99" என்பதைத் தேர்ந்தெடுக்கவும்.',
        },
        {
          en: 'Click "Add" to enable the Tamil 99 layout.',
          ta: '"Add" என்பதைக் கிளிக் செய்து விசைப்பலகையைச் சேர்க்கவும்.',
        },
      ],
    },
    linux: {
      icon: Terminal,
      title: 'Linux (Ubuntu / Debian / GNOME)',
      nativeTitle: 'லினக்ஸ் கணினி',
      shortcut: 'Super (Win) + Space (Switch Keyboards)',
      steps: [
        {
          en: 'Open System Settings.',
          ta: 'கணினி அமைப்புகளை (Settings) திறக்கவும்.',
        },
        {
          en: 'Navigate to "Keyboard" or "Region & Language".',
          ta: '"Keyboard" அல்லது "Region & Language" பகுதிக்குச் செல்லவும்.',
        },
        {
          en: 'Under "Input Sources", click the "+" button to add an input source.',
          ta: 'Input Sources கீழ், "+" பொத்தானைக் கிளிக் செய்யவும்.',
        },
        {
          en: 'Click the three vertical dots (More) and type "Tamil".',
          ta: 'மூன்று செங்குத்துப் புள்ளிகளைக் (More) கிளிக் செய்து "Tamil" என்று தட்டச்சு செய்யவும்.',
        },
        {
          en: 'Select "Tamil (Tamil99)" from the list.',
          ta: 'பட்டியலில் இருந்து "Tamil (Tamil99)" என்பதைத் தேர்ந்தெடுக்கவும்.',
        },
        {
          en: 'Click "Add" to enable the keyboard layout.',
          ta: '"Add" என்பதைக் கிளிக் செய்து அமைப்பை உறுதிப்படுத்தவும்.',
        },
      ],
    },
  };

  const handleCopyStep = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedStep(index);
    setTimeout(() => setCopiedStep(null), 2000);
  };

  const currentOSGuide = osGuides[activeOS];
  const ActiveIcon = currentOSGuide.icon;

  return (
    <div className="max-w-6xl mx-auto space-y-16 py-6 px-2 sm:px-4">
      {/* ── Page Header / Sub-Nav ── */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div
          className="badge badge-brand inline-flex items-center gap-2 text-xs font-semibold px-4 py-1.5"
        >
          <Sparkles size={14} />
          {isTamil ? 'நோக்கம் & தமிழ் 99 வரலாறு' : 'Founder’s Vision & Tamil 99 Guide'}
        </div>
        <h1
          className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight ${
            isTamil ? 'font-tamil' : ''
          }`}
          style={{ color: 'var(--text-primary)' }}
        >
          {isTamil ? 'டைப்பாரத் உருவானதன் நோக்கம்' : 'The Vision Behind TypeBharat'}
        </h1>
        <p
          className={`text-base sm:text-lg max-w-2xl mx-auto leading-relaxed ${
            isTamil ? 'font-tamil' : ''
          }`}
          style={{ color: 'var(--text-secondary)' }}
        >
          {isTamil
            ? 'தாய்மொழியை கணினியில் நேரடியாகவும், வேகமாகவும் தட்டச்சு செய்ய உதவும் எளிய வழிகாட்டி.'
            : 'Why we built TypeBharat, the science of the Tamil 99 keyboard, and how to set it up on your computer.'}
        </p>
      </div>

      {/* ── Section 1: Founder's Vision ── */}
      <section className="relative">
        <div
          className="relative rounded-3xl p-6 sm:p-10 md:p-12 overflow-hidden shadow-xl"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-default)',
          }}
        >
          {/* Decorative ambient background blur */}
          <div
            className="absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-20 -mr-20 -mt-20"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          />
          <div
            className="absolute bottom-0 left-0 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-20 -ml-20 -mb-20"
            style={{ backgroundColor: 'var(--status-success)' }}
          />

          <div className="relative z-10">
            {/* Header Badge */}
            <div className="flex flex-col items-center mb-8 text-center">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 shadow-md"
                style={{
                  backgroundColor: 'var(--brand-primary-light)',
                  color: 'var(--brand-primary)',
                }}
              >
                <Quote size={30} fill="currentColor" />
              </div>
              <h2
                className="text-3xl md:text-4xl font-extrabold font-tamil tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                நிறுவனர் உரை
              </h2>
              <span className="text-sm font-semibold tracking-wider uppercase mt-1" style={{ color: 'var(--text-muted)' }}>
                Founder's Vision · மதுரை மகாதேவன்
              </span>
            </div>

            {/* Founder's authentic Tamil letter */}
            <div
              className="font-tamil text-base md:text-lg leading-relaxed space-y-6 text-justify"
              style={{ color: 'var(--text-primary)' }}
            >
              <p className="p-4 sm:p-5 rounded-2xl font-medium" style={{ backgroundColor: 'var(--bg-surface-secondary)' }}>
                வணக்கம், <strong>டைப்பாரத் (TypeBharat)</strong> இணையதளத்தின் நோக்கம் நாம் தமிழை நம் கணினியில் தங்கிளிஷ் (Tanglish) முறையில் அல்லாமல் நேரடியாக தமிழை உயிர் + மெய் எழுத்துக்களின் கூட்டாக தட்டச்சு செய்ய உதவும் ஒரு கணினி தட்டச்சு வடிவமைப்பு ஆகும். இதை நாம் ஆங்கிலம் தட்டச்சு செய்ய உதவும் QWERTY தட்டச்சு முறைப்போல ஒரு ஸ்டான்டர்ட் (Standard) தட்டச்சு ஆகும். இதனை நாம் கற்க எப்படி ஆங்கில தட்டச்சு முறைப் போல இதனையும் நீங்கள் எழுத்துக்களை தட்டச்சு செய்ய பழக வேண்டும்.
              </p>

              <p>
                நான் இந்த வருட தொடக்கத்தில் தமிழில் கட்டுரை எழுத தொடங்கினேன் அப்பொழுது நான் <em>Zero To One</em> எனும் புத்தகமும் படித்துக்கொண்டிருந்தேன். தமிழில் கட்டுரையை கணினியில் எழுத ஆரம்பித்தேன், அப்பொழுது வேகமாக தமிழில் தட்டச்சு செய்வது எப்படி என்று தேடினேன். அப்படி தேடும் பொழுது <strong>தமிழ் 99 (Tamil 99)</strong> எனும் கணினி தட்டச்சு முறையும் அதனை எளிதில் கற்கலாம் என்னும் காணொலிகளை பார்த்து கற்றுக்கொண்டேன்.
              </p>

              <p>
                இந்த சமயத்தில் <em>Zero to One</em> புத்தகத்தில் கூகுள் மற்றும் மற்ற நிறுவனங்கள் எப்படி செயல்படுகின்றன, ஒரு நிறுவனம் கூகிள் போன்று அசைக்க முடியாத சக்தியாக மாறவேண்டும் எனில் அந்நிறுவனம் புதிதாக ஒன்றை உருவாக்க வேண்டும் (எ.கா கூகிளுக்கு முன் தேடு பொறி என்று இல்லை, கூகிள் முழுவதுமாக அதை பூஜ்ஜியத்தில் இருந்து ஒன்றாக உருவாக்கியது). எனவே நாம் ஆரம்பிக்கும் நிறுவனமும் அதே மாதிரி இருக்கவேண்டும். ஆனால் தற்பொதைக்கு என்னால் நிறுவனம் ஆரம்பிக்க முடியாது. எனவே எதாவது ஒரு புதிய கருவியை மக்கள் பயன்படுத்துமாறு உருவாக்கவேண்டும் என்பதே என் எண்ணம்.
              </p>

              <p>
                அதே சமயம் தமிழில் கட்டுரை எழுத ஆரம்பித்தேன் அப்பொழுது கையில் எழுதி கணினியில் அதை மாற்றுவதற்கு மிகவும் சிரமமாக இருந்தது. எனவே எவ்வாறு தமிழில் வேகமாக கணினியில் தட்டச்சு செய்வது என்று தேடும் பொழுது தான் தமிழ் 99 தட்டச்சு முறையும், அது அரசால் அங்கிகரிக்கப்பட்ட தட்டச்சு வடிவமைப்பு என்பதையும் அறிந்து கொண்டேன். அதனை நான் பதிவிறக்கம் செய்து <strong>இரண்டே நாளில் கற்றுக்கொண்டேன்</strong>.
              </p>

              <p>
                என்னைப்போல் எல்லோரும் கற்றுக்கொள்ள ஏதேனும் தளம் Typing.com போன்று தமிழுக்கு உள்ளதா என்று தேடும் பொழுது அவ்வாறு தளம் ஏதும் இல்லை என்று தெரிந்துகொண்டேன். அப்பொழுது தான் இந்த யோசனை எனக்கு வந்தது: தற்பொழுது உள்ள நவீன தொழில்நுட்ப ஆற்றலைக் கொண்டு நாம் நினைக்கும் கருவியை முறையாக வடிவமைத்தால் நம்மால் உருவாக்க முடியும் என்று. எனவே நான் React, .NET போன்றவற்றை பயன்படுத்தி ஒரு தமிழ் தட்டச்சு தளத்தை உருவாக்க திட்டமிட்டேன். மேலும் இந்த தளத்தை தமிழுக்காக மட்டுமில்லாமல் நம் இந்தியாவில் உள்ள மற்ற மொழிகளுக்கான பிரத்யேகமான தட்டச்சு வடிவமைப்பை கற்கும் தளமாக மாற்ற வேண்டும் என்ற எண்ணம் எனக்கு உதயமானது.
              </p>

              {/* Highlight callout box */}
              <div
                className="p-6 rounded-2xl border flex items-start gap-4 shadow-sm"
                style={{
                  backgroundColor: 'var(--status-success-light)',
                  borderColor: 'var(--status-success-border)',
                }}
              >
                <Heart className="w-7 h-7 shrink-0 mt-1" style={{ color: 'var(--status-success)' }} fill="currentColor" />
                <p className="font-semibold text-base md:text-lg leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  மேலும் என் முக்கிய நோக்கம்: நம்மில் எத்தனை பேர் கணினியில் நம்முடைய தாய்மொழியில் உரையாடுகிறோம் அல்லது தட்டச்சு செய்ய பழகியுள்ளோம்? மேலும் எனக்கு நம் அடுத்த தலைமுறை ஜப்பானியர்கள், கொரியர்கள் மற்றும் சீனர்களைப்போல் நம் தாய்மொழியிலும் இணையம் இருக்க வேண்டும் என்பதே.
                </p>
              </div>

              {/* Sign-off */}
              <div className="pt-6 border-t flex flex-col items-end text-right" style={{ borderColor: 'var(--border-default)' }}>
                <span className="text-xl font-bold font-tamil" style={{ color: 'var(--brand-primary)' }}>
                  ஜெய்ஹிந்த்,
                </span>
                <span className="text-2xl font-extrabold font-tamil mt-1" style={{ color: 'var(--text-primary)' }}>
                  மதுரை மகாதேவன்
                </span>
                <span className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  Creator & Founder · TypeBharat.online
                </span>
              </div>
            </div>

            {/* Optional English Synopsis Toggle */}
            <div className="mt-8 pt-6 border-t" style={{ borderColor: 'var(--border-default)' }}>
              <button
                type="button"
                onClick={() => setShowEnglishSynopsis(!showEnglishSynopsis)}
                className="flex items-center gap-2 text-sm font-semibold transition-colors"
                style={{ color: 'var(--brand-primary)' }}
              >
                <Languages size={16} />
                <span>
                  {showEnglishSynopsis ? 'Hide English Synopsis' : 'Read Founder’s Vision in English'}
                </span>
              </button>

              {showEnglishSynopsis && (
                <div
                  className="mt-4 p-6 rounded-2xl text-sm md:text-base leading-relaxed space-y-4 animate-in fade-in duration-200"
                  style={{
                    backgroundColor: 'var(--bg-surface-secondary)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                    English Synopsis: The Story of TypeBharat
                  </h3>
                  <p>
                    <strong>Direct Mother-Tongue Typing:</strong> TypeBharat was born from a simple realization: while writing articles in Tamil, writing by hand and manually transcribing was tedious, and "Tanglish" (English phonetics) was slow and error-prone. The Tamil 99 standard keyboard allows direct typing of vowels and consonants — just like standard QWERTY touch-typing in English.
                  </p>
                  <p>
                    <strong>Zero to One Inspiration:</strong> Inspired by Peter Thiel's <em>Zero to One</em>, the founder noticed that while English has platforms like Typing.com, there was no modern, guided, interactive web tutor for official Indian script layouts. By mastering Tamil 99 in just 2 days, the creator realized anyone could learn it quickly if given the right interactive tool.
                  </p>
                  <p>
                    <strong>The Grand Vision:</strong> Just as Japanese, Korean, and Chinese netizens naturally write and navigate the internet in their native scripts on standard keyboards, the next generation of India deserves a native digital internet in their mother languages. Starting with Tamil 99, TypeBharat is expanding across Indian languages.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 2: What is Tamil 99 & Why it was Designed ── */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {/* Card 1: What is Tamil 99 */}
        <div
          className="rounded-3xl p-6 sm:p-8 shadow-lg flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-default)',
          }}
        >
          <div>
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
              style={{
                backgroundColor: 'var(--accent-guidance-light)',
                color: 'var(--accent-guidance-dark)',
              }}
            >
              <Keyboard size={24} />
            </div>

            <h3 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
              What is Tamil 99 Keyboard?
            </h3>
            <h4 className="text-sm font-semibold font-tamil mb-4" style={{ color: 'var(--brand-primary)' }}>
              தமிழ் 99 விசைப்பலகை என்றால் என்ன?
            </h4>

            <p className="text-sm sm:text-base leading-relaxed mb-6" style={{ color: 'var(--text-secondary)' }}>
              Tamil 99 is a standardized keyboard layout approved by the <strong>Tamil Nadu Government in 1999</strong> at the TamilNet conference. It was scientifically and linguistically engineered specifically for the Tamil language, completely moving away from slow English-based "Tanglish" transliteration.
            </p>

            <div
              className="rounded-2xl p-4 sm:p-5 space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--status-success)' }} />
                <div className="text-sm" style={{ color: 'var(--text-primary)' }}>
                  <strong className="font-tamil">உயிர் எழுத்துக்கள் (Vowels):</strong>
                  <span className="block text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Arranged exclusively on the <strong>Left Hand</strong> of the keyboard (அ, ஆ, இ, ஈ, உ, ஊ, எ, ஏ, ஐ, ஒ, ஓ, ஔ).
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--status-success)' }} />
                <div className="text-sm" style={{ color: 'var(--text-primary)' }}>
                  <strong className="font-tamil">மெய் எழுத்துக்கள் (Consonants):</strong>
                  <span className="block text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Arranged exclusively on the <strong>Right Hand</strong> of the keyboard (க, ங, ச, ஞ, ட, ண, த, ந, ப, ம...).
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Official Standard · TamilNet 1999
            </span>
            <Link
              to="/tutorial"
              className="flex items-center gap-1.5 text-xs font-bold"
              style={{ color: 'var(--brand-primary)' }}
            >
              <span>{isTamil ? 'பயிற்சியைத் தொடங்கு' : 'Start Tutorial'}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Card 2: Benefits & Why Designed */}
        <div
          className="rounded-3xl p-6 sm:p-8 shadow-lg flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-default)',
          }}
        >
          <div>
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
              style={{
                backgroundColor: 'var(--brand-primary-light)',
                color: 'var(--brand-primary)',
              }}
            >
              <Zap size={24} />
            </div>

            <h3 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
              Why it was Designed & Benefits
            </h3>
            <h4 className="text-sm font-semibold font-tamil mb-4" style={{ color: 'var(--brand-primary)' }}>
              ஏன் வடிவமைக்கப்பட்டது மற்றும் இதன் பயன்கள்
            </h4>

            <p className="text-sm sm:text-base leading-relaxed mb-6" style={{ color: 'var(--text-secondary)' }}>
              The layout is designed for maximum ergonomic harmony and phonetic efficiency, allowing your fingers to alternate naturally between left and right hands instead of straining on one side.
            </p>

            <ul className="space-y-3">
              <li
                className="flex items-center gap-3.5 p-3 rounded-xl border"
                style={{
                  backgroundColor: 'var(--bg-surface-secondary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--brand-primary-light)',
                    color: 'var(--brand-primary)',
                  }}
                >
                  <Zap size={18} />
                </div>
                <div className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  <strong>Lightning Speed:</strong> Up to 2-3x faster than typing through English phonetics.
                </div>
              </li>

              <li
                className="flex items-center gap-3.5 p-3 rounded-xl border"
                style={{
                  backgroundColor: 'var(--bg-surface-secondary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--status-success-light)',
                    color: 'var(--status-success)',
                  }}
                >
                  <CheckCircle size={18} />
                </div>
                <div className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  <strong>Grammatical Accuracy:</strong> Auto-pulli and natural letter composition eliminate spelling errors.
                </div>
              </li>

              <li
                className="flex items-center gap-3.5 p-3 rounded-xl border"
                style={{
                  backgroundColor: 'var(--bg-surface-secondary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--accent-guidance-light)',
                    color: 'var(--accent-guidance-dark)',
                  }}
                >
                  <GraduationCap size={18} />
                </div>
                <div className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  <strong>Rapid Learning:</strong> Master the entire layout comfortably within 2–3 days of practice.
                </div>
              </li>
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              No Transliteration Needed
            </span>
            <Link
              to="/speed-test"
              className="flex items-center gap-1.5 text-xs font-bold"
              style={{ color: 'var(--brand-primary)' }}
            >
              <span>{isTamil ? 'வேகப் பரிசோதனை' : 'Try Speed Test'}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Section 3: OS Configuration Guide ── */}
      <section
        className="rounded-3xl p-6 sm:p-10 md:p-12 shadow-2xl relative overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
        }}
      >
        {/* Ambient subtle glow */}
        <div
          className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-10"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        />

        <div className="relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <div
              className="badge badge-brand inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 mb-3"
            >
              <Monitor size={14} />
              <span>{isTamil ? 'கணினி நிறுவும் முறை' : 'Native OS Setup Guide'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              OS Configuration Guide
            </h2>
            <p className="text-sm sm:text-base font-tamil mt-1" style={{ color: 'var(--text-muted)' }}>
              உங்கள் விண்டோஸ், மேக் அல்லது லினக்ஸ் கணினியில் தமிழ் 99 அமைக்கும் முறை
            </p>
          </div>

          {/* Advisory banner: TypeBharat web tutor doesn't require OS install */}
          <div
            className="mb-8 p-4 rounded-2xl flex items-start sm:items-center gap-3 text-xs sm:text-sm"
            style={{
              backgroundColor: 'var(--status-warning-light)',
              border: '1px solid var(--status-warning-border)',
              color: 'var(--text-primary)',
            }}
          >
            <Info className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" style={{ color: 'var(--status-warning)' }} />
            <div>
              <strong>
                {isTamil ? 'நினைவூட்டல்: ' : 'Quick Note: '}
              </strong>
              <span style={{ color: 'var(--text-secondary)' }}>
                {isTamil
                  ? 'டைப்பாரத் இணையதளத்தில் பயிற்சி பெற நீங்கள் எந்த மென்பொருளையும் நிறுவ வேண்டியதில்லை! இணையதளத்திலேயே நேரடியாக தட்டச்சு செய்யலாம். எம்.எஸ் வேர்ட், கூகிள் டாக்ஸ், மின்னஞ்சல் போன்ற பிற செயலிகளிலும் தமிழ் 99-ல் தட்டச்சு செய்யவே இந்த கணினி அமைப்புகள் வழிகாட்டி.'
                  : 'You do not need to install anything to learn or practice on TypeBharat — our web tutor maps your keyboard directly in the browser! Use this OS guide only when you want to type Tamil 99 system-wide in Microsoft Word, Google Docs, Email, or WhatsApp.'}
              </span>
            </div>
          </div>

          {/* OS Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {(Object.keys(osGuides) as Array<'windows' | 'mac' | 'linux'>).map((key) => {
              const guide = osGuides[key];
              const IconComp = guide.icon;
              const isActive = activeOS === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveOS(key)}
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl font-semibold text-sm transition-all duration-200 ${
                    isActive
                      ? 'shadow-md scale-105'
                      : 'hover:opacity-80'
                  }`}
                  style={{
                    backgroundColor: isActive ? 'var(--brand-primary)' : 'var(--bg-surface-secondary)',
                    color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
                    border: isActive ? '1px solid var(--brand-primary)' : '1px solid var(--border-default)',
                  }}
                >
                  <IconComp size={18} />
                  <span>{guide.title}</span>
                </button>
              );
            })}
          </div>

          {/* Active OS Steps Card */}
          <div
            className="max-w-3xl mx-auto rounded-2xl p-6 sm:p-8 border shadow-inner"
            style={{
              backgroundColor: 'var(--bg-surface-secondary)',
              borderColor: 'var(--border-default)',
            }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b mb-6" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--brand-primary-light)',
                    color: 'var(--brand-primary)',
                  }}
                >
                  <ActiveIcon size={22} />
                </div>
                <div>
                  <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    Setting up on {currentOSGuide.title}
                  </h3>
                  <p className="text-xs font-tamil" style={{ color: 'var(--text-muted)' }}>
                    {currentOSGuide.nativeTitle}
                  </p>
                </div>
              </div>

              {currentOSGuide.shortcut && (
                <div
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold self-start sm:self-center"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-default)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {currentOSGuide.shortcut}
                </div>
              )}
            </div>

            {/* Steps list */}
            <ol className="space-y-4">
              {currentOSGuide.steps.map((step, index) => (
                <li
                  key={index}
                  className="flex items-start gap-4 p-3.5 rounded-xl border transition-colors"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <span
                    className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shadow-sm"
                    style={{
                      backgroundColor: 'var(--brand-primary-light)',
                      color: 'var(--brand-primary)',
                      border: '1px solid var(--brand-primary-muted)',
                    }}
                  >
                    {index + 1}
                  </span>
                  <div className="flex-1 text-sm leading-relaxed">
                    <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {step.en}
                    </p>
                    <p className="font-tamil text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      {step.ta}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyStep(step.en, index)}
                    className="p-1.5 rounded-lg text-xs opacity-60 hover:opacity-100 transition-opacity"
                    style={{ color: 'var(--text-muted)' }}
                    title="Copy step"
                  >
                    {copiedStep === index ? (
                      <Check size={16} style={{ color: 'var(--status-success)' }} />
                    ) : (
                      <Copy size={16} />
                    )}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── Section 4: Call to Action Banner ── */}
      <section
        className="rounded-3xl p-8 sm:p-12 text-center space-y-6 relative overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
        }}
      >
        <div className="max-w-2xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            {isTamil ? 'தமிழ் 99 தட்டச்சு கற்க தயாரா?' : 'Ready to Master Tamil 99 Typing?'}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {isTamil
              ? 'உங்கள் சாதாரண ஆங்கில விசைப்பலகையிலேயே எந்த மென்பொருளும் இன்றி இன்றே கற்கத் தொடங்குங்கள்.'
              : 'Start learning directly on your everyday physical keyboard right now in your browser. No downloads or configuration required.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            to="/tutorial"
            className="btn-primary w-full sm:w-auto px-8 py-3.5 text-base font-semibold"
          >
            <BookOpen size={18} />
            <span className={isTamil ? 'font-tamil' : ''}>{t('home.startLearning')}</span>
            <ArrowRight size={16} />
          </Link>
          <Link
            to="/speed-test"
            className="btn-secondary w-full sm:w-auto px-8 py-3.5 text-base font-semibold"
          >
            <Zap size={18} style={{ color: 'var(--brand-primary)' }} />
            <span className={isTamil ? 'font-tamil' : ''}>{t('home.speedTest')}</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
