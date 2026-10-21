/**
 * HandVisualizer.tsx
 *
 * Dedicated standalone hand visualizer card placed below the keyboard.
 * Powered by open-source vector hand gestures (vkeyboardhand, MIT).
 */

import React from 'react';
import type { FingerId } from '../../typing-engine/tamil99/tamil99Constants';
import { FINGER_COLOR_MAP } from '../../typing-engine/tamil99/tamil99Constants';
import { VKeyboardHandGuidance } from './VKeyboardHandGuidance';

export interface HandVisualizerProps {
  activeFinger?: FingerId | null;
  highlightKey?: string;
  activeKeys?: string[];
  requiresShift?: boolean;
  enableAnimation?: boolean;
  accentColor?: 'cyan' | 'orange';
}

export const HandVisualizer: React.FC<HandVisualizerProps> = ({
  activeFinger,
  highlightKey = '',
  activeKeys = [],
  requiresShift = false,
  enableAnimation = true,
  accentColor = 'cyan',
}) => {
  const activeMeta = activeFinger ? FINGER_COLOR_MAP[activeFinger] : null;

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center justify-center p-5 bg-white rounded-3xl border border-slate-200/90 shadow-sm mt-4 select-none">
      {/* Standalone SVG Hands */}
      <VKeyboardHandGuidance
        highlightKey={highlightKey}
        activeKeys={activeKeys}
        activeFinger={activeFinger}
        requiresShift={requiresShift}
        enableAnimation={enableAnimation}
        accentColor={accentColor}
        variant="standalone"
      />

      {/* Active Finger Cue Badge */}
      <div className="mt-3 px-6 py-2 bg-slate-50 border border-slate-200 rounded-full shadow-sm text-center">
        {activeMeta ? (
          <span className="text-xs text-slate-800 font-medium">
            பயன்படுத்த வேண்டிய விரல் (Recommended Finger):{' '}
            <span
              className={`font-bold ${
                accentColor === 'cyan' ? 'text-sky-700' : 'text-orange-700'
              }`}
            >
              {activeMeta.name}
            </span>
          </span>
        ) : (
          <span className="text-xs text-slate-400 font-medium">
            விசையை அழுத்த தயாராக இருங்கள் (Ready to type)
          </span>
        )}
      </div>
    </div>
  );
};

export default HandVisualizer;
