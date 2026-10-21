/**
 * VKeyboardHandGuidance.tsx
 *
 * Integrated Open-Source Hand Guidance component for TypeIndia.io Tamil99.
 * Adapted from vkeyboardhand (MIT License by ayuday).
 *
 * Capabilities:
 * - Reuses SVG hand gesture vector diagrams (hand.svg) with 45+ distinct finger poses.
 * - Event-driven, lifecycle-safe React integration (useRef, useEffect, clean teardown).
 * - Fully synchronized with Tamil99 physical key mapping and multi-stroke composition.
 * - Supports both 'underlay' (behind keycaps, zero occlusion of Tamil glyphs) and
 *   'standalone' (dedicated guidance card below keyboard).
 * - Dual-hand coordination for Shifted keys (opposite hand pinky on Shift).
 * - Accessible, responsive, with optional smooth transitions or reduced motion.
 */

import React, { useEffect, useRef, useMemo } from 'react';
import type { FingerId } from '../../typing-engine/tamil99/tamil99Constants';
import {
  resolveGesturesForKeystroke,
  getPhysicalKeyMapping,
  type HandGestureId,
} from '../../typing-engine/tamil99/fingerMapping';
import handSvgRaw from '../assets/hand.svg?raw';

export interface VKeyboardHandGuidanceProps {
  /** The physical key code or Tamil char to guide next (e.g. 'KeyH', 'KeyQ', 'Space') */
  highlightKey?: string;
  /** Active pressed physical key codes from user input */
  activeKeys?: string[];
  /** Explicit active finger override from guidance engine */
  activeFinger?: FingerId | null;
  /** Whether the next stroke requires Shift */
  requiresShift?: boolean;
  /** Whether animations and smooth transitions are enabled */
  enableAnimation?: boolean;
  /** Active theme / key accent color ('cyan' | 'orange') */
  accentColor?: 'cyan' | 'orange';
  /** Mode: 'underlay' (behind keycaps) | 'standalone' (card below keyboard) */
  variant?: 'underlay' | 'standalone';
  /** Opacity for the hand illustration */
  opacity?: number;
  className?: string;
}

export const VKeyboardHandGuidance: React.FC<VKeyboardHandGuidanceProps> = ({
  highlightKey = '',
  activeKeys = [],
  activeFinger: activeFingerProp,
  requiresShift = false,
  enableAnimation = true,
  accentColor = 'cyan',
  variant = 'underlay',
  opacity = 0.85,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const handGroupsRef = useRef<Record<string, SVGGElement>>({});
  const isMountedRef = useRef(false);

  // Determine active keystroke to visualize
  // Priority: 1. Currently pressed physical key by user
  //           2. Next expected keystroke from lesson engine
  const activeInputKey = useMemo(() => {
    if (activeKeys.length > 0) {
      // Find the most recent non-shift physical key pressed, or shift itself
      const nonShift = activeKeys.filter((k) => k !== 'ShiftLeft' && k !== 'ShiftRight');
      if (nonShift.length > 0) return nonShift[nonShift.length - 1];
      return activeKeys[activeKeys.length - 1];
    }
    return highlightKey;
  }, [activeKeys, highlightKey]);

  // Resolve target gestures
  const gestures = useMemo(() => {
    if (!activeInputKey) {
      return {
        leftGesture: 'hand-neutral-left' as HandGestureId,
        rightGesture: 'hand-neutral-right' as HandGestureId,
        activeFinger: activeFingerProp ?? ('thumb' as FingerId),
        requiresShift: false,
      };
    }

    const mapping = getPhysicalKeyMapping(activeInputKey);
    const effectiveShift = requiresShift || (activeKeys.includes('ShiftLeft') || activeKeys.includes('ShiftRight'));
    const resolved = resolveGesturesForKeystroke(mapping ? mapping.code : activeInputKey, effectiveShift);
    if (activeFingerProp) {
      resolved.activeFinger = activeFingerProp;
    }
    return resolved;
  }, [activeInputKey, requiresShift, activeKeys, activeFingerProp]);

  // One-time SVG Mount & Scope Initialization
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    isMountedRef.current = true;

    // Parse hand.svg cleanly
    const parser = new DOMParser();
    const doc = parser.parseFromString(handSvgRaw, 'image/svg+xml');
    const svgElement = doc.documentElement as unknown as SVGSVGElement;

    if (!svgElement || svgElement.tagName.toLowerCase() !== 'svg') {
      console.error('[VKeyboardHandGuidance] Failed to parse hand SVG');
      return;
    }

    // Set responsive SVG attributes
    svgElement.setAttribute('width', '100%');
    svgElement.setAttribute('height', '100%');
    svgElement.setAttribute('preserveAspectRatio', 'xMidYMax meet');
    svgElement.setAttribute('aria-hidden', 'true');
    svgElement.classList.add('vkh-injected-svg');

    // Index all hand gesture groups
    const groups: Record<string, SVGGElement> = {};
    const groupElements = svgElement.querySelectorAll('g[id]');
    groupElements.forEach((el) => {
      const g = el as SVGGElement;
      groups[g.id] = g;
      // Initialize to hidden
      g.style.display = 'none';
      g.classList.add('st0');
    });

    handGroupsRef.current = groups;

    // Clear previous children and mount
    container.innerHTML = '';
    container.appendChild(svgElement);

    return () => {
      isMountedRef.current = false;
      handGroupsRef.current = {};
      if (container) {
        container.innerHTML = '';
      }
    };
  }, []);

  // Update visible hand gesture groups whenever gestures, animation, or accentColor change
  useEffect(() => {
    const groups = handGroupsRef.current;
    if (!groups || Object.keys(groups).length === 0) return;

    const { leftGesture, rightGesture } = gestures;
    const activeGroupIds = new Set<string>();

    if (leftGesture && groups[leftGesture]) activeGroupIds.add(leftGesture);
    if (rightGesture && groups[rightGesture]) activeGroupIds.add(rightGesture);

    // If a hand gesture is neutral, ensure the neutral group is displayed
    if (!leftGesture || leftGesture === 'hand-neutral-left') {
      activeGroupIds.add('hand-neutral-left');
    }
    if (!rightGesture || rightGesture === 'hand-neutral-right') {
      activeGroupIds.add('hand-neutral-right');
    }

    // Apply display state to all indexed groups
    Object.entries(groups).forEach(([id, g]) => {
      const shouldShow = activeGroupIds.has(id);
      if (shouldShow) {
        g.style.display = 'inline';
        g.classList.remove('st0');
        g.classList.add('vkh-show');
      } else {
        g.style.display = 'none';
        g.classList.add('st0');
        g.classList.remove('vkh-show');
      }

      if (!enableAnimation) {
        g.style.transition = 'none';
      } else {
        g.style.transition = 'opacity 140ms ease-out, transform 140ms ease-out';
      }
    });
  }, [gestures, enableAnimation]);

  // Color theming tokens
  const accentHex = accentColor === 'cyan' ? '#0284c7' : '#ea580c';
  const glowFilter =
    accentColor === 'cyan'
      ? 'drop-shadow(0 0 8px rgba(2, 132, 199, 0.8))'
      : 'drop-shadow(0 0 8px rgba(234, 88, 12, 0.8))';

  if (variant === 'standalone') {
    return (
      <div
        className={`w-full max-w-xl mx-auto flex flex-col items-center p-5 bg-white rounded-3xl border border-slate-200/90 shadow-sm transition-all select-none ${className}`}
      >
        <div className="w-full h-64 sm:h-72 relative flex items-center justify-center overflow-hidden">
          <style>{`
            .vkh-standalone-container .st1 {
              fill: #f8fafc;
              opacity: 0.92;
            }
            .vkh-standalone-container .st2 {
              stroke: #475569;
              stroke-width: 2.2;
            }
            .vkh-standalone-container .st4 {
              fill: #94a3b8;
            }
            .vkh-standalone-container .st5 {
              stroke: ${accentHex} !important;
              stroke-width: 5 !important;
              stroke-linecap: round !important;
              filter: ${glowFilter} !important;
            }
          `}</style>
          <div
            ref={containerRef}
            className="vkh-standalone-container w-full h-full flex items-center justify-center transition-opacity duration-200"
            style={{ opacity }}
          />
        </div>
      </div>
    );
  }

  // Underlay mode: Sits cleanly behind the keycaps (z-0), aligned with Home Row
  return (
    <div
      className={`absolute inset-0 pointer-events-none z-0 flex justify-center items-center overflow-hidden select-none transition-opacity duration-300 ${className}`}
      style={{ opacity }}
      aria-hidden="true"
    >
      <style>{`
        .vkh-underlay-container .st1 {
          fill: #f8fafc;
          opacity: 0.88;
        }
        .vkh-underlay-container .st2 {
          stroke: #475569;
          stroke-width: 2;
        }
        .vkh-underlay-container .st4 {
          fill: #94a3b8;
        }
        .vkh-underlay-container .st5 {
          stroke: ${accentHex} !important;
          stroke-width: 4.8 !important;
          stroke-linecap: round !important;
          filter: ${glowFilter} !important;
        }
      `}</style>
      <div
        ref={containerRef}
        className="vkh-underlay-container w-full max-w-3xl h-[92%] flex items-center justify-center transform -translate-y-3 sm:-translate-y-5 scale-[1.05] sm:scale-[1.1] transition-all"
      />
    </div>
  );
};

export default VKeyboardHandGuidance;
