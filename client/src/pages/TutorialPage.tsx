import { useState } from 'react';
import { practiceTexts } from '@languages/tamil/tamilKeyboard';
import VirtualKeyboard from '@features/keyboard/components/VirtualKeyboard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function TypingTutorial() {
  const [currentLevel, setCurrentLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [currentTextIndex, setCurrentTextIndex] = useState(0);

  const filteredTexts = practiceTexts.filter(t => t.level === currentLevel);
  const currentText = filteredTexts[currentTextIndex] || filteredTexts[0];

  const handleNext = () => {
    if (currentTextIndex < filteredTexts.length - 1) {
      setCurrentTextIndex(currentTextIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentTextIndex > 0) {
      setCurrentTextIndex(currentTextIndex - 1);
    }
  };

  const handleLevelChange = (level: 'beginner' | 'intermediate' | 'advanced') => {
    setCurrentLevel(level);
    setCurrentTextIndex(0);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Tamil Typing Tutorial</h2>
        <p className="text-gray-600">Learn to type Tamil using the 99 keyboard layout</p>
      </div>

      <div className="flex justify-center gap-4">
        {(['beginner', 'intermediate', 'advanced'] as const).map((level) => (
          <button
            key={level}
            onClick={() => handleLevelChange(level)}
            className={`
              px-6 py-2 rounded-lg font-medium capitalize transition-all
              ${currentLevel === level
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-blue-400'
              }
            `}
          >
            {level}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handlePrev}
            disabled={currentTextIndex === 0}
            className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={24} />
          </button>

          <div className="text-center flex-1">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">{currentText.title}</h3>
            <div className="text-3xl font-tamil bg-gray-50 p-6 rounded-lg border-2 border-gray-200">
              {currentText.text}
            </div>
          </div>

          <button
            onClick={handleNext}
            disabled={currentTextIndex === filteredTexts.length - 1}
            className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        <div className="text-center text-sm text-gray-500 mb-6">
          Lesson {currentTextIndex + 1} of {filteredTexts.length}
        </div>
      </div>

      <VirtualKeyboard languageCode="ta" />

      <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-r-lg">
        <h4 className="font-semibold text-blue-900 mb-2">💡 Tips:</h4>
        <ul className="text-blue-800 space-y-1 text-sm">
          <li>• Start with vowels and basic consonants</li>
          <li>• Practice each lesson multiple times for better retention</li>
          <li>• Hold Shift key for alternative characters</li>
          <li>• Focus on accuracy first, then build up speed</li>
        </ul>
      </div>
    </div>
  );
}
