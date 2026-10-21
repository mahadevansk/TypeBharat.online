/**
 * OverlaidHands.tsx
 *
 * Clean visual hand guidance adapter positioned behind/below keycaps
 * without obscuring Tamil glyphs or physical key labels.
 *
 * Powered by open-source vector hand assets (vkeyboardhand, MIT).
 */

import React from 'react';
import type { FingerId } from '../../typing-engine/tamil99/tamil99Constants';
import { VKeyboardHandGuidance } from './VKeyboardHandGuidance';

export interface OverlaidHandsProps {
  highlightKey?: string;
  activeKeys?: string[];
  activeFinger?: FingerId | null;
  requiresShift?: boolean;
  enableAnimation?: boolean;
  accentColor?: 'cyan' | 'orange';
  opacity?: number;
}

export const OverlaidHands: React.FC<OverlaidHandsProps> = ({
  highlightKey = '',
  activeKeys = [],
  activeFinger,
  requiresShift = false,
  enableAnimation = true,
  accentColor = 'cyan',
  opacity = 0.82,
}) => {
  return (
    <VKeyboardHandGuidance
      highlightKey={highlightKey}
      activeKeys={activeKeys}
      activeFinger={activeFinger}
      requiresShift={requiresShift}
      enableAnimation={enableAnimation}
      accentColor={accentColor}
      variant="underlay"
      opacity={opacity}
    />
  );
};

export default OverlaidHands;
