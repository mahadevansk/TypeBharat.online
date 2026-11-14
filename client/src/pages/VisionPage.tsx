import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Quote,
  Heart,
  BookOpen,
  Keyboard,
  ArrowRight,
  Zap,
  CheckCircle,
  GraduationCap,
  Copy,
  Check,
  Monitor,
  Apple,
  Terminal,
  Info,
  Code2,
  Globe,
  Rocket,
} from 'lucide-react';
import { useTranslation, useDocumentMetadata } from '@shared/i18n';
import Tamil99StructureDiagram from '@features/keyboard/components/Tamil99StructureDiagram';
import {
  getFounderVisionContent,
  getOSGuidesContent,
} from '../content/vision/visionContentLoader';
import type { OSGuideItem } from '../content/types';

const OS_ICONS: Record<OSGuideItem['id'], typeof Monitor> = {
  windows: Monitor,
  mac: Apple,
  linux: Terminal,
};

function renderFormattedText(text: string) {
  if (!text || !text.includes('**')) return text;
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong
          key={i}
          className="font-bold font-script"
          style={{ color: 'var(--brand-primary)' }}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export default function VisionPage() {
  const { language } = useTranslation();
  const content = getFounderVisionContent(language);
  const osGuides = getOSGuidesContent(language);

  useDocumentMetadata(content.meta.title, content.meta.description);

  const [activeOS, setActiveOS] = useState<OSGuideItem['id']>('windows');
  const [copiedStep, setCopiedStep] = useState<number | null>(null);

  const currentOSGuide = osGuides[activeOS];
  const ActiveIcon = OS_ICONS[activeOS];

  const handleCopyStep = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedStep(index);
    setTimeout(() => setCopiedStep(null), 2000);
  };

  const isTamil = language === 'ta';

  return (
    <div className="max-w-5xl mx-auto space-y-12 sm:space-y-16 py-4 sm:py-6 px-2 sm:px-4">
      {/* ── Page Header / Hero ── */}
      <section className="text-center space-y-4 max-w-3xl mx-auto pt-4">
        <div className="badge badge-brand inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1">
          <Quote size={13} />
          <span>{content.header.badge}</span>
        </div>
        <h1
          className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight font-script"
          style={{ color: 'var(--text-primary)' }}
        >
          {content.header.title}
        </h1>
        <p
          className="text-base sm:text-lg leading-relaxed font-script max-w-2xl mx-auto"
          style={{ color: 'var(--text-secondary)' }}
        >
          {content.header.subtitle}
        </p>
      </section>

      {/* ── Section 1: Founder's Story & Vision (Single Data-Driven JSX Architecture) ── */}
      <section
        className="rounded-3xl p-6 sm:p-10 md:p-12 shadow-xl border relative overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div className="relative z-10 space-y-8">
          <div className="flex flex-col items-center text-center pb-6 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-sm"
              style={{
                backgroundColor: 'var(--brand-primary-light)',
                color: 'var(--brand-primary)',
              }}
            >
              <Quote size={32} fill="currentColor" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-script" style={{ color: 'var(--text-primary)' }}>
              {content.founderLetter.title}
            </h2>
            <span className="text-sm font-semibold tracking-wider uppercase mt-1 font-script" style={{ color: 'var(--text-muted)' }}>
              {content.founderLetter.byline}
            </span>
          </div>

          {/* Founder's Letter Content */}
          <div
            className="text-base md:text-lg leading-relaxed space-y-6 text-justify font-script"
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
              <p className="text-xl font-bold font-script" style={{ color: 'var(--brand-primary)' }}>
                {content.founderLetter.introGreeting}
              </p>
              <p className="leading-relaxed font-script">
                {renderFormattedText(content.founderLetter.introLead)}
              </p>
            </div>

            {/* Paragraphs Before Keyboard Diagram */}
            {content.founderLetter.paragraphsBeforeDiagram.map((paragraph, index) => (
              <p key={index} className="font-script leading-relaxed">
                {renderFormattedText(paragraph)}
              </p>
            ))}

            {/* Section 4: Understanding the Tamil 99 Keyboard Layout Diagram */}
            <div className="my-8">
              <Tamil99StructureDiagram isTamil={isTamil} />
            </div>

            {/* Paragraph Below Diagram */}
            <p className="font-script leading-relaxed">
              {renderFormattedText(
                content.founderLetter.paragraphBelowDiagram ||
                content.founderLetter.paragraphsAfterDiagram[0]
              )}
            </p>

            {/* Section 5: The Journey of Building TypeBharat */}
            <div className="pt-8 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-3 mb-5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
                  style={{
                    backgroundColor: 'var(--brand-primary-light)',
                    color: 'var(--brand-primary)',
                  }}
                >
                  <Rocket size={22} />
                </div>
                <h3
                  className="text-2xl md:text-3xl font-extrabold tracking-tight font-script"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {content.founderLetter.journeySection?.title ||
                    (isTamil ? 'டைப்பாரத் உருவான பயணம்' : 'The Journey of Building TypeBharat')}
                </h3>
              </div>

              <div className="space-y-4">
                {(content.founderLetter.journeySection?.paragraphs ||
                  content.founderLetter.paragraphsAfterDiagram.slice(1)
                ).map((p, idx) => (
                  <p key={idx} className="font-script leading-relaxed">
                    {renderFormattedText(p)}
                  </p>
                ))}
              </div>
            </div>

            {/* Section 6: My Dream */}
            <div className="pt-8 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-3 mb-5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
                  style={{
                    backgroundColor: 'var(--brand-primary-light)',
                    color: 'var(--brand-primary)',
                  }}
                >
                  <Globe size={22} />
                </div>
                <h3
                  className="text-2xl md:text-3xl font-extrabold tracking-tight font-script"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {content.founderLetter.dreamSection.title}
                </h3>
              </div>

              <div className="space-y-4">
                {content.founderLetter.dreamSection.paragraphs.map((p, idx) => (
                  <p key={idx} className="font-script leading-relaxed">
                    {renderFormattedText(p)}
                  </p>
                ))}
              </div>
            </div>

            {/* Section 7: AI & Open Source */}
            <div className="pt-8 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-3 mb-5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
                  style={{
                    backgroundColor: 'var(--accent-guidance-light)',
                    color: 'var(--accent-guidance-dark)',
                  }}
                >
                  <Code2 size={22} />
                </div>
                <h3
                  className="text-2xl md:text-3xl font-extrabold tracking-tight font-script"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {content.founderLetter.aiOpenSourceSection.title}
                </h3>
              </div>

              <div className="space-y-4">
                {content.founderLetter.aiOpenSourceSection.paragraphs.map((p, idx) => (
                  <p key={idx} className="font-script leading-relaxed">
                    {renderFormattedText(p)}
                  </p>
                ))}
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
              <p className="font-semibold text-lg md:text-xl leading-relaxed font-script" style={{ color: 'var(--text-primary)' }}>
                {content.founderLetter.highlightQuote}
              </p>
            </div>

            {/* Sign-off */}
            <div className="pt-6 border-t flex flex-col items-end text-right space-y-1" style={{ borderColor: 'var(--border-default)' }}>
              <span className="text-xl font-bold font-script" style={{ color: 'var(--brand-primary)' }}>
                {content.founderLetter.signoff.salutation}
              </span>
              <span className="text-2xl font-extrabold font-script" style={{ color: 'var(--text-primary)' }}>
                {content.founderLetter.signoff.author}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 italic font-script">
                {content.founderLetter.signoff.authorNote}
              </span>
              <span className="text-xs font-semibold tracking-wider uppercase pt-1" style={{ color: 'var(--text-muted)' }}>
                {content.founderLetter.signoff.initiative}
              </span>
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

            <h3 className="text-2xl font-bold mb-1 font-script" style={{ color: 'var(--text-primary)' }}>
              {content.aboutTamil99.title}
            </h3>
            <h4 className="text-sm font-semibold font-script mb-4" style={{ color: 'var(--brand-primary)' }}>
              {content.aboutTamil99.subtitle}
            </h4>

            <p className="text-sm sm:text-base leading-relaxed mb-6 font-script" style={{ color: 'var(--text-secondary)' }}>
              {content.aboutTamil99.description}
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
                  <strong className="font-script">
                    {content.aboutTamil99.vowelsLabel}
                  </strong>
                  <span className="block text-xs mt-0.5 font-script" style={{ color: 'var(--text-muted)' }}>
                    {content.aboutTamil99.vowelsDesc}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--status-success)' }} />
                <div className="text-sm" style={{ color: 'var(--text-primary)' }}>
                  <strong className="font-script">
                    {content.aboutTamil99.consonantsLabel}
                  </strong>
                  <span className="block text-xs mt-0.5 font-script" style={{ color: 'var(--text-muted)' }}>
                    {content.aboutTamil99.consonantsDesc}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              {content.aboutTamil99.standardBadge}
            </span>
            <Link
              to="/tutorial"
              className="flex items-center gap-1.5 text-xs font-bold font-script"
              style={{ color: 'var(--brand-primary)' }}
            >
              <span>{content.aboutTamil99.startTutorialBtn}</span>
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

            <h3 className="text-2xl font-bold mb-1 font-script" style={{ color: 'var(--text-primary)' }}>
              {content.benefits.title}
            </h3>
            <h4 className="text-sm font-semibold font-script mb-4" style={{ color: 'var(--brand-primary)' }}>
              {content.benefits.subtitle}
            </h4>

            <p className="text-sm sm:text-base leading-relaxed mb-6 font-script" style={{ color: 'var(--text-secondary)' }}>
              {content.benefits.description}
            </p>

            <ul className="space-y-3">
              {content.benefits.items.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-3.5 p-3 rounded-xl border"
                  style={{
                    backgroundColor: 'var(--bg-surface-secondary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: idx === 1 ? 'var(--status-success-light)' : idx === 2 ? 'var(--accent-guidance-light)' : 'var(--brand-primary-light)',
                      color: idx === 1 ? 'var(--status-success)' : idx === 2 ? 'var(--accent-guidance-dark)' : 'var(--brand-primary)',
                    }}
                  >
                    {idx === 1 ? <CheckCircle size={18} /> : idx === 2 ? <GraduationCap size={18} /> : <Zap size={18} />}
                  </div>
                  <div className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    <strong className="font-script">{item.title}</strong>{' '}
                    <span className="font-script" style={{ color: 'var(--text-secondary)' }}>
                      {item.description}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              {content.benefits.badge}
            </span>
            <Link
              to="/speed-test"
              className="flex items-center gap-1.5 text-xs font-bold font-script"
              style={{ color: 'var(--brand-primary)' }}
            >
              <span>{content.benefits.speedTestBtn}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Section 3: OS Configuration Guide (Language-Agnostic Schema) ── */}
      <section
        className="rounded-3xl p-6 sm:p-10 md:p-12 shadow-2xl relative overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
        }}
      >
        <div
          className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-10"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        />

        <div className="relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <div className="badge badge-brand inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 mb-3">
              <Monitor size={14} />
              <span>{content.osGuideHeader.badge}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-script" style={{ color: 'var(--text-primary)' }}>
              {content.osGuideHeader.title}
            </h2>
            <p className="text-sm sm:text-base mt-1 font-script" style={{ color: 'var(--text-muted)' }}>
              {content.osGuideHeader.subtitle}
            </p>
          </div>

          {/* Advisory banner */}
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
              <span className="font-script" style={{ color: 'var(--text-secondary)' }}>
                {content.osGuideHeader.advisoryNote}
              </span>
            </div>
          </div>

          {/* OS Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {(Object.keys(osGuides) as Array<OSGuideItem['id']>).map((key) => {
              const guide = osGuides[key];
              const IconComp = OS_ICONS[key];
              const isActive = activeOS === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveOS(key)}
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl font-semibold text-sm transition-all duration-200 font-script ${isActive ? 'shadow-md scale-105' : 'hover:opacity-80'
                    }`}
                  style={{
                    backgroundColor: isActive ? 'var(--brand-primary)' : 'var(--bg-surface-secondary)',
                    color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
                    border: isActive ? '1px solid var(--brand-primary)' : '1px solid var(--border-default)',
                  }}
                >
                  <IconComp size={18} />
                  <span>{guide.nativeTitle || guide.title}</span>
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
                  <h3 className="text-xl font-bold font-script" style={{ color: 'var(--text-primary)' }}>
                    {currentOSGuide.title}
                  </h3>
                  {currentOSGuide.nativeTitle !== currentOSGuide.title && (
                    <p className="text-xs font-script" style={{ color: 'var(--text-muted)' }}>
                      {currentOSGuide.nativeTitle}
                    </p>
                  )}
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
              {currentOSGuide.steps.map((stepText, index) => (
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
                    <p className="font-semibold font-script" style={{ color: 'var(--text-primary)' }}>
                      {stepText}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyStep(stepText, index)}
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
          <h2 className="text-2xl sm:text-3xl font-extrabold font-script" style={{ color: 'var(--text-primary)' }}>
            {content.cta.title}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed font-script" style={{ color: 'var(--text-secondary)' }}>
            {content.cta.description}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            to="/tutorial"
            className="btn-primary w-full sm:w-auto px-8 py-3.5 text-base font-semibold"
          >
            <BookOpen size={18} />
            <span className="font-script">{content.cta.startLearningBtn}</span>
            <ArrowRight size={16} />
          </Link>
          <Link
            to="/speed-test"
            className="btn-secondary w-full sm:w-auto px-8 py-3.5 text-base font-semibold"
          >
            <Zap size={18} style={{ color: 'var(--brand-primary)' }} />
            <span className="font-script">{content.cta.speedTestBtn}</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
