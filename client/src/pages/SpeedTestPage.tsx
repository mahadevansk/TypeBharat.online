import { useState, useEffect, useRef } from 'react';
import { Timer, RotateCcw, Trophy } from 'lucide-react';
import { speedTestTexts } from '@languages/tamil/tamilKeyboard';
import VirtualKeyboard from '@features/keyboard/components/VirtualKeyboard';
import { useKeyboard } from '@features/keyboard/hooks/useKeyboard';
import { registry } from '@languages/registry';

export default function SpeedTest() {
  const [targetText, setTargetText] = useState('');
  const [typedText, setTypedText] = useState('');
  const [isStarted, setIsStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [errors, setErrors] = useState(0);
  const [currentKeyPress, setCurrentKeyPress] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const tamilLayout = registry.getOrThrow('ta').layout;
  const { currentKey, handleKeyDown: keyboardKeyDown, handleKeyUp } = useKeyboard(tamilLayout);

  useEffect(() => {
    selectRandomText();
  }, []);

  const selectRandomText = () => {
    const randomIndex = Math.floor(Math.random() * speedTestTexts.length);
    setTargetText(speedTestTexts[randomIndex]);
  };

  const handleStart = () => {
    setIsStarted(true);
    setIsFinished(false);
    setTypedText('');
    setErrors(0);
    setStartTime(Date.now());
    setEndTime(null);
    inputRef.current?.focus();
  };

  const handleReset = () => {
    setIsStarted(false);
    setIsFinished(false);
    setTypedText('');
    setStartTime(null);
    setEndTime(null);
    setWpm(0);
    setAccuracy(100);
    setErrors(0);
    selectRandomText();
  };

  const calculateResults = (typed: string, time: number) => {
    const durationMinutes = time / 60000;
    const words = typed.trim().split(/\s+/).length;
    const calculatedWpm = Math.round(words / durationMinutes);

    let errorCount = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] !== targetText[i]) {
        errorCount++;
      }
    }

    const calculatedAccuracy = Math.max(0, Math.round(((typed.length - errorCount) / typed.length) * 100));

    setWpm(calculatedWpm);
    setAccuracy(calculatedAccuracy);
    setErrors(errorCount);

    return { wpm: calculatedWpm, accuracy: calculatedAccuracy };
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!isStarted || isFinished) return;

    const newText = e.target.value;
    setTypedText(newText);

    if (newText.length >= targetText.length) {
      const endTimeMs = Date.now();
      setEndTime(endTimeMs);
      setIsFinished(true);

      const duration = endTimeMs - (startTime || endTimeMs);
      const results = calculateResults(newText, duration);

      // In prototype mode, just log the results
      console.log('Session results:', {
        wpm: results.wpm,
        accuracy: results.accuracy,
        text_typed: newText,
        duration_seconds: Math.round(duration / 1000),
        mode: 'speed_test',
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    setCurrentKeyPress(e.key);
    keyboardKeyDown(e);
    setTimeout(() => setCurrentKeyPress(''), 200);
  };

  const getCharacterStyle = (index: number) => {
    if (index >= typedText.length) {
      return 'text-gray-400';
    }
    return typedText[index] === targetText[index]
      ? 'text-green-600 bg-green-50'
      : 'text-red-600 bg-red-50';
  };

  const elapsedTime = startTime && !isFinished
    ? Math.floor((Date.now() - startTime) / 1000)
    : endTime && startTime
    ? Math.floor((endTime - startTime) / 1000)
    : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Tamil Typing Speed Test</h2>
        <p className="text-gray-600">Test your typing speed and accuracy in Tamil</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="flex items-center justify-center gap-2 text-blue-600 mb-2">
            <Timer size={24} />
            <span className="text-sm font-medium">Time</span>
          </div>
          <div className="text-3xl font-bold text-gray-800">{elapsedTime}s</div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="flex items-center justify-center gap-2 text-green-600 mb-2">
            <Trophy size={24} />
            <span className="text-sm font-medium">WPM</span>
          </div>
          <div className="text-3xl font-bold text-gray-800">{wpm}</div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-sm font-medium text-purple-600 mb-2">Accuracy</div>
          <div className="text-3xl font-bold text-gray-800">{accuracy}%</div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Type this text:</h3>
          <div className="text-2xl font-tamil leading-relaxed p-6 bg-gray-50 rounded-lg border-2 border-gray-200 min-h-[100px]">
            {targetText.split('').map((char, index) => (
              <span key={index} className={getCharacterStyle(index)}>
                {char}
              </span>
            ))}
          </div>
        </div>

        <textarea
          ref={inputRef}
          value={typedText}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          disabled={!isStarted || isFinished}
          className="w-full h-32 p-4 text-xl font-tamil border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none resize-none disabled:bg-gray-100"
          placeholder={isStarted ? 'Start typing...' : 'Click "Start Test" to begin'}
        />

        <div className="flex gap-4 mt-6">
          {!isStarted ? (
            <button
              onClick={handleStart}
              className="flex-1 bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg"
            >
              Start Test
            </button>
          ) : (
            <button
              onClick={handleReset}
              className="flex-1 bg-gray-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw size={20} />
              Reset
            </button>
          )}
        </div>

        {isFinished && (
          <div className="mt-6 p-6 bg-green-50 border-2 border-green-200 rounded-lg">
            <h4 className="text-xl font-bold text-green-800 mb-2">🎉 Test Complete!</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-sm text-green-700">WPM</div>
                <div className="text-2xl font-bold text-green-900">{wpm}</div>
              </div>
              <div>
                <div className="text-sm text-green-700">Accuracy</div>
                <div className="text-2xl font-bold text-green-900">{accuracy}%</div>
              </div>
              <div>
                <div className="text-sm text-green-700">Errors</div>
                <div className="text-2xl font-bold text-green-900">{errors}</div>
              </div>
              <div>
                <div className="text-sm text-green-700">Time</div>
                <div className="text-2xl font-bold text-green-900">{elapsedTime}s</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <VirtualKeyboard languageCode="ta" highlightKey={currentKey || currentKeyPress} />
    </div>
  );
}
