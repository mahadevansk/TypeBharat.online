import { Link } from 'react-router-dom';
import { BookOpen, Zap, Monitor, ArrowRight, Shield, Sparkles, Target, Layers, Quote, Keyboard } from 'lucide-react';
import { TAMIL99_CURRICULUM } from '../features/curriculum/curriculumData';
import { getUnitProgress } from '../features/curriculum/curriculumProgress';
import { getUnitDescription } from '../features/curriculum/curriculumData';
import { useTranslation, useDocumentMetadata } from '@shared/i18n';

export default function HomePage() {
  const { t, language } = useTranslation();
  useDocumentMetadata(t('meta.homeTitle'), t('meta.homeDesc'));

  const isTamil = language === 'ta';

  const highlights = [
    t('home.ansiMapping'),
    t('home.smartComposition'),
    t('home.threeStageLessons'),
    t('home.istmWpm'),
  ];

  const features = [
    {
      icon: <Layers size={20} />,
      title: t('home.features.splitTitle'),
      titleSub: t('home.features.splitTitleTa'),
      desc: t('home.features.splitDesc'),
    },
    {
      icon: <Sparkles size={20} />,
      title: t('home.features.compositionTitle'),
      titleSub: t('home.features.compositionTitleTa'),
      desc: t('home.features.compositionDesc'),
    },
    {
      icon: <Shield size={20} />,
      title: t('home.features.pulliTitle'),
      titleSub: t('home.features.pulliTitleTa'),
      desc: t('home.features.pulliDesc'),
    },
    {
      icon: <Target size={20} />,
      title: t('home.features.trackingTitle'),
      titleSub: t('home.features.trackingTitleTa'),
      desc: t('home.features.trackingDesc'),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-12 py-2 px-2">
      {/* Desktop Physical Keyboard Advisory Ticker Tape */}
      <div
        role="note"
        className="flex items-center gap-2 py-1.5 px-3 rounded-lg text-xs overflow-hidden"
        style={{
          backgroundColor: 'var(--status-warning-light)',
          border: '1px solid var(--status-warning-border)',
          color: 'var(--text-primary)',
        }}
      >
        <Monitor className="shrink-0" size={14} style={{ color: 'var(--status-warning)' }} aria-hidden="true" />
        <div className="flex-1 overflow-hidden">
          <div className="animate-ticker whitespace-nowrap">
            <span className="pr-12">
              <strong className="font-semibold">{t('home.advisoryPrefix')}</strong>
              <span style={{ color: 'var(--text-secondary)' }}>{t('home.advisoryText')}</span>
            </span>
            <span className="pr-12" aria-hidden="true">
              <strong className="font-semibold">{t('home.advisoryPrefix')}</strong>
              <span style={{ color: 'var(--text-secondary)' }}>{t('home.advisoryText')}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Hero Section (Two-Column Horizontal) */}
      <section
        aria-labelledby="hero-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center py-4 sm:py-8"
      >
        {/* Left Column: Copy, CTAs & Highlights */}
        <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
          <div
            className="badge badge-brand inline-flex items-center gap-2 text-xs font-semibold px-4 py-1.5"
          >
            <Shield size={14} aria-hidden="true" />
            <span>{t('home.badgeInfitt')}</span>
          </div>

          <h1
            id="hero-heading"
            className="text-3xl sm:text-5xl lg:text-5xl xl:text-6xl font-extrabold tracking-tight leading-tight font-script"
            style={{ color: 'var(--text-primary)' }}
          >
            {t('home.heroTitlePart1')}
            <br />
            <span style={{ color: 'var(--brand-primary)' }}>
              {t('home.heroTitlePart2')}
            </span>
          </h1>

          <p
            className="text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed font-script"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('home.heroSubtitle')}
          </p>

          <p
            className="text-sm max-w-xl mx-auto lg:mx-0 font-script"
            style={{ color: 'var(--text-muted)' }}
          >
            {t('home.heroTanglishNote')}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
            <Link
              to="/tutorial"
              id="hero-start-tutorial"
              aria-label="Start Guided Lessons — Interactive Tamil 99 and InScript typing curriculum"
              className="btn-primary w-full sm:w-auto px-7 py-3.5 text-base font-semibold"
            >
              <BookOpen size={19} aria-hidden="true" />
              <span className={isTamil ? 'font-tamil' : ''}>{t('home.startLearning')}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              to="/speed-test"
              id="hero-try-speedtest"
              aria-label="Test Typing Speed — Measure your WPM and accuracy in Indian scripts"
              className="btn-secondary w-full sm:w-auto px-7 py-3.5 text-base font-semibold"
            >
              <Zap size={19} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
              <span className={isTamil ? 'font-tamil' : ''}>{t('home.speedTest')}</span>
            </Link>
          </div>

          {/* Highlights */}
          <ul
            aria-label="Key platform highlights"
            className="flex flex-wrap justify-center lg:justify-start gap-2 pt-2 text-xs font-medium list-none p-0 m-0"
            style={{ color: 'var(--text-muted)' }}
          >
            {highlights.map((label) => (
              <li
                key={label}
                className="px-3 py-1.5 rounded-full font-script"
                style={{ backgroundColor: 'var(--bg-surface-secondary)', border: '1px solid var(--border-default)' }}
              >
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Right Column: Theme-Aware Brand Logo */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div
            className="w-full max-w-md rounded-3xl p-6 sm:p-8 flex items-center justify-center"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-default)',
            }}
          >
            <img
              src="/logo.png"
              alt="TypeBharat — Official Indian Language Touch Typing Platform"
              width={480}
              height={160}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="w-full h-auto max-h-44 object-contain dark:hidden"
            />
            <img
              src="/logo-dark.png"
              alt="TypeBharat — Official Indian Language Touch Typing Platform"
              width={480}
              height={160}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="w-full h-auto max-h-44 object-contain hidden dark:block"
            />
          </div>
        </div>
      </section>


      {/* ── What is a Computer Standard Keyboard? Explainer ── */}
      <section
        className="rounded-3xl p-6 sm:p-8 md:p-10 space-y-8"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
        }}
      >
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div
            className="badge badge-brand inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1"
          >
            <Keyboard size={14} />
            <span>{t('home.standardKeyboard.badge')}</span>
          </div>
          <h2
            className={`text-2xl sm:text-3xl font-extrabold tracking-tight font-script`}
            style={{ color: 'var(--text-primary)' }}
          >
            {t('home.standardKeyboard.title')}
          </h2>
          <p
            className={`text-sm sm:text-base leading-relaxed font-script`}
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('home.standardKeyboard.subtitle')}
          </p>
        </div>

        {/* 3 Standard Keyboard Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* 1. English Standard (QWERTY) */}
          <div
            className="card p-6 flex flex-col justify-between space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span
                  className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border-default)',
                  }}
                >
                  English
                </span>
                <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  {t('home.standardKeyboard.englishSubtitle')}
                </span>
              </div>

              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('home.standardKeyboard.englishTitle')}
              </h3>

              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {t('home.standardKeyboard.englishDesc')}
              </p>
            </div>

            <div
              className="text-[11px] font-mono p-2.5 rounded-lg text-center"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-muted)',
                border: '1px dashed var(--border-default)',
              }}
            >
              Q • W • E • R • T • Y
            </div>
          </div>

          {/* 2. Tamil Standard (Tamil 99) - Featured Card */}
          <div
            className="card p-6 flex flex-col justify-between space-y-4 relative overflow-hidden ring-2"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--brand-primary-light) 30%, var(--bg-surface))',
              borderColor: 'var(--brand-primary)',
              boxShadow: 'var(--shadow-brand)',
            }}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span
                  className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    color: '#ffffff',
                  }}
                >
                  தமிழ் • Active
                </span>
                <span className="text-xs font-semibold" style={{ color: 'var(--brand-primary)' }}>
                  {t('home.standardKeyboard.tamilSubtitle')}
                </span>
              </div>

              <h3 className={`text-lg font-bold font-script`} style={{ color: 'var(--text-primary)' }}>
                {t('home.standardKeyboard.tamilTitle')}
              </h3>

              <p className={`text-xs leading-relaxed font-script`} style={{ color: 'var(--text-secondary)' }}>
                {t('home.standardKeyboard.tamilDesc')}
              </p>
            </div>

            <div
              className="text-[11px] font-tamil p-2.5 rounded-lg text-center font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--brand-primary)',
                border: '1px solid var(--brand-primary-muted)',
              }}
            >
              இடது கை: உயிரெழுத்துக்கள் • வலது கை: மெய்யெழுத்துக்கள்
            </div>
          </div>

          {/* 3. Other Indian Languages (InScript) */}
          <div
            className="card p-6 flex flex-col justify-between space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span
                  className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border-default)',
                  }}
                >
                  हिंदी / ಕನ್ನಡ / etc.
                </span>
                <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  {t('home.standardKeyboard.indianSubtitle')}
                </span>
              </div>

              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('home.standardKeyboard.indianTitle')}
              </h3>

              <p className={`text-xs leading-relaxed font-script`} style={{ color: 'var(--text-secondary)' }}>
                {t('home.standardKeyboard.indianDesc')}
              </p>
            </div>

            <div
              className="text-[11px] p-2.5 rounded-lg text-center"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-muted)',
                border: '1px dashed var(--border-default)',
              }}
            >
              BIS Standardized (12 Indian Scripts)
            </div>
          </div>
        </div>

        {/* Direct Native Typing vs Transliteration Banner */}
        <div
          className="p-4 sm:p-5 rounded-2xl flex items-start gap-3.5"
          style={{
            backgroundColor: 'var(--status-info-light)',
            borderColor: 'var(--status-info-border)',
            borderWidth: '1px',
            borderStyle: 'solid',
            color: 'var(--text-primary)',
          }}
        >
          <Zap className="shrink-0 mt-0.5" size={20} style={{ color: 'var(--status-info)' }} />
          <p className={`text-xs sm:text-sm leading-relaxed font-script`}>
            {t('home.standardKeyboard.comparisonNotice')}
          </p>
        </div>
      </section>

      {/* Kids Learning Mode Banner */}
      <div
        className="rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border-2 shadow-sm transition-all hover:shadow-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--brand-primary-light) 60%, var(--bg-surface))',
          borderColor: 'var(--brand-primary-muted)',
        }}
      >
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200">
            <Sparkles size={14} />
            <span>{t('home.kidsBannerBadge')}</span>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 font-script`}>
            {t('home.kidsBannerTitle')}
          </h2>
          <p className={`text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl font-script`}>
            {t('home.kidsBannerSubtitle')}
          </p>
        </div>

        <Link
          to="/kids"
          id="home-kids-cta"
          className="shrink-0 px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-500 active:scale-95 text-amber-950 font-bold text-base flex items-center gap-2 shadow-md transition-all"
        >
          <span className={isTamil ? 'font-tamil' : ''}>{t('home.kidsBannerAction')}</span>
          <ArrowRight size={18} />
        </Link>
      </div>

      {/* Course Map Preview */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2
              className={`text-2xl font-bold font-script`}
              style={{ color: 'var(--text-primary)' }}
            >
              {t('home.courseProgress')}
            </h2>
            <p className={`text-sm mt-0.5 font-script`} style={{ color: 'var(--text-muted)' }}>
              {t('home.courseProgressSub')}
            </p>
          </div>
          <Link
            to="/tutorial"
            className="flex items-center gap-1.5 text-sm font-semibold"
            style={{ color: 'var(--brand-primary)' }}
          >
            <span className={isTamil ? 'font-tamil' : ''}>{t('home.viewFullCourse')}</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TAMIL99_CURRICULUM.map((unit) => {
            const up = getUnitProgress(unit.id);
            const mainTitle = isTamil ? unit.titleTamil : unit.titleEnglish;
            const subTitle = isTamil ? unit.titleEnglish : unit.titleTamil;

            return (
              <div
                key={unit.id}
                className="card card-interactive p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-medium mb-2">
                    <span style={{ color: 'var(--text-muted)' }}>{subTitle}</span>
                    <span style={{ color: 'var(--brand-primary)' }}>{up.percentage}%</span>
                  </div>
                  <h3 className={`text-sm font-bold font-script`} style={{ color: 'var(--text-primary)' }}>
                    {mainTitle}
                  </h3>
                  <p className="text-xs mt-1 line-clamp-2 font-tamil" style={{ color: 'var(--text-muted)' }}>
                    {getUnitDescription(unit, language)}
                  </p>
                </div>

                {/* Progress bar */}
                <div className="mt-4 pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <div
                    className="h-1.5 rounded-full overflow-hidden mb-3"
                    style={{ backgroundColor: 'var(--bg-surface-secondary)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${up.percentage}%`,
                        backgroundColor: up.percentage > 0 ? 'var(--brand-primary)' : 'transparent',
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {t('home.lessonsCount', { count: unit.lessons.length })}
                    </span>
                    <Link
                      to={`/tutorial?lesson=${unit.lessons[0]?.id}`}
                      className="flex items-center gap-1 text-xs font-semibold"
                      style={{ color: 'var(--brand-primary)' }}
                    >
                      <span className={isTamil ? 'font-tamil' : ''}>{t('home.practiceAction')}</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Why Tamil99 Feature Grid */}
      <div
        className="rounded-2xl p-8 sm:p-10 space-y-8"
        style={{
          backgroundColor: 'var(--bg-surface-secondary)',
          border: '1px solid var(--border-default)',
        }}
      >
        <div className="text-center max-w-2xl mx-auto">
          <h2
            className={`text-2xl sm:text-3xl font-bold font-script`}
            style={{ color: 'var(--text-primary)' }}
          >
            {t('home.whyTamil99Title')}
          </h2>
          <p className={`text-sm mt-2 font-script`} style={{ color: 'var(--text-muted)' }}>
            {t('home.whyTamil99Sub')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="card p-5 space-y-3"
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--brand-primary-light)',
                  color: 'var(--brand-primary)',
                }}
              >
                {feature.icon}
              </div>
              <h3 className={`text-sm font-bold font-script`} style={{ color: 'var(--text-primary)' }}>
                {feature.title}
              </h3>
              {feature.title !== feature.titleSub && (
                <p className="text-xs font-tamil" style={{ color: 'var(--text-muted)' }}>
                  {feature.titleSub}
                </p>
              )}
              <p className={`text-xs leading-relaxed font-script`} style={{ color: 'var(--text-secondary)' }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Founder's Story & OS Setup Callout */}
      <div
        className="rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-md"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
        }}
      >
        <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
            style={{
              backgroundColor: 'var(--brand-primary-light)',
              color: 'var(--brand-primary)',
            }}
          >
            <Quote size={24} fill="currentColor" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--brand-primary)' }}>
                {t('home.founderTeaserBadge')}
              </span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>•</span>
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                {t('home.founderAuthor')}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold font-script" style={{ color: 'var(--text-primary)' }}>
              {t('home.founderTeaserTitle')}
            </h3>
            <p className="text-xs sm:text-sm mt-1.5 leading-relaxed max-w-2xl font-script" style={{ color: 'var(--text-secondary)' }}>
              {t('home.founderTeaserSubtitle')}
            </p>
          </div>
        </div>

        <Link
          to="/vision"
          className="btn-secondary whitespace-nowrap shrink-0 px-6 py-3 font-semibold text-sm flex items-center gap-2 w-full md:w-auto justify-center"
        >
          <span>{t('home.founderTeaserAction')}</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
