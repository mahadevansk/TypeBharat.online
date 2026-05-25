import { Link } from 'react-router-dom';
import { BookOpen, Keyboard, BarChart3, Globe } from 'lucide-react';

/**
 * Home page — entry point of TypeIndia.io.
 * Shows supported language keyboards and navigation to the typing modes.
 */
export default function HomePage() {
  const languages = [
    {
      code: 'ta',
      name: 'Tamil',
      native: 'தமிழ்',
      layout: 'Tamil 99',
      gradient: 'from-orange-500 to-red-600',
      sample: 'வணக்கம்',
    },
    {
      code: 'hi',
      name: 'Hindi',
      native: 'हिंदी',
      layout: 'InScript',
      gradient: 'from-green-500 to-emerald-600',
      sample: 'नमस्ते',
    },
    {
      code: 'kn',
      name: 'Kannada',
      native: 'ಕನ್ನಡ',
      layout: 'KGP',
      gradient: 'from-yellow-500 to-amber-600',
      sample: 'ನಮಸ್ಕಾರ',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-16 py-12">
      {/* Hero */}
      <div className="text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
          <Globe size={16} />
          Indian Language Typing Platform
        </div>
        <h1 className="text-5xl font-bold text-gray-900">
          Type in your{' '}
          <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
            Mother Tongue
          </span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Learn to type Tamil, Hindi, and Kannada natively — no transliteration,
          no English proxy. Your language, your keyboard.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            to="/tutorial"
            className="px-8 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-colors shadow-lg hover:shadow-xl"
          >
            Start Tutorial
          </Link>
          <Link
            to="/speed-test"
            className="px-8 py-3 bg-white text-gray-800 border-2 border-gray-200 rounded-xl font-semibold hover:border-orange-400 transition-colors"
          >
            Try Speed Test
          </Link>
        </div>
      </div>

      {/* Language Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {languages.map((lang) => (
          <div
            key={lang.code}
            className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow border border-gray-100"
          >
            <div className={`bg-gradient-to-br ${lang.gradient} p-8 text-white text-center`}>
              <div className="text-5xl font-bold mb-2" style={{ fontFamily: 'system-ui' }}>
                {lang.native}
              </div>
              <div className="text-4xl mt-2 opacity-80">{lang.sample}</div>
            </div>
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800">{lang.name}</h2>
              <p className="text-sm text-gray-500 mb-4">Layout: {lang.layout}</p>
              <div className="flex gap-3">
                <Link
                  to="/tutorial"
                  className="flex-1 text-center py-2 bg-orange-50 text-orange-700 rounded-lg font-medium text-sm hover:bg-orange-100 transition-colors"
                >
                  <BookOpen size={14} className="inline mr-1" />
                  Tutorial
                </Link>
                <Link
                  to="/speed-test"
                  className="flex-1 text-center py-2 bg-gray-50 text-gray-700 rounded-lg font-medium text-sm hover:bg-gray-100 transition-colors"
                >
                  <Keyboard size={14} className="inline mr-1" />
                  Speed Test
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
        {[
          { icon: <Keyboard size={32} />, title: 'Native Keyboards', desc: 'Real language keyboard layouts, not transliteration. Type the way the language is meant to be typed.' },
          { icon: <BarChart3 size={32} />, title: 'Track Progress', desc: 'Monitor your WPM, accuracy, and improvement across sessions with a personal dashboard.' },
          { icon: <Globe size={32} />, title: 'Pluggable Languages', desc: 'Architected for easy onboarding of any Indian language. New layouts via simple JSON config.' },
        ].map((feature) => (
          <div key={feature.title} className="p-6 bg-white rounded-2xl shadow border border-gray-100">
            <div className="text-orange-500 flex justify-center mb-4">{feature.icon}</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">{feature.title}</h3>
            <p className="text-gray-600 text-sm">{feature.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
