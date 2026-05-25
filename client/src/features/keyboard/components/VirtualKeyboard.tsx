import { tamilKeyboardLayout99 } from '@languages/tamil/tamilKeyboard';

interface TamilKeyboardProps {
  highlightKey?: string;
  showShift?: boolean;
}

export default function TamilKeyboard({ highlightKey, showShift = false }: TamilKeyboardProps) {
  const renderKey = (keyData: { key: string; tamil: string; shift: string }) => {
    const isHighlighted = highlightKey?.toLowerCase() === keyData.key.toLowerCase();
    const displayChar = showShift && keyData.shift ? keyData.shift : keyData.tamil;

    return (
      <div
        key={keyData.key}
        className={`
          flex flex-col items-center justify-center
          min-w-[3rem] h-14 rounded-lg border-2
          transition-all duration-200
          ${isHighlighted
            ? 'bg-blue-500 border-blue-600 text-white scale-105 shadow-lg'
            : 'bg-white border-gray-300 text-gray-800 hover:border-gray-400'
          }
        `}
      >
        <span className="text-xs uppercase text-gray-500">{keyData.key}</span>
        <span className="text-xl font-semibold">{displayChar}</span>
        {keyData.shift && !showShift && (
          <span className="text-xs text-gray-400">{keyData.shift}</span>
        )}
      </div>
    );
  };

  return (
    <div className="bg-gray-50 p-6 rounded-xl shadow-inner">
      <div className="max-w-4xl mx-auto space-y-2">
        <div className="flex justify-center gap-2">
          {tamilKeyboardLayout99.row1.map(renderKey)}
        </div>
        <div className="flex justify-center gap-2 ml-8">
          {tamilKeyboardLayout99.row2.map(renderKey)}
        </div>
        <div className="flex justify-center gap-2 ml-16">
          {tamilKeyboardLayout99.row3.map(renderKey)}
        </div>
        <div className="flex justify-center mt-4">
          <div className="w-64 h-14 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center text-gray-600 font-medium">
            Space Bar
          </div>
        </div>
      </div>
      <div className="text-center mt-4 text-sm text-gray-600">
        Tamil 99 Keyboard Layout
      </div>
    </div>
  );
}
