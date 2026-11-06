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
import { useTranslation, type TranslationKey } from '@shared/i18n';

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
  const { t } = useTranslation();
  const activeMeta = activeFinger ? FINGER_COLOR_MAP[activeFinger] : null;
  const localizedFingerName = activeFinger
    ? t(`keyboard.fingers.${activeFinger}` as TranslationKey) || activeMeta?.name
    : '';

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
            {t('keyboard.recommendedFinger')}{' '}
            <span
              className={`font-bold ${
                accentColor === 'cyan' ? 'text-sky-700' : 'text-orange-700'
              }`}
            >
              {localizedFingerName}
            </span>
          </span>
        ) : (
          <span className="text-xs text-slate-400 font-medium">
            {t('keyboard.readyToType')}
          </span>
        )}
      </div>
    </div>
  );
};

export default HandVisualizer;
