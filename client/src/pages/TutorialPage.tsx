import { useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, BookOpen, RotateCcw } from 'lucide-react';
import VirtualKeyboard from '@features/keyboard/components/VirtualKeyboard';
import LanguageSelector from '@features/keyboard/components/LanguageSelector';
import { useLanguage } from '@features/keyboard/context/LanguageContext';
import { useInputEngine } from '@features/typing-engine/hooks/useInputEngine';
import { splitGraphemes } from '@features/typing-engine/utils/scriptUtils';
import type { PracticeText } from '@languages/types';

/**
 * TutorialPage — /tutorial route.
 *
 * Guided typing practice for each language, ordered by difficulty.
 * Uses InputEngine so physical keys produce correct Indian Unicode characters.
 * Language-switchable via LanguageSelector.
 */
export default function TutorialPage() {
  const { activeLanguage } = useLanguage();
  const [lessonIndex, setLessonIndex] = useState(0);

  const lessons: PracticeText[] = activeLanguage.practiceTexts;
  const currentLesson = lessons[lessonIndex] ?? lessons[0];

  const { typedText, stats, activeKey, isShiftActive, handleKeyDown, handleKeyUp, reset } =
    useInputEngine({
      targetText: currentLesson.text,
      layout: activeLanguage.layout,
    });

  // Target + typed grapheme comparison
  const targetGraphemes = splitGraphemes(currentLesson.text);
  const typedGraphemes = splitGraphemes(typedText);

  const getGraphemeStyle = (index: number) => {
    if (index >= typedGraphemes.length) {
      return index === typedGraphemes.length
        ? 'text-gray-900 border-b-2 border-orange-500'  // cursor position
        : 'text-gray-400';
    }
    return typedGraphemes[index] === targetGraphemes[index]
      ? 'text-green-700 bg-green-50 rounded'
      : 'text-red-600 bg-red-100 rounded';
  };

  const handlePrev = useCallback(() => {
    setLessonIndex((i) => Math.max(0, i - 1));
    reset();
  }, [reset]);

  const handleNext = useCallback(() => {
    setLessonIndex((i) => Math.min(lessons.length - 1, i + 1));
    reset();
  }, [lessons.length, reset]);

  const levelColors: Record<string, string> = {
    beginner: 'bg-green-100 text-green-700',
    intermediate: 'bg-yellow-100 text-yellow-700',
    advanced: 'bg-red-100 text-red-700',
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <BookOpen className="text-orange-500" size={32} />
            Typing Tutorial
          </h1>
          <p className="text-gray-500 mt-1">
            Lesson {lessonIndex + 1} of {lessons.length}
          </p>
        </div>
        <LanguageSelector />
      </div>

      {/* Lesson Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 space-y-6">
        {/* Lesson meta */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{currentLesson.title}</h2>
            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${levelColors[currentLesson.level]}`}>
              {currentLesson.level}
            </span>
          </div>
          <div className="text-sm text-gray-500">
            Accuracy: <span className="font-bold text-gray-800">{stats.accuracy}%</span>
          </div>
        </div>

        {/* Target text with grapheme highlighting */}
        <div
          className={`text-3xl leading-loose p-6 bg-orange-50 rounded-xl border-2 border-orange-100 min-h-[80px] ${activeLanguage.fontClass}`}
          style={{ fontFamily: activeLanguage.fontFamily }}
        >
          {targetGraphemes.map((char, i) => (
            <span key={i} className={`${getGraphemeStyle(i)} transition-colors duration-100`}>
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </div>

        {/* Typing input */}
        <div
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          className={`
            w-full min-h-[80px] p-4 text-2xl leading-loose rounded-xl border-2 outline-none
            border-gray-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-100
            bg-white cursor-text ${activeLanguage.fontClass}
          `}
          style={{ fontFamily: activeLanguage.fontFamily }}
          aria-label="Type the text above here"
        >
          {typedText || (
            <span className="text-gray-300 select-none text-xl">
              Click here and start typing…
            </span>
          )}
        </div>

        <p className="text-xs text-gray-400">
          ⌨️ Your keyboard is mapped to {activeLanguage.name} ({activeLanguage.layout.name}) — no OS changes needed
        </p>

        {/* Navigation */}
        <div className="flex items-center gap-4">
          <button
            id="btn-prev-lesson"
            onClick={handlePrev}
            disabled={lessonIndex === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={18} /> Previous
          </button>
          <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange-400 to-red-500 rounded-full transition-all"
              style={{ width: `${((lessonIndex + 1) / lessons.length) * 100}%` }}
            />
          </div>
          <button
            id="btn-next-lesson"
            onClick={handleNext}
            disabled={lessonIndex === lessons.length - 1}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium bg-orange-600 text-white hover:bg-orange-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next <ChevronRight size={18} />
          </button>
        </div>

        <button
          id="btn-reset-lesson"
          onClick={reset}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 transition-colors mx-auto"
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      {/* Tips */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-r-xl">
        <h4 className="font-semibold text-blue-900 mb-2">💡 How to type {activeLanguage.name}</h4>
        <ul className="text-blue-800 text-sm space-y-1">
          <li>• Your physical keyboard is automatically remapped to {activeLanguage.layout.name}</li>
          <li>• Press <kbd className="px-1.5 py-0.5 bg-white rounded border border-blue-300 text-xs font-mono">Shift</kbd> for alternate characters on each key</li>
          <li>• <kbd className="px-1.5 py-0.5 bg-white rounded border border-blue-300 text-xs font-mono">Backspace</kbd> removes one full character (including matras)</li>
          <li>• Look at the keyboard below to see where each character lives</li>
        </ul>
      </div>

      {/* Virtual Keyboard */}
      <VirtualKeyboard
        languageCode={activeLanguage.code}
        highlightKey={activeKey}
        showShift={isShiftActive}
      />
    </div>
  );
}
