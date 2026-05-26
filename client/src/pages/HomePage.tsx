import { Link } from 'react-router-dom';
import { BookOpen, Keyboard, BarChart3, Globe, Zap, CheckCircle } from 'lucide-react';
import { registry } from '@languages/registry';

const LANG_META: Record<string, { gradient: string; sample: string; facts: string[] }> = {
  ta: {
    gradient: 'from-orange-500 to-red-600',
    sample: 'வணக்கம்',
    facts: ['2,000+ years old', 'Classical language', 'Tamil 99 layout'],
  },
  hi: {
    gradient: 'from-green-500 to-emerald-600',
    sample: 'नमस्ते',
    facts: ['Most spoken in India', 'Devanagari script', 'InScript layout'],
  },
  kn: {
    gradient: 'from-yellow-500 to-amber-600',
    sample: 'ನಮಸ್ಕಾರ',
    facts: ['Classical language', 'Kannada script', 'KGP layout'],
  },
};

export default function HomePage() {
  const languages = registry.getAll();

  return (
    <div className="max-w-6xl mx-auto space-y-16 py-8">
      {/* Hero */}
      <div className="text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold">
          <Globe size={16} />
          Indian Language Typing Platform
        </div>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight">
          Type in your{' '}
          <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
            Mother Tongue
          </span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Tamil, Hindi, Kannada — natively in your browser.
          No transliteration, no OS changes. Just type.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link
            to="/tutorial"
            id="hero-start-tutorial"
            className="px-8 py-3.5 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-all shadow-lg hover:shadow-xl hover:scale-105"
          >
            <BookOpen size={18} className="inline mr-2" />
            Start Tutorial
          </Link>
          <Link
            to="/speed-test"
            id="hero-try-speedtest"
            className="px-8 py-3.5 bg-white text-gray-800 border-2 border-gray-200 rounded-xl font-semibold hover:border-orange-400 hover:shadow-md transition-all"
          >
            <Zap size={18} className="inline mr-2 text-orange-500" />
            Try Speed Test
          </Link>
        </div>
        {/* Quick feature pills */}
        <div className="flex flex-wrap justify-center gap-3 text-sm text-gray-500">
          {[
            '⌨️ Real keyboard layouts',
            '🧠 In-browser IME engine',
            '📊 Session tracking',
            '🆓 Free, no install',
          ].map((pill) => (
            <span key={pill} className="px-3 py-1 bg-gray-100 rounded-full">{pill}</span>
          ))}
        </div>
      </div>

      {/* Language Cards — auto-generated from registry */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">
          Supported Languages
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {languages.map((lang) => {
            const meta = LANG_META[lang.code] ?? {
              gradient: 'from-purple-500 to-indigo-600',
              sample: lang.nativeName,
              facts: [lang.layout.name],
            };
            return (
              <div
                key={lang.code}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1 border border-gray-100"
              >
                {/* Script preview */}
                <div className={`bg-gradient-to-br ${meta.gradient} p-8 text-white text-center`}>
                  <div
                    className={`text-5xl font-bold mb-1 ${lang.fontClass}`}
                    style={{ fontFamily: lang.fontFamily }}
                  >
                    {lang.nativeName}
                  </div>
                  <div
                    className={`text-3xl mt-3 opacity-85 ${lang.fontClass}`}
                    style={{ fontFamily: lang.fontFamily }}
                  >
                    {meta.sample}
                  </div>
                </div>
                {/* Card body */}
                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{lang.name}</h3>
                    <ul className="mt-2 space-y-1">
                      {meta.facts.map((fact) => (
                        <li key={fact} className="flex items-center gap-2 text-sm text-gray-500">
                          <CheckCircle size={13} className="text-green-500 shrink-0" />
                          {fact}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex gap-3">
                    <Link
                      to="/tutorial"
                      id={`lang-tutorial-${lang.code}`}
                      className="flex-1 text-center py-2.5 bg-orange-50 text-orange-700 rounded-xl font-medium text-sm hover:bg-orange-100 transition-colors"
                    >
                      <BookOpen size={14} className="inline mr-1.5" />
                      Tutorial
                    </Link>
                    <Link
                      to="/speed-test"
                      id={`lang-speedtest-${lang.code}`}
                      className="flex-1 text-center py-2.5 bg-gray-50 text-gray-700 rounded-xl font-medium text-sm hover:bg-gray-100 transition-colors"
                    >
                      <Keyboard size={14} className="inline mr-1.5" />
                      Speed Test
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* How it works */}
      <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-3xl p-10">
        <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">How it Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          {[
            { step: '1', icon: '🌐', title: 'Pick a Language', desc: 'Choose Tamil, Hindi, or Kannada from the selector at the top of any page.' },
            { step: '2', icon: '⌨️', title: 'Just Type', desc: 'Your physical keyboard is remapped to the Indian layout automatically. No OS changes needed.' },
            { step: '3', icon: '📈', title: 'Track Progress', desc: 'Every session is saved. View WPM trends, accuracy, and per-language stats on your dashboard.' },
          ].map((item) => (
            <div key={item.step} className="space-y-3">
              <div className="text-4xl">{item.icon}</div>
              <div className="inline-block px-3 py-0.5 bg-orange-200 text-orange-800 rounded-full text-sm font-bold">
                Step {item.step}
              </div>
              <h3 className="text-lg font-bold text-gray-800">{item.title}</h3>
              <p className="text-gray-600 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: <Keyboard size={28} />, title: 'Native IME Engine', desc: 'Every keypress is intercepted and mapped to the correct Unicode character — no OS keyboard settings needed.' },
          { icon: <BarChart3 size={28} />, title: 'Correct WPM Metrics', desc: 'WPM calculated using the ISTM standard (5 grapheme clusters = 1 word) — accurate for all Indian scripts.' },
          { icon: <Globe size={28} />, title: 'Easily Extensible', desc: 'Adding a new Indian language (Telugu, Malayalam…) requires only a JSON layout file and zero code changes.' },
        ].map((f) => (
          <div key={f.title} className="bg-white rounded-2xl border border-gray-100 shadow p-6">
            <div className="text-orange-500 mb-4">{f.icon}</div>
            <h3 className="text-base font-bold text-gray-800 mb-2">{f.title}</h3>
            <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
