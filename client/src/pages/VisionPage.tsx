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
  Check,
  Copy,
  Code2,
  Globe,
} from 'lucide-react';
import { useTranslation, useDocumentMetadata } from '@shared/i18n';
import Tamil99StructureDiagram from '@features/keyboard/components/Tamil99StructureDiagram';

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

      {/* ── Section 1: Founder's Story & Intro ── */}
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
                className={`text-3xl md:text-4xl font-extrabold tracking-tight ${
                  isTamil ? 'font-tamil' : ''
                }`}
                style={{ color: 'var(--text-primary)' }}
              >
                {isTamil ? 'நிறுவனர் உரை' : "Founder's Vision"}
              </h2>
              <span className="text-sm font-semibold tracking-wider uppercase mt-1" style={{ color: 'var(--text-muted)' }}>
                {isTamil ? 'TypeBharat 1.0 · மதுரை மகாதேவன்' : 'TypeBharat 1.0 · Madurai Mahadevan'}
              </span>
            </div>

            {/* Founder's Letter Content: Switches seamlessly based on UI Language */}
            {isTamil ? (
              /* ── TAMIL CONTENT ── */
              <div
                className="font-tamil text-base md:text-lg leading-relaxed space-y-6 text-justify"
                style={{ color: 'var(--text-primary)' }}
              >
                {/* Intro Callout Card */}
                <div
                  className="p-5 sm:p-6 rounded-2xl font-medium border space-y-2 shadow-sm"
                  style={{
                    backgroundColor: 'var(--bg-surface-secondary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <p className="text-xl font-bold" style={{ color: 'var(--brand-primary)' }}>
                    வணக்கம்!
                  </p>
                  <p className="leading-relaxed">
                    <strong>டைப்பாரத் (TypeBharat.online)</strong> இணையதளத்தின் நோக்கம், நாம் தமிழை நம் கணினியில் <em>Tanglish</em> முறையில் அல்லாமல், நேரடியாகத் தமிழிலேயே தட்டச்சு செய்ய <strong>தமிழ் 99 தட்டச்சு (Tamil 99 Keyboard Layout)</strong> முறையைப் பயன்படுத்த கற்றுக்கொடுக்க உதவுவதாகும்.
                  </p>
                </div>

                <p>
                  ஆங்கிலத்திற்கு <strong>QWERTY</strong> விசைப்பலகை இருப்பதைப் போல, தமிழுக்கெனத் தனித்துவமான <strong>தமிழ் 99</strong> விசைப்பலகை அமைப்பு உள்ளது.
                </p>

                <p>
                  ஆனால், இந்த முயற்சியை வெறும் தமிழுக்கான தமிழ் 99 தட்டச்சுப் பயிற்சித் தளமாக மட்டும் நிறுத்திவிடாமல், பிற இந்திய மொழிகளுக்கான கணினி தரநிலைத் தட்டச்சு முறைகளையும் (<strong>Standardized Keyboard Layouts for Computer Typing</strong>) கற்றுக்கொள்ள உதவும் ஒரு பொதுவான தளமாக உருவாக்க வேண்டும் என்ற எண்ணம் கடந்த ஆண்டு தோன்றியது. அதனால்தான் இந்தத் தளத்திற்கு <strong>டைப்பாரத் (TypeBharat)</strong> என்று பெயரிட்டேன்.
                </p>

                <p>
                  நான் தமிழில் கட்டுரைகள் எழுதத் தொடங்கியபோது, கணினியில் வேகமாகத் தமிழில் தட்டச்சு செய்வதற்கான வழிகளை ஆராய்ந்தேன். அப்போதுதான் தமிழ் 99 என்ற தட்டச்சு வடிவமைப்பைப் பற்றியும், பல்வேறு அறிஞர்கள் மற்றும் வல்லுநர்கள் இணைந்து அதன் வடிவமைப்பை உருவாக்கியதன் பின்னணியையும் அறிந்துகொண்டேன். மேலும், தமிழக அரசு <strong>1999ஆம் ஆண்டு</strong> தமிழ் 99 விசைப்பலகையைத் தமிழுக்கான அதிகாரப்பூர்வ கணினி விசைப்பலகை அமைப்பாக அறிவித்தது என்பதையும் தெரிந்துகொண்டேன்.
                </p>

                <p>
                  மேலும் எனது கணினியில் தமிழ் 99 விசைப்பலகையை நிறுவி, அதன் விசை அமைப்பைப் பயன்படுத்தித் தட்டச்சு செய்யக் கற்றுக்கொண்டேன். இதனைக் கற்றுக்கொள்ள <strong>தினமும் ஒரு மணி நேரம் என மூன்று நாட்கள்</strong> பயிற்சி செய்தேன். அந்த மூன்று நாட்களில் அதன் அடிப்படைகளைக் கற்றுக்கொண்டேன். பின்னர், நான் அடிக்கடி எழுதும் தமிழ் கட்டுரைகளைக் கணினியில் தமிழ் 99 தட்டச்சு முறையைப் பயன்படுத்தி எழுதத் தொடங்கினேன்.
                </p>

                {/* ── படம்: தமிழ் 99 விசைப்பலகை அமைப்பு (Tamil 99 Keyboard Layout Structure) ── */}
                <Tamil99StructureDiagram isTamil={true} />

                <p>
                  தமிழ் 99 தட்டச்சு முறையின் மூலம் குறைவான விசை அழுத்தங்களிலேயே (<strong>Key Strokes</strong>) எளிதாகவும் வேகமாகவும் என்னால் தட்டச்சு செய்ய முடிந்தது. எனவே, தமிழ் 99 தட்டச்சு முறையை நிறுவுவதற்கும், அதைப் பயன்படுத்தித் தட்டச்சு செய்யப் பயிற்சி அளிப்பதற்கும் உதவும் ஓர் இணையதளத்தை உருவாக்க வேண்டும் என்ற யோசனை தோன்றியது.
                </p>

                <p>
                  பல நாட்களாக இது என்னிடம் ஒரு யோசனையாக மட்டுமே இருந்தது. அலுவலகப் பணிகள், பிற பொறுப்புகள் மற்றும் பல்வேறு காரணங்களால் தொடர்ந்து தள்ளிப்போடுதல் (<strong>Procrastination</strong>) ஆகியவற்றுக்கு இடையில் இதை எவ்வாறு உருவாக்குவது என்று யோசித்துக்கொண்டிருந்தேன்.
                </p>

                <p>
                  சில அற்புதமான நண்பர்களின் உதவியுடன், இறுதியில் தற்போதுள்ள செய்யறிவு நிரல் எழுதும் கருவிகள் மற்றும் புதிய <strong>Spec-Driven Development</strong>, <strong>Vibe Coding</strong> முறைகளின் உதவியுடன் இந்தத் தளத்தை உருவாக்கத் தொடங்கினேன். அதன் முதல் வெளியீடுதான் <strong>TypeBharat 1.0</strong>.
                </p>

                <p>
                  இந்தத் தளத்தின் நிரல்களை GitHub-ல் <strong>MIT License</strong>-ன் கீழ் திறந்த மூலமாக (<strong>Open Source</strong>) வெளியிட்டுள்ளேன். மற்ற இந்திய மொழிகளுக்கான கணினி தரநிலைத் தட்டச்சு வசதிகளையும் அடுத்தடுத்த வெளியீடுகளில் சமூக மென்பொருள் உருவாக்குநர்களின் உதவியுடன் கொண்டுவரத் திட்டமிட்டுள்ளேன்.
                </p>

                <p>
                  <em>Linux, Notepad++, PowerToys</em> போன்ற பலருக்கும் பயனுள்ள திறந்த மூல மென்பொருள் கருவிகளை நான் பயன்படுத்தியிருக்கிறேன். அதுபோல நானும் ஏதாவது ஒரு பயனுள்ள மென்பொருள் கருவியை உருவாக்கி, அதைத் தொடர்ந்து மேம்படுத்தி நிர்வகிக்கும் ஒரு பொறியாளராக இருக்க வேண்டும் என்ற சில காலமாக எனக்குள் இருந்த ஆசையின் வெளிப்பாடுதான் இந்த இணையதளம்.
                </p>

                {/* ── Subheading 1: My Dream ── */}
                <div className="pt-6 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--brand-primary-light)',
                        color: 'var(--brand-primary)',
                      }}
                    >
                      <Globe size={22} />
                    </div>
                    <h3
                      className="text-2xl md:text-3xl font-extrabold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      என் கனவு — தாய்மொழியில் ஒரு புதிய டிஜிட்டல் உலகம்
                    </h3>
                  </div>

                  <div className="space-y-4">
                    <p>
                      என் முக்கிய நோக்கம், தங்களுடைய தாய்மொழியில் வேகமாகக் கணினியில் தட்டச்சு செய்ய விரும்பும் அனைவருக்கும், குறிப்பாக மாணவர்கள், ஆசிரியர்கள் எனப் பலருக்கும் உதவுவதே.
                    </p>

                    <p>
                      பள்ளிப் படிப்பை முடித்த பிறகு, பலரும் தங்களுடைய தாய்மொழியில் எழுதுவதையும் படிப்பதையும் முற்றிலுமாக நிறுத்திவிடுகிறார்கள். மேலும், இன்றைய டிஜிட்டல் உலகில் நாம் பெரும்பாலான இடங்களில் ஆங்கிலத்தையே பயன்படுத்துகிறோம். இதனால் மெல்ல மெல்ல நம்முடைய தாய்மொழியில் எழுதுவதும் படிப்பதும் குறைந்து, நம் மொழியுடனான தொடர்பும் குறையக்கூடும் என்று நான் நினைக்கிறேன்.
                    </p>

                    <p>
                      நாம் அனைவரும் நம்முடைய தாய்மொழியில் தட்டச்சு செய்யக் கற்றுக்கொள்ள வேண்டும். இணையத்தில் நம்முடைய தாய்மொழியில் புதிதாக எழுதத் தொடங்க வேண்டும். சமூக வலைதளங்களில் தங்களுடைய தாய்மொழியில் வேகமாகத் தட்டச்சு செய்ய விரும்புபவர்களுக்குத் தேவையான கருவிகள் இருக்க வேண்டும்.
                    </p>

                    <p>
                      நம்முடைய தாய்மொழியில் அறிவைப் பெறுவதும், அறிவைப் பகிர்வதும், புதிய படைப்புகளை உருவாக்குவதும் அதிகரிக்க வேண்டும் என்பதே என் விருப்பம். நம்முடைய மொழியில் புதிய சிந்தனைகளும், புதிய எழுத்தாளர்களும், புதிய படைப்பாளர்களும் உருவாக வேண்டும்.
                    </p>
                  </div>
                </div>

                {/* ── Subheading 2: AI & Open Source ── */}
                <div className="pt-6 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--accent-guidance-light)',
                        color: 'var(--accent-guidance-dark)',
                      }}
                    >
                      <Code2 size={22} />
                    </div>
                    <h3
                      className="text-2xl md:text-3xl font-extrabold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      செய்யறிவும் திறந்த மூலத் தொழில்நுட்பமும்
                    </h3>
                  </div>

                  <div className="space-y-4">
                    <p>
                      செய்யறிவும் திறந்த மூலத் தொழில்நுட்பமும் இணைவது உண்மையிலேயே ஆச்சரியமானது. பலருக்கும் தங்களுக்குத் தோன்றும் யோசனைகளைப் பயன்படுத்தி புதிய மென்பொருள் கருவிகளை உருவாக்க வேண்டும் என்ற விருப்பம் இருக்கும். ஆனால், அவற்றை எப்படிக் கட்டமைப்பது, மக்களிடம் எப்படிக் கொண்டு சேர்ப்பது என்பதே பலருக்கு சவாலாக இருக்கிறது.
                    </p>

                    <p>
                      செய்யறிவுக் கருவிகளையும் திறந்த மூலத் தொழில்நுட்பத்தையும் பயன்படுத்தி, நாமே மென்பொருள் கருவிகளை வடிவமைத்து உருவாக்கலாம். <strong>TypeBharat</strong>-ஐ ஓர் எடுத்துக்காட்டாகக் கொண்டு, இதுபோன்ற பல பயனுள்ள கருவிகளை உருவாக்க வேண்டும் என்பதே என் விருப்பம்.
                    </p>
                  </div>
                </div>

                {/* Highlight Callout Quote */}
                <div
                  className="p-6 rounded-2xl border flex items-start gap-4 shadow-sm"
                  style={{
                    backgroundColor: 'var(--status-success-light)',
                    borderColor: 'var(--status-success-border)',
                  }}
                >
                  <Heart className="w-7 h-7 shrink-0 mt-1" style={{ color: 'var(--status-success)' }} fill="currentColor" />
                  <p className="font-semibold text-lg md:text-xl leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    TypeBharat.online அந்த நோக்கத்தை நோக்கி நான் எடுத்து வைக்கும் ஒரு சிறிய முயற்சி.
                  </p>
                </div>

                {/* Sign-off */}
                <div className="pt-6 border-t flex flex-col items-end text-right space-y-1" style={{ borderColor: 'var(--border-default)' }}>
                  <span className="text-xl font-bold font-tamil" style={{ color: 'var(--brand-primary)' }}>
                    ஜெய்ஹிந்த்!
                  </span>
                  <span className="text-2xl font-extrabold font-tamil" style={{ color: 'var(--text-primary)' }}>
                    மதுரை மகாதேவன்
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 italic">
                    இந்தப் பெயரைப் பரிந்துரைத்த நண்பருக்கு என் நன்றிகள்! (Thanks to the friend who suggested adding Madurai to my name.)
                  </span>
                  <span className="text-xs font-semibold tracking-wider uppercase pt-1" style={{ color: 'var(--text-muted)' }}>
                    TypeBharat.online · Open Source Initiative
                  </span>
                </div>
              </div>
            ) : (
              /* ── ENGLISH CONTENT ── */
              <div
                className="text-base md:text-lg leading-relaxed space-y-6 text-justify"
                style={{ color: 'var(--text-primary)' }}
              >
                {/* Intro Callout Card */}
                <div
                  className="p-5 sm:p-6 rounded-2xl font-medium border space-y-2 shadow-sm"
                  style={{
                    backgroundColor: 'var(--bg-surface-secondary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <p className="text-xl font-bold" style={{ color: 'var(--brand-primary)' }}>
                    Vanakkam!
                  </p>
                  <p className="leading-relaxed">
                    The purpose of <strong>TypeBharat (TypeBharat.online)</strong> is to help people learn to type directly in Tamil on their computers using the <strong>Tamil 99 Keyboard Layout</strong>, instead of relying on Tanglish (English transliteration).
                  </p>
                </div>

                <p>
                  Just as English has the <strong>QWERTY</strong> keyboard, Tamil has its own dedicated keyboard layout called <strong>Tamil 99</strong>.
                </p>

                <p>
                  However, I didn't want to limit this initiative to just a Tamil 99 typing practice website. Last year, I came up with the idea of expanding it into a common platform that would also help people learn standardized keyboard layouts for other Indian languages (<strong>Standardized Keyboard Layouts for Computer Typing</strong>). That is why I named this platform <strong>TypeBharat</strong>.
                </p>

                <p>
                  When I started writing articles in Tamil, I explored different ways to type Tamil quickly on a computer. That was when I came to know about the Tamil 99 keyboard layout and its history. I learned how several scholars and experts came together to design this keyboard layout. I also learned that the Tamil Nadu Government officially announced Tamil 99 as the standard keyboard layout for typing Tamil on computers in <strong>1999</strong>.
                </p>

                <p>
                  I then installed the Tamil 99 keyboard layout on my computer and started learning to type using it. I practised for <strong>one hour every day for three days</strong>. Within those three days, I learned the fundamentals of the layout. After that, I started writing the Tamil articles I regularly published using the Tamil 99 typing method.
                </p>

                {/* ── Image: Tamil 99 Keyboard Layout Structure ── */}
                <Tamil99StructureDiagram isTamil={false} />

                <p>
                  Using the Tamil 99 typing method, I was able to type easily and quickly with fewer keystrokes (<strong>Key Strokes</strong>). This gave me the idea of building a website that would help people install the Tamil 99 keyboard layout and learn to use it through structured typing practice.
                </p>

                <p>
                  For a long time, this remained just an idea in my mind. Between office work, other responsibilities, and my tendency to keep postponing things (<strong>procrastination</strong>), I kept thinking about how to turn this idea into reality.
                </p>

                <p>
                  With the help of a few wonderful friends, I finally started building this platform using today's AI-powered coding tools and newer approaches such as <strong>Spec-Driven Development</strong> and <strong>Vibe Coding</strong>. The first release of this effort is <strong>TypeBharat 1.0</strong>.
                </p>

                <p>
                  I have released the source code of this platform on GitHub under the <strong>MIT License</strong> as an Open Source project. In future releases, I plan to introduce standardized typing support for other Indian languages as well, with the help of the open-source developer community.
                </p>

                <p>
                  I have used several useful open-source software tools such as <em>Linux, Notepad++, and PowerToys</em>. For quite some time, I have had a desire to become an engineer who builds useful software tools, continuously improves them, and maintains them over time. This website is an expression of that long-standing aspiration.
                </p>

                {/* ── Subheading 1: My Dream ── */}
                <div className="pt-6 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--brand-primary-light)',
                        color: 'var(--brand-primary)',
                      }}
                    >
                      <Globe size={22} />
                    </div>
                    <h3
                      className="text-2xl md:text-3xl font-extrabold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      My Dream — A New Digital World in Our Mother Tongues
                    </h3>
                  </div>

                  <div className="space-y-4">
                    <p>
                      My primary goal is to help everyone who wants to type quickly on a computer in their mother tongue, especially students, teachers, and many others.
                    </p>

                    <p>
                      After completing their school education, many people gradually stop reading and writing in their mother tongue. At the same time, we use English in most aspects of today's digital world. I feel that this may gradually reduce the amount of reading and writing we do in our own languages and weaken our connection with them.
                    </p>

                    <p>
                      We should all learn to type in our mother tongues. We should start creating and publishing content in our own languages on the internet. People who want to communicate quickly in their mother tongue on social media should have the right tools to do so.
                    </p>

                    <p>
                      My wish is to see more people gaining knowledge, sharing knowledge, and creating new things in their mother tongues. I hope to see new ideas, new writers, and new creators emerge through our own languages.
                    </p>
                  </div>
                </div>

                {/* ── Subheading 2: AI & Open Source ── */}
                <div className="pt-6 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--accent-guidance-light)',
                        color: 'var(--accent-guidance-dark)',
                      }}
                    >
                      <Code2 size={22} />
                    </div>
                    <h3
                      className="text-2xl md:text-3xl font-extrabold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      The Power of AI and Open-Source Technology
                    </h3>
                  </div>

                  <div className="space-y-4">
                    <p>
                      The combination of AI and open-source technology is truly remarkable. Many people have ideas for creating new software tools, but figuring out how to build them and bring them to others can be challenging.
                    </p>

                    <p>
                      With AI tools and open-source technology, we can design and build software tools ourselves. Inspired by <strong>TypeBharat</strong>, I hope to create many more useful tools like it.
                    </p>
                  </div>
                </div>

                {/* Highlight Callout Quote */}
                <div
                  className="p-6 rounded-2xl border flex items-start gap-4 shadow-sm"
                  style={{
                    backgroundColor: 'var(--status-success-light)',
                    borderColor: 'var(--status-success-border)',
                  }}
                >
                  <Heart className="w-7 h-7 shrink-0 mt-1" style={{ color: 'var(--status-success)' }} fill="currentColor" />
                  <p className="font-semibold text-lg md:text-xl leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    TypeBharat.online is a small step I am taking towards that vision.
                  </p>
                </div>

                {/* Sign-off */}
                <div className="pt-6 border-t flex flex-col items-end text-right space-y-1" style={{ borderColor: 'var(--border-default)' }}>
                  <span className="text-xl font-bold" style={{ color: 'var(--brand-primary)' }}>
                    Jai Hind!
                  </span>
                  <span className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    Madurai Mahadevan
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 italic">
                    My thanks to the friend who suggested adding "Madurai" to my name!
                  </span>
                  <span className="text-xs font-semibold tracking-wider uppercase pt-1" style={{ color: 'var(--text-muted)' }}>
                    TypeBharat.online · Open Source Initiative
                  </span>
                </div>
              </div>
            )}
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

            <h3 className={`text-2xl font-bold mb-1 ${isTamil ? 'font-tamil' : ''}`} style={{ color: 'var(--text-primary)' }}>
              {isTamil ? 'தமிழ் 99 விசைப்பலகை என்றால் என்ன?' : 'What is Tamil 99 Keyboard?'}
            </h3>
            <h4 className="text-sm font-semibold font-tamil mb-4" style={{ color: 'var(--brand-primary)' }}>
              {isTamil ? 'அறிவியல் பூர்வமாக வடிவமைக்கப்பட்ட தரநிலை' : 'Scientifically Standardized Layout'}
            </h4>

            <p className={`text-sm sm:text-base leading-relaxed mb-6 ${isTamil ? 'font-tamil' : ''}`} style={{ color: 'var(--text-secondary)' }}>
              {isTamil
                ? 'தமிழ் 99 என்பது 1999ஆம் ஆண்டு நடைபெற்ற தமிழ்நெட் மாநாட்டில் தமிழக அரசால் அதிகாரப்பூர்வமாக அறிவிக்கப்பட்ட கணினி விசைப்பலகை அமைப்பாகும். இது தமிழ் மொழியின் தனித்துவ இலக்கண விதிகளுக்கு ஏற்ப, ஒலிபெயர்ப்புத் தேவையின்றிக் கணினியில் நேரடியாகத் தட்டச்சு செய்ய வடிவமைக்கப்பட்டது.'
                : 'Tamil 99 is a standardized keyboard layout approved by the Tamil Nadu Government in 1999 at the TamilNet conference. It was scientifically and linguistically engineered specifically for the Tamil language, completely moving away from slow English-based "Tanglish" transliteration.'}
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
                  <strong className={isTamil ? 'font-tamil' : ''}>
                    {isTamil ? 'உயிர் எழுத்துக்கள் (Vowels):' : 'Vowels (உயிர் எழுத்துக்கள்):'}
                  </strong>
                  <span className={`block text-xs mt-0.5 ${isTamil ? 'font-tamil' : ''}`} style={{ color: 'var(--text-muted)' }}>
                    {isTamil
                      ? 'விசைப்பலகையின் இடது கைப் பகுதியில் மட்டுமே அமைக்கப்பட்டுள்ளன (அ, ஆ, இ, ஈ, உ, ஊ, எ, ஏ, ஐ, ஒ, ஓ, ஔ).'
                      : 'Arranged exclusively on the Left Hand of the keyboard (அ, ஆ, இ, ஈ, உ, ஊ, எ, ஏ, ஐ, ஒ, ஓ, ஔ).'}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--status-success)' }} />
                <div className="text-sm" style={{ color: 'var(--text-primary)' }}>
                  <strong className={isTamil ? 'font-tamil' : ''}>
                    {isTamil ? 'மெய் எழுத்துக்கள் (Consonants):' : 'Consonants (மெய் எழுத்துக்கள்):'}
                  </strong>
                  <span className={`block text-xs mt-0.5 ${isTamil ? 'font-tamil' : ''}`} style={{ color: 'var(--text-muted)' }}>
                    {isTamil
                      ? 'விசைப்பலகையின் வலது கைப் பகுதியில் மட்டுமே அமைக்கப்பட்டுள்ளன (க, ங, ச, ஞ, ட, ண, த, ந, ப, ம...).'
                      : 'Arranged exclusively on the Right Hand of the keyboard (க, ங, ச, ஞ, ட, ண, த, ந, ப, ம...).'}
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

            <h3 className={`text-2xl font-bold mb-1 ${isTamil ? 'font-tamil' : ''}`} style={{ color: 'var(--text-primary)' }}>
              {isTamil ? 'ஏன் வடிவமைக்கப்பட்டது & இதன் பயன்கள்' : 'Why it was Designed & Benefits'}
            </h3>
            <h4 className="text-sm font-semibold font-tamil mb-4" style={{ color: 'var(--brand-primary)' }}>
              {isTamil ? 'வேகமான மற்றும் ஆரோக்கியமான தட்டச்சு முறை' : 'Ergonomic Harmony & Phonetic Efficiency'}
            </h4>

            <p className={`text-sm sm:text-base leading-relaxed mb-6 ${isTamil ? 'font-tamil' : ''}`} style={{ color: 'var(--text-secondary)' }}>
              {isTamil
                ? 'இரு கைகளையும் சமநிலையில் இயக்கும் பணிச்சூழலியல் (Ergonomics) முறைப்படி, இடது கையில் உயிரெழுத்துகளும் வலது கையில் மெய்யெழுத்துகளும் மாறி மாறி இயங்கும் வகையில் இது அறிவியல் பூர்வமாக வடிவமைக்கப்பட்டுள்ளது.'
                : 'The layout is designed for maximum ergonomic harmony and phonetic efficiency, allowing your fingers to alternate naturally between left and right hands instead of straining on one side.'}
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
                  <strong>{isTamil ? 'மின்னல் வேகம்:' : 'Lightning Speed:'}</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {isTamil
                      ? 'ஆங்கில ஒலிபெயர்ப்பு முறையில் தட்டச்சு செய்வதை விட 2 முதல் 3 மடங்கு அதிக வேகம்.'
                      : 'Up to 2-3x faster than typing through English phonetics.'}
                  </span>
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
                  <strong>{isTamil ? 'இலக்கணத் துல்லியம்:' : 'Grammatical Accuracy:'}</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {isTamil
                      ? 'தானியங்கிப் புள்ளி மற்றும் இயல்பான எழுத்து உருவாக்கம் பிழைகளைத் தவிர்க்கிறது.'
                      : 'Auto-pulli and natural letter composition eliminate spelling errors.'}
                  </span>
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
                  <strong>{isTamil ? 'விரைவான கற்றல்:' : 'Rapid Learning:'}</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {isTamil
                      ? 'தினமும் ஒரு மணி நேரம் என 2 முதல் 3 நாட்கள் பயிற்சியிலேயே அடிப்படை அமைப்பைக் கற்றுக்கொள்ளலாம்.'
                      : 'Master the entire layout comfortably within 2–3 days of practice.'}
                  </span>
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
            <h2 className={`text-2xl sm:text-3xl md:text-4xl font-extrabold ${isTamil ? 'font-tamil' : ''}`} style={{ color: 'var(--text-primary)' }}>
              {isTamil ? 'கணினி விசைப்பலகை நிறுவும் முறை' : 'OS Configuration Guide'}
            </h2>
            <p className={`text-sm sm:text-base mt-1 ${isTamil ? 'font-tamil' : ''}`} style={{ color: 'var(--text-muted)' }}>
              {isTamil
                ? 'உங்கள் விண்டோஸ், மேக் அல்லது லினக்ஸ் கணினியில் தமிழ் 99 விசைப்பலகை அமைக்கும் முறை'
                : 'How to enable native Tamil 99 typing on Windows, macOS, and Linux'}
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
                  <span>{isTamil ? guide.nativeTitle : guide.title}</span>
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
                  <h3 className={`text-xl font-bold ${isTamil ? 'font-tamil' : ''}`} style={{ color: 'var(--text-primary)' }}>
                    {isTamil ? `${currentOSGuide.nativeTitle} அமைக்கும் முறை` : `Setting up on ${currentOSGuide.title}`}
                  </h3>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {isTamil ? currentOSGuide.title : currentOSGuide.nativeTitle}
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
              {currentOSGuide.steps.map((step, index) => {
                const primaryText = isTamil ? step.ta : step.en;
                const secondaryText = isTamil ? step.en : step.ta;

                return (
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
                      <p className={`font-semibold ${isTamil ? 'font-tamil' : ''}`} style={{ color: 'var(--text-primary)' }}>
                        {primaryText}
                      </p>
                      <p className={`text-xs mt-1 ${isTamil ? '' : 'font-tamil'}`} style={{ color: 'var(--text-muted)' }}>
                        {secondaryText}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyStep(primaryText, index)}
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
                );
              })}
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
          <h2 className={`text-2xl sm:text-3xl font-extrabold ${isTamil ? 'font-tamil' : ''}`} style={{ color: 'var(--text-primary)' }}>
            {isTamil ? 'தமிழ் 99 தட்டச்சு கற்க தயாரா?' : 'Ready to Master Tamil 99 Typing?'}
          </h2>
          <p className={`text-sm sm:text-base leading-relaxed ${isTamil ? 'font-tamil' : ''}`} style={{ color: 'var(--text-secondary)' }}>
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
