import { Link } from 'react-router-dom';
import { BookOpen, Zap, Monitor, Award, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { TAMIL99_CURRICULUM } from '../features/curriculum/curriculumData';
import { getUnitProgress } from '../features/curriculum/curriculumProgress';

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto space-y-16 py-6 px-4">
      {/* Desktop Physical Keyboard Advisory Banner */}
      <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs sm:text-sm">
        <Monitor className="text-amber-600 shrink-0" size={20} />
        <div>
          <span className="font-bold">கணினிப் பரிந்துரை (Desktop Recommendation): </span>
          தமிழ்99 இயற்பியல் விசைப்பலகை (Physical Desktop Keyboard) மூலம் தட்டச்சு செய்வதற்காக வடிவமைக்கப்பட்டது.
          மொபைல் பயனர்கள் பாடங்களை உலாவலாம், ஆனால் முழுமையான கற்றல் அனுபவத்திற்கு கணினியைப் பயன்படுத்தவும்.
        </div>
      </div>

      {/* Hero Section */}
      <div className="text-center space-y-6 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-orange-100 text-orange-800 rounded-full text-xs sm:text-sm font-bold tracking-wide">
          <Award size={16} />
          அரசு மற்றும் INFITT அங்கீகரிக்கப்பட்ட தமிழ்99 விசைப்பலகை
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-gray-900 tracking-tight leading-tight">
          நேரடியாகத் தமிழில் தட்டச்சு செய்யுங்கள் <br />
          <span className="bg-gradient-to-r from-orange-600 via-amber-600 to-red-600 bg-clip-text text-transparent">
            தமிழ்99 (Tamil99) முறையில்!
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
          தங்கிலீஷ் ஒலிபெயர்ப்பு அல்ல (Not Tanglish transliteration). விசைப்பலகையில் விரல் நிலைகளை முறைப்படி வைத்து,
          வேகமாகவும் துல்லியமாகவும் தமிழ் எழுத்துக்களைத் தட்டச்சு செய்யக் கற்றுக்கொள்ளுங்கள்.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            to="/tutorial"
            id="hero-start-tutorial"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl font-bold text-base shadow-xl shadow-orange-500/25 transition-all hover:scale-105"
          >
            <BookOpen size={20} />
            பயிற்சியைத் தொடங்கு (Start Learning)
            <ArrowRight size={18} />
          </Link>
          <Link
            to="/speed-test"
            id="hero-try-speedtest"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-white hover:bg-gray-50 text-gray-800 border-2 border-slate-200 rounded-2xl font-bold text-base hover:border-orange-400 hover:shadow-lg transition-all"
          >
            <Zap size={20} className="text-orange-500" />
            வேகப் பரிசோதனை (Speed Test)
          </Link>
        </div>

        {/* Highlights Pills */}
        <div className="flex flex-wrap justify-center gap-3 pt-4 text-xs font-semibold text-gray-500">
          <span className="px-3 py-1.5 bg-slate-100 rounded-full">⌨️ ANSI 104-Key Physical Mapping</span>
          <span className="px-3 py-1.5 bg-slate-100 rounded-full">⚡ உடனடி உயிர்மெய் புணர்ச்சி (Smart Composition)</span>
          <span className="px-3 py-1.5 bg-slate-100 rounded-full">🎯 3-நிலைப் பாடநெறி (Learn • Practice • Test)</span>
          <span className="px-3 py-1.5 bg-slate-100 rounded-full">🏆 ISTM WPM வேகக் கணக்கீடு</span>
        </div>
      </div>

      {/* Course Map Preview */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-gray-900">தமிழ்99 பாடத்திட்ட வரிசை (Course Progression)</h2>
            <p className="text-sm text-gray-500">அடிப்படை முகப்பு வரிசை முதல் முழு வாக்கியங்கள் வரை 7 நிலைகள்</p>
          </div>
          <Link
            to="/tutorial"
            className="flex items-center gap-1.5 text-sm font-bold text-orange-600 hover:text-orange-700"
          >
            முழுப் பாடநெறியைப் பார் <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TAMIL99_CURRICULUM.map((unit) => {
            const up = getUnitProgress(unit.id);
            return (
              <div
                key={unit.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-orange-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-gray-400 mb-2">
                    <span>{unit.titleEnglish}</span>
                    <span className="text-orange-600">{up.percentage}% நிறைவு</span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 mb-1">{unit.titleTamil}</h3>
                  <p className="text-xs text-gray-500 line-clamp-2">{unit.descriptionTamil}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-gray-400 font-medium">
                    {unit.lessons.length} பாடங்கள்
                  </span>
                  <Link
                    to={`/tutorial?lesson=${unit.lessons[0]?.id}`}
                    className="flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700"
                  >
                    பயிற்சி செய் <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Why Tamil99 Feature Grid */}
      <div className="bg-slate-50/80 rounded-3xl p-8 sm:p-12 border border-slate-200 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
            தமிழ்99 விசைப்பலகையின் தனிச்சிறப்புகள்
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            விரல்களுக்கு அதிக அலைச்சல் தராமல், இயல்பான தமிழ் இலக்கண அமைப்பிற்கு ஏற்ப உருவாக்கப்பட்ட விசைப்பலகை
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              <Sparkles size={20} />
            </div>
            <h3 className="font-bold text-gray-900">உயிர் மற்றும் மெய் பிரிப்பு</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              இடது கையில் உயிரெழுத்துக்களும் (Vowels), வலது கையில் மெய்யெழுத்துக்களும் (Consonants) அமைக்கப்பட்டுள்ளதால் இரு கைகளும் சமமாக இயங்குகின்றன.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
              <Award size={20} />
            </div>
            <h3 className="font-bold text-gray-900">புத்திசாலித்தனமான புணர்ச்சி</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              மெய்யெழுத்தைத் தொடர்ந்து உயிரெழுத்தை அழுத்தினால் தானாகவே உயிர்மெய் உருவாகும் (எ.கா: k + g = மெ).
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center font-bold">
              <ShieldCheck size={20} />
            </div>
            <h3 className="font-bold text-gray-900">தானியங்கி புள்ளி (Auto-Pulli)</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              ஒரே மெய் இரட்டிக்கும்போதும் (அக்க), மெல்லின-வல்லின சேர்க்கையிலும் (ங-க, ஞ-ச, ண-ட, ந-த, ம-ப, ன-ற) தானாக புள்ளி இடும்.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
