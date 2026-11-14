import React from 'react';
import { Settings, Keyboard, Check, X, Eye, EyeOff, Sparkles } from 'lucide-react';
import type { FingerId, KeyDefinition } from '../../typing-engine/tamil99/tamil99Constants';
import {
  TAMIL99_KEY_DEFINITIONS,
  TAMIL99_SHIFT_KEYS,
  FINGER_COLOR_MAP,
} from '../../typing-engine/tamil99/tamil99Constants';
import { OverlaidHands } from './OverlaidHands';
import { Tamil99SvgKeyboard } from './Tamil99SvgKeyboard';

export type HandsDisplayMode = 'behind' | 'off' | 'overlay' | 'below';
export type ActiveKeyColor = 'cyan' | 'orange';
export type KeyboardStyle = 'svg' | 'classic';

export interface VirtualKeyboardProps {
  /** The key to highlight as next expected action. Can be code ('KeyH'), char ('h'), base Tamil ('க'), or shift Tamil ('ஸ') */
  highlightKey?: string;
  /** Active pressed physical key codes */
  activeKeys?: string[];
  /** Whether to show hands guidance */
  showHands?: boolean;
  showShift?: boolean;
  /** Explicit active finger override from guidance */
  activeFinger?: FingerId | null;
  /** Explicit requiresShift override from guidance */
  requiresShift?: boolean;
  /** Custom font family for Tamil glyphs */
  fontFamily?: string;
  className?: string;
  languageCode?: string;
  layout?: unknown;
}

interface SpecialKey {
  code: string;
  label: string;
  widthClass: string;
}

import { readWithFallback } from '@shared/lib/localStorageMigration';
import { useTranslation, type TranslationKey } from '@shared/i18n';

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  highlightKey = '',
  activeKeys = [],
  showHands = true,
  showShift: showShiftProp = false,
  activeFinger: activeFingerProp,
  requiresShift: requiresShiftProp,
  fontFamily = "'Noto Sans Tamil', 'Latha', system-ui",
  className = '',
}) => {
  const { t, language } = useTranslation();
  const isTamilUi = language === 'ta';
  // Settings state (persisted in localStorage with TypeBharat prefix + backward fallback)
  const [handsMode, setHandsMode] = React.useState<HandsDisplayMode>(() => {
    try {
      const saved = readWithFallback('tb_hands_mode', 'ti_hands_mode');
      if (saved === 'off') return 'off';
      if (saved === 'behind' || saved === 'overlay' || saved === 'below') return 'behind';
    } catch {
      /* ignore */
    }
    return 'behind';
  });

  const [handOpacity, setHandOpacity] = React.useState<number>(() => {
    try {
      const saved = readWithFallback('tb_hand_opacity', 'ti_hand_opacity');
      if (saved) return Number(saved);
    } catch {
      /* ignore */
    }
    return 0.82;
  });

  const [enableAnimation, setEnableAnimation] = React.useState<boolean>(() => {
    try {
      const saved = readWithFallback('tb_hand_animation', 'ti_hand_animation');
      if (saved !== null) return saved === 'true';
    } catch {
      /* ignore */
    }
    return true;
  });

  const [showFingerPrompt, setShowFingerPrompt] = React.useState<boolean>(() => {
    try {
      const saved = readWithFallback('tb_show_finger_prompt', 'ti_show_finger_prompt');
      if (saved !== null) return saved === 'true';
    } catch {
      /* ignore */
    }
    return true;
  });

  const [showColorLegend, setShowColorLegend] = React.useState<boolean>(() => {
    try {
      const saved = readWithFallback('tb_show_color_legend', 'ti_show_color_legend');
      if (saved !== null) return saved === 'true';
    } catch {
      /* ignore */
    }
    return false;
  });

  const [keyColor, setKeyColor] = React.useState<ActiveKeyColor>(() => {
    try {
      const saved = readWithFallback('tb_key_color', 'ti_key_color');
      if (saved === 'cyan' || saved === 'orange') return saved;
    } catch {
      /* ignore */
    }
    return 'cyan';
  });

  const [keyboardStyle, setKeyboardStyle] = React.useState<KeyboardStyle>(() => {
    try {
      const saved = readWithFallback('tb_keyboard_style', 'ti_keyboard_style');
      if (saved === 'svg' || saved === 'classic') return saved;
    } catch {
      /* ignore */
    }
    return 'svg';
  });

  const [showSettingsModal, setShowSettingsModal] = React.useState(false);

  // Close settings modal on Escape key
  React.useEffect(() => {
    if (!showSettingsModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSettingsModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showSettingsModal]);

  const saveKeyboardStyle = (style: KeyboardStyle) => {
    setKeyboardStyle(style);
    try {
      localStorage.setItem('tb_keyboard_style', style);
    } catch {
      /* ignore */
    }
  };

  const saveHandsMode = (mode: HandsDisplayMode) => {
    const normalized = mode === 'off' ? 'off' : 'behind';
    setHandsMode(normalized);
    try {
      localStorage.setItem('tb_hands_mode', normalized);
    } catch {
      /* ignore */
    }
  };

  const saveHandOpacity = (op: number) => {
    setHandOpacity(op);
    try {
      localStorage.setItem('tb_hand_opacity', String(op));
    } catch {
      /* ignore */
    }
  };

  const saveEnableAnimation = (anim: boolean) => {
    setEnableAnimation(anim);
    try {
      localStorage.setItem('tb_hand_animation', String(anim));
    } catch {
      /* ignore */
    }
  };

  const saveShowFingerPrompt = (show: boolean) => {
    setShowFingerPrompt(show);
    try {
      localStorage.setItem('tb_show_finger_prompt', String(show));
    } catch {
      /* ignore */
    }
  };

  const saveShowColorLegend = (show: boolean) => {
    setShowColorLegend(show);
    try {
      localStorage.setItem('tb_show_color_legend', String(show));
    } catch {
      /* ignore */
    }
  };

  const saveKeyColor = (color: ActiveKeyColor) => {
    setKeyColor(color);
    try {
      localStorage.setItem('tb_key_color', color);
    } catch {
      /* ignore */
    }
  };

  const isSpaceTarget = highlightKey === ' ' || highlightKey.toLowerCase() === 'space';

  // Identify targeted key definition
  const targetDef = React.useMemo<KeyDefinition | undefined>(() => {
    if (!highlightKey || isSpaceTarget) return undefined;
    const clean = highlightKey.trim();
    if (!clean) return undefined;

    return TAMIL99_KEY_DEFINITIONS.find((k) => {
      return (
        k.code.toLowerCase() === clean.toLowerCase() ||
        k.charKey.toLowerCase() === clean.toLowerCase() ||
        k.base === clean ||
        k.shift === clean
      );
    });
  }, [highlightKey, isSpaceTarget]);

  // Check if Shift is required for target
  const requiresShift = React.useMemo(() => {
    if (requiresShiftProp !== undefined) return requiresShiftProp;
    if (showShiftProp) return true;
    if (!targetDef || !highlightKey) return false;
    if (targetDef.shift === highlightKey) return true;
    if (Object.keys(TAMIL99_SHIFT_KEYS).includes(targetDef.code) && targetDef.shift === highlightKey) {
      return true;
    }
    return false;
  }, [targetDef, highlightKey, requiresShiftProp, showShiftProp]);

  // Derive active finger
  const activeFinger: FingerId | null =
    activeFingerProp !== undefined
      ? activeFingerProp
      : isSpaceTarget
        ? 'thumb'
        : targetDef
          ? targetDef.finger
          : null;

  // Filter keys by row
  const row0 = React.useMemo(() => TAMIL99_KEY_DEFINITIONS.filter((k) => k.row === 0), []);
  const row1 = React.useMemo(() => TAMIL99_KEY_DEFINITIONS.filter((k) => k.row === 1), []);
  const row2 = React.useMemo(() => TAMIL99_KEY_DEFINITIONS.filter((k) => k.row === 2), []);
  const row3 = React.useMemo(() => TAMIL99_KEY_DEFINITIONS.filter((k) => k.row === 3), []);

  // Measure dynamic horizontal position of the targeted key for the light beam
  const keyboardContainerRef = React.useRef<HTMLDivElement>(null);
  const [beamMetrics, setBeamMetrics] = React.useState<{ left: number; width: number } | null>(null);

  React.useEffect(() => {
    const updateBeam = () => {
      if (!keyboardContainerRef.current) return;
      const targetId = isSpaceTarget ? 'key-Space' : targetDef ? `key-${targetDef.code}` : null;
      if (!targetId) {
        setBeamMetrics(null);
        return;
      }

      const keyEl =
        document.getElementById(targetId) ||
        (isSpaceTarget
          ? document.querySelector('[data-key="Space"]')
          : targetDef
            ? document.querySelector(`[data-key="${targetDef.code}"]`)
            : null);
      if (!keyEl) {
        setBeamMetrics(null);
        return;
      }

      const containerRect = keyboardContainerRef.current.getBoundingClientRect();
      const keyRect = keyEl.getBoundingClientRect();

      const left = keyRect.left - containerRect.left;
      const width = keyRect.width;

      setBeamMetrics({ left, width });
    };

    updateBeam();
    window.addEventListener('resize', updateBeam);
    const timer = setTimeout(updateBeam, 60);

    return () => {
      window.removeEventListener('resize', updateBeam);
      clearTimeout(timer);
    };
  }, [targetDef, isSpaceTarget]);

  // Display label for target glyph in the top prompt badge
  const targetDisplayGlyph = isSpaceTarget
    ? t('keyboard.spaceBar')
    : targetDef
      ? requiresShift && targetDef.shift
        ? targetDef.shift
        : targetDef.code === 'KeyF'
          ? '\u25CC\u0BCD'
          : targetDef.base
      : highlightKey;

  // Key styling classes based on active state and color theme
  const getTargetKeyStyle = () => {
    if (keyColor === 'cyan') {
      return 'bg-[#0284c7] border-2 border-[#0369a1] text-white shadow-lg shadow-sky-500/40 scale-105 z-20';
    }
    return 'bg-[#f97316] border-2 border-[#ea580c] text-white shadow-lg shadow-orange-500/40 scale-105 z-20';
  };

  const isLeftHalf = React.useMemo(() => {
    if (!beamMetrics || !keyboardContainerRef.current) return true;
    return beamMetrics.left < keyboardContainerRef.current.clientWidth / 2;
  }, [beamMetrics]);

  const renderKey = (def: KeyDefinition) => {
    const isTarget = targetDef?.code === def.code;
    const isPressed = activeKeys.includes(def.code);

    let displayBase = def.base;
    if (def.code === 'KeyF') {
      displayBase = '\u25CC\u0BCD'; // Dotted circle with virama: ◌்
    }

    return (
      <div
        key={def.code}
        id={`key-${def.code}`}
        className={`
          relative flex flex-col justify-between p-1.5 sm:p-2 rounded-xl select-none
          w-11 sm:w-14 h-14 sm:h-16 flex-1 min-w-[2.6rem] sm:min-w-[3.2rem] transition-all duration-150 z-10
          ${isTarget
            ? getTargetKeyStyle()
            : isPressed
              ? 'bg-[#0284c7] border-2 border-[#0369a1] text-white shadow-inner scale-95 z-20'
              : 'bg-white border border-[#d8e0e8] text-slate-800 shadow-[0_2px_0_#cbd5e1] hover:border-slate-300'
          }
        `}
      >
        {/* Top bar: Physical key identifier (left) and Shift symbol (right) */}
        <div className="flex justify-between items-start w-full leading-none">
          <span
            className={`text-[10px] sm:text-xs font-bold font-sans uppercase ${isTarget || isPressed ? 'text-sky-100' : 'text-slate-400'
              }`}
          >
            {def.charKey}
          </span>
          {def.shift && (
            <span
              className={`text-[11px] sm:text-xs font-bold leading-none ${isTarget || isPressed
                  ? 'text-yellow-200'
                  : 'text-[#ea580c]'
                }`}
              style={{ fontFamily: def.row === 0 ? 'inherit' : fontFamily }}
              title={`Shift + ${def.charKey}`}
            >
              {def.shift}
            </span>
          )}
        </div>

        {/* Center: Large bold Tamil base character */}
        <div className="flex items-center justify-center my-auto">
          <span
            className={`text-lg sm:text-2xl font-bold leading-none ${isTarget || isPressed ? 'text-white' : 'text-slate-900'
              }`}
            style={{ fontFamily: def.row === 0 && def.code !== 'Backquote' ? 'inherit' : fontFamily }}
          >
            {displayBase}
          </span>
        </div>
      </div>
    );
  };

  const renderSpecialKey = (key: SpecialKey) => {
    const isTarget = requiresShift && (key.code === 'ShiftLeft' || key.code === 'ShiftRight');
    const isPressed = activeKeys.includes(key.code);

    return (
      <div
        key={key.code}
        id={`key-${key.code}`}
        className={`
          relative z-10 flex items-center justify-center rounded-xl select-none h-14 sm:h-16
          ${key.widthClass} transition-all duration-150 p-1
          ${isTarget
            ? getTargetKeyStyle()
            : isPressed
              ? 'bg-slate-300 border border-slate-400 text-slate-900 shadow-inner scale-95 z-20'
              : 'bg-[#f1f5f9] border border-[#cbd5e1] text-slate-600 shadow-[0_2px_0_#94a3b8]'
          }
        `}
      >
        <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">{key.label}</span>
      </div>
    );
  };

  return (
    <div className={`flex flex-col items-center w-full ${className}`}>
      {/* ══════════════════════════════════════════════════════════════════
          TOP TARGET PROMPT BANNER & BEAM
          ══════════════════════════════════════════════════════════════════ */}
      <div className="w-full max-w-4xl relative mb-2">
        <div className="w-full h-16 bg-[#e0f2fe]/70 border border-sky-200/80 rounded-2xl flex items-center px-4 overflow-hidden shadow-sm relative">
          {beamMetrics && (
            <div
              className={`absolute flex items-center gap-2.5 transition-all duration-200 ${isLeftHalf ? 'flex-row' : 'flex-row-reverse'
                }`}
              style={{
                left: isLeftHalf
                  ? `${beamMetrics.left}px`
                  : `${beamMetrics.left + beamMetrics.width}px`,
                transform: isLeftHalf ? 'none' : 'translateX(-100%)',
              }}
            >
              {/* Target Key Pill Button */}
              <div
                className={`flex items-center justify-center min-w-[2.8rem] px-3.5 py-1.5 rounded-xl shadow-md border ${keyColor === 'cyan'
                    ? 'bg-[#0284c7] border-sky-400 text-white'
                    : 'bg-[#f97316] border-orange-400 text-white'
                  }`}
              >
                {requiresShift && (
                  <span className="flex items-center gap-1 mr-2 px-2 py-0.5 rounded-lg bg-orange-600/90 border border-orange-400 text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase text-white shadow-sm">
                    <span>{targetDef?.finger.startsWith('left') ? 'Right Shift' : 'Left Shift'}</span>
                    <span>+</span>
                  </span>
                )}
                <span className="text-xl font-bold font-tamil leading-none">
                  {targetDisplayGlyph}
                </span>
                {targetDef?.charKey && !isSpaceTarget && (
                  <span className="text-xs uppercase font-mono font-bold ml-1.5 opacity-90">
                    ({targetDef.charKey})
                  </span>
                )}
              </div>

              {/* Speech Bubble Badge with Arrow: "Start Typing!" or Dual Shift Instruction */}
              <div
                className={`relative flex items-center px-4 py-2 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md whitespace-nowrap ${requiresShift
                    ? 'bg-gradient-to-r from-orange-600 to-amber-600 border border-orange-400'
                    : keyColor === 'cyan'
                      ? 'bg-[#0284c7]'
                      : 'bg-[#f97316]'
                  }`}
              >
                {/* Speech bubble pointer arrow */}
                <div
                  className={`absolute top-1/2 -translate-y-1/2 w-0 h-0 border-y-4 border-y-transparent ${isLeftHalf
                      ? '-left-1.5 border-r-[6px]'
                      : '-right-1.5 border-l-[6px]'
                    }`}
                  style={
                    isLeftHalf
                      ? { borderRightColor: requiresShift ? '#ea580c' : keyColor === 'cyan' ? '#0284c7' : '#f97316' }
                      : { borderLeftColor: requiresShift ? '#ea580c' : keyColor === 'cyan' ? '#0284c7' : '#f97316' }
                  }
                />
                {requiresShift ? (
                  <div className="flex items-center gap-1.5">
                    <span>
                      {targetDef?.finger.startsWith('left') ? 'வலது Shift' : 'இடது Shift'} + {targetDisplayGlyph} ஐ அழுத்தவும்
                    </span>
                    <span className="text-[11px] opacity-90 font-mono hidden sm:inline">
                      (Hold {targetDef?.finger.startsWith('left') ? 'Right Shift' : 'Left Shift'} + Press {targetDef?.charKey.toUpperCase()})
                    </span>
                  </div>
                ) : (
                  <span>Start Typing! (தட்டச்சு செய்க!)</span>
                )}
              </div>
            </div>
          )}

          {!beamMetrics && (
            <div className="flex items-center justify-center w-full text-xs font-semibold text-sky-800">
              <span>{isTamilUi ? 'விசைப்பலகையைத் தொடங்கி தட்டச்சு செய்யவும்' : 'Press the highlighted key to begin'}</span>
            </div>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          KEYBOARD CHASSIS CONTAINER
          ══════════════════════════════════════════════════════════════════ */}
      <div
        ref={keyboardContainerRef}
        className="relative w-full max-w-4xl p-5 sm:p-7 bg-[#dbe1e8] rounded-[28px] border border-[#c5cdd8] shadow-xl overflow-hidden"
      >
        {/* Top Keyboard Header & Settings Bar */}
        <div className="flex justify-between items-center mb-3 px-1 relative z-10">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold text-slate-700 text-xs sm:text-sm">
              தமிழ்99 (Tamil99 INFITT Standard)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Keyboard Style Toggle */}
            <button
              type="button"
              onClick={() => {
                const nextStyle: KeyboardStyle = keyboardStyle === 'svg' ? 'classic' : 'svg';
                saveKeyboardStyle(nextStyle);
              }}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-white/80 hover:bg-white text-slate-700 text-xs font-medium rounded-lg border border-slate-300 shadow-sm transition-all"
              title="Toggle Keyboard Style (Rainbow Vector / Classic Tiles)"
            >
              <span>{keyboardStyle === 'svg' ? '🌈 Vector' : '⌨️ Classic'}</span>
            </button>

            {/* Quick Hands Mode Toggle (Behind the keys / Off) */}
            <button
              type="button"
              onClick={() => {
                const nextMode: HandsDisplayMode = handsMode === 'off' ? 'behind' : 'off';
                saveHandsMode(nextMode);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-white/80 hover:bg-white text-slate-700 text-xs font-medium rounded-lg border border-slate-300 shadow-sm transition-all"
              title="Toggle hand guidance (Behind the keys / Off)"
            >
              {handsMode === 'off' ? <EyeOff size={13} className="text-slate-400" /> : <Eye size={13} className="text-sky-600" />}
              <span className="hidden sm:inline">{isTamilUi ? 'கைகள்:' : 'Hands:'}</span>
              <span className="font-bold text-slate-800">
                {handsMode === 'off' ? t('keyboard.off') : t('keyboard.behindKeys')}
              </span>
            </button>

            {/* Keyboard Settings Button */}
            <button
              type="button"
              onClick={() => setShowSettingsModal((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1 bg-white/80 hover:bg-white text-slate-700 text-xs font-bold rounded-lg border border-slate-300 shadow-sm transition-all"
              title="Configure keyboard display and hand visualizer"
            >
              <Settings size={13} className="text-slate-500" />
              <span>{t('keyboard.settingsTitle')}</span>
              <Keyboard size={13} className="text-slate-500" />
            </button>
          </div>
        </div>

        {/* Vertical Light Highlight Beam (Projects through target key column) */}
        {beamMetrics && (
          <div
            className="absolute top-0 bottom-0 pointer-events-none bg-sky-400/20 border-x border-sky-400/35 transition-all duration-200 z-10"
            style={{
              left: `${beamMetrics.left}px`,
              width: `${beamMetrics.width}px`,
            }}
          />
        )}

        {/* Keyboard Body: Rainbow SVG Vector (Open Source Geometry) or Classic HTML Tiles */}
        {keyboardStyle === 'svg' ? (
          <Tamil99SvgKeyboard
            highlightKey={highlightKey}
            activeKeys={activeKeys}
            requiresShift={requiresShift}
            activeFinger={activeFinger}
            showHands={showHands}
            handsMode={handsMode}
            enableAnimation={enableAnimation}
            accentColor={keyColor}
          />
        ) : (
          <>
            {/* 5-Row Keycaps Grid */}
            <div className="flex flex-col gap-2 relative z-10">
              {/* Row 0: `~, 1-0, -, =, BACKSPACE */}
              <div className="flex justify-center gap-1.5 sm:gap-2 w-full">
                {row0.map(renderKey)}
                {renderSpecialKey({
                  code: 'Backspace',
                  label: 'BACKSPACE',
                  widthClass: 'w-24 sm:w-28 flex-[1.4]',
                })}
              </div>

              {/* Row 1: TAB, QWERTY, [, ], \ */}
              <div className="flex justify-center gap-1.5 sm:gap-2 w-full">
                {renderSpecialKey({
                  code: 'Tab',
                  label: 'TAB',
                  widthClass: 'w-16 sm:w-20 flex-[1.2]',
                })}
                {row1.map(renderKey)}
              </div>

              {/* Row 2: CAPS, ASDFGHJKL;', ENTER */}
              <div className="flex justify-center gap-1.5 sm:gap-2 w-full">
                {renderSpecialKey({
                  code: 'CapsLock',
                  label: 'CAPS',
                  widthClass: 'w-18 sm:w-24 flex-[1.5]',
                })}
                {row2.map(renderKey)}
                {renderSpecialKey({
                  code: 'Enter',
                  label: 'ENTER',
                  widthClass: 'w-20 sm:w-28 flex-[1.8]',
                })}
              </div>

              {/* Row 3: SHIFT (left), ZXCVBNM,./, SHIFT (right) */}
              <div className="flex justify-center gap-1.5 sm:gap-2 w-full">
                {renderSpecialKey({
                  code: 'ShiftLeft',
                  label: 'SHIFT',
                  widthClass: 'w-24 sm:w-32 flex-[2.2]',
                })}
                {row3.map(renderKey)}
                {renderSpecialKey({
                  code: 'ShiftRight',
                  label: 'SHIFT',
                  widthClass: 'w-24 sm:w-32 flex-[2.2]',
                })}
              </div>

              {/* Row 4: Controls (Ctrl, Alt, Space Bar, Alt, Ctrl) */}
              <div className="flex justify-center items-center gap-2 sm:gap-3 w-full mt-1">
                <span className="text-xs sm:text-sm font-semibold text-slate-400 select-none px-1">Ctrl</span>
                <span className="text-xs sm:text-sm font-semibold text-slate-400 select-none px-1">Alt</span>
                <div
                  id="key-Space"
                  className={`
                    h-12 sm:h-14 flex-1 max-w-xl mx-2 sm:mx-3 rounded-xl border flex items-center justify-center select-none transition-all z-10
                    ${isSpaceTarget
                      ? getTargetKeyStyle()
                      : activeKeys.includes('Space')
                        ? 'bg-[#0284c7] border-2 border-[#0369a1] text-white shadow-inner scale-98 z-20'
                        : 'bg-white border-[#d8e0e8] text-slate-600 shadow-[0_2px_0_#cbd5e1] hover:border-slate-300'
                    }
                  `}
                >
                  <span className="font-medium text-xs sm:text-sm">
                    {t('keyboard.spaceBar')}
                  </span>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-400 select-none px-1">Alt</span>
                <span className="text-xs sm:text-sm font-semibold text-slate-400 select-none px-1">Ctrl</span>
              </div>
            </div>

              {/* INTEGRATED HAND GUIDANCE (Behind the keys for Classic) */ }
            {showHands && handsMode !== 'off' && (
              <OverlaidHands
                highlightKey={highlightKey}
                activeKeys={activeKeys}
                activeFinger={activeFinger}
                requiresShift={requiresShift}
                enableAnimation={enableAnimation}
                accentColor={keyColor}
                opacity={handOpacity}
              />
            )}
          </>
        )}

        {/* Keyboard Chassis Legend Footer */}
        <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 mt-4 pt-3 border-t border-slate-300/80 px-1 gap-2 relative z-10">
          <div className="flex items-center gap-4 font-medium">
            <span className="flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded-full ${keyColor === 'cyan' ? 'bg-[#0284c7]' : 'bg-[#f97316]'}`} />
              {t('keyboard.nextKey')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#ea580c]" />
              {t('keyboard.shiftRequired')}
            </span>
          </div>

          <div className="text-[11px] text-slate-500 font-medium">
            {handsMode === 'off' ? t('keyboard.handsModeOff') : t('keyboard.handsModeBehind')}
          </div>
        </div>

        {/* Optional Finger Hint Prompt Bar (Rule 7) */}
        {showFingerPrompt && activeFinger && (
          <div className="mt-2 py-1.5 px-3 bg-white/70 backdrop-blur-sm rounded-xl border border-slate-200/80 flex items-center justify-between text-xs text-slate-700 relative z-10">
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${keyColor === 'cyan' ? 'bg-sky-500' : 'bg-orange-500'
                  }`}
              />
              <span className="font-semibold text-slate-600">{t('keyboard.recommendedFinger')}</span>
              {requiresShift ? (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-100 border border-orange-300 text-orange-800 font-bold">
                    <span>{targetDef?.finger.startsWith('left') ? t('keyboard.rightPinky') : t('keyboard.leftPinky')}</span>
                    <span className="text-[10px] bg-orange-200 px-1 rounded">Shift</span>
                  </span>
                  <span className="text-slate-400 font-bold">+</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-100 border border-sky-300 text-sky-800 font-bold">
                    <span>{t(`keyboard.fingers.${activeFinger}` as TranslationKey) || FINGER_COLOR_MAP[activeFinger]?.name || activeFinger}</span>
                    <span className="text-[10px] bg-sky-200 px-1 rounded">{targetDef?.charKey.toUpperCase()}</span>
                  </span>
                </div>
              ) : (
                <span className="font-bold text-slate-900">
                  {t(`keyboard.fingers.${activeFinger}` as TranslationKey) || FINGER_COLOR_MAP[activeFinger]?.name || activeFinger}
                </span>
              )}
            </div>
            {targetDef && !requiresShift && (
              <span className="text-[11px] text-slate-500">
                {t('keyboard.forChar', { char: targetDef.charKey.toUpperCase() })}
              </span>
            )}
          </div>
        )}

        {/* Optional 10-Finger Placement Color Legend (Rule 7) */}
        {showColorLegend && (
          <div className="mt-3 pt-3 border-t border-slate-200/80 relative z-10">
            <div className="text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wider">
              {t('keyboard.fingerZonesLegend')}
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-9 gap-1.5 text-[10px]">
              {(
                [
                  'left-pinky',
                  'left-ring',
                  'left-middle',
                  'left-index',
                  'thumb',
                  'right-index',
                  'right-middle',
                  'right-ring',
                  'right-pinky',
                ] as FingerId[]
              ).map((f) => {
                const meta = FINGER_COLOR_MAP[f];
                const isActive = activeFinger === f;
                return (
                  <div
                    key={f}
                    className={`flex flex-col items-center p-1 rounded-lg border text-center transition-all ${meta.bg
                      } ${meta.border} ${isActive ? 'ring-2 ring-sky-500 font-bold scale-105' : 'opacity-85'
                      }`}
                  >
                    <span className={`leading-tight ${meta.text}`}>
                      {t(`keyboard.fingers.${f}` as TranslationKey) || meta.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            KEYBOARD SETTINGS MODAL / POPOVER
            ══════════════════════════════════════════════════════════════════ */}
        {showSettingsModal && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
                onClick={() => setShowSettingsModal(false)}
                role="dialog"
                aria-modal="true"
                aria-label={t('keyboard.settingsTitle')}
              >
                <div
                  className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 max-w-md w-full space-y-5 my-auto max-h-[90vh] overflow-y-auto relative animate-in fade-in zoom-in-95 duration-150"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <Settings size={18} className="text-sky-600" />
                      <h3 className="font-bold text-slate-800 text-base">{t('keyboard.settingsTitle')}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSettingsModal(false)}
                      className="px-2.5 py-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                      aria-label={isTamilUi ? 'மூடு' : 'Close'}
                      title={isTamilUi ? 'மூடு' : 'Close'}
                    >
                      <span>{isTamilUi ? 'மூடு' : 'Close'}</span>
                      <X size={16} />
                    </button>
                  </div>

                  {/* Setting 0: Keyboard Style */}
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                      {t('keyboard.settingsStyle')}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => saveKeyboardStyle('svg')}
                        className={`flex flex-col items-center p-3 rounded-xl border text-xs font-bold transition-all ${keyboardStyle === 'svg'
                            ? 'border-sky-500 bg-sky-50 text-sky-700 shadow-sm'
                            : 'border-slate-200 hover:border-slate-300 text-slate-600'
                          }`}
                      >
                        <span>{t('keyboard.rainbowVector')}</span>
                        <span className="text-[10px] text-sky-600 font-normal mt-0.5">{t('keyboard.rainbowVectorSub')}</span>
                        {keyboardStyle === 'svg' && <Check size={14} className="mt-1 text-sky-600" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => saveKeyboardStyle('classic')}
                        className={`flex flex-col items-center p-3 rounded-xl border text-xs font-bold transition-all ${keyboardStyle === 'classic'
                            ? 'border-sky-500 bg-sky-50 text-sky-700 shadow-sm'
                            : 'border-slate-200 hover:border-slate-300 text-slate-600'
                          }`}
                      >
                        <span>{t('keyboard.classicTiles')}</span>
                        <span className="text-[10px] text-slate-500 font-normal mt-0.5">{t('keyboard.classicTilesSub')}</span>
                        {keyboardStyle === 'classic' && <Check size={14} className="mt-1 text-sky-600" />}
                      </button>
                    </div>
                  </div>

                  {/* Setting 1: Hands Display Mode (Behind the keys / Off) */}
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                      {t('keyboard.handsDisplayMode')}
                    </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => saveHandsMode('behind')}
                          className={`flex flex-col items-center p-3 rounded-xl border text-xs font-bold transition-all ${
                            handsMode !== 'off'
                              ? 'border-sky-500 bg-sky-50 text-sky-700 shadow-sm'
                              : 'border-slate-200 hover:border-slate-300 text-slate-600'
                          }`}
                        >
                          <span>{t('keyboard.behindKeys')}</span>
                          <span className="text-[10px] text-sky-600 font-normal mt-0.5">{t('keyboard.behindKeysSub')}</span>
                          {handsMode !== 'off' && <Check size={14} className="mt-1 text-sky-600" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => saveHandsMode('off')}
                          className={`flex flex-col items-center p-3 rounded-xl border text-xs font-bold transition-all ${
                            handsMode === 'off'
                              ? 'border-sky-500 bg-sky-50 text-sky-700 shadow-sm'
                              : 'border-slate-200 hover:border-slate-300 text-slate-600'
                          }`}
                        >
                        <span>{t('keyboard.off')}</span>
                        <span className="text-[10px] text-slate-500 font-normal mt-0.5">{t('keyboard.offSub')}</span>
                        {handsMode === 'off' && <Check size={14} className="mt-1 text-sky-600" />}
                      </button>
                    </div>
                  </div>

                  {/* Setting 2: Hand Animation */}
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                      {t('keyboard.handAnimation')}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => saveEnableAnimation(true)}
                        className={`flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all ${enableAnimation
                            ? 'border-sky-500 bg-sky-50 text-sky-800 shadow-sm'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <Sparkles size={14} className="text-sky-600" />
                          <span>{t('keyboard.smooth')}</span>
                        </div>
                        {enableAnimation && <Check size={14} className="text-sky-600" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => saveEnableAnimation(false)}
                        className={`flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all ${!enableAnimation
                            ? 'border-sky-500 bg-sky-50 text-sky-800 shadow-sm'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                      >
                        <span>{t('keyboard.instant')}</span>
                        {!enableAnimation && <Check size={14} className="text-sky-600" />}
                      </button>
                    </div>
                  </div>

                    {/* Setting 3: Hand Opacity (when behind keys) */ }
              {handsMode !== 'off' && (
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                          {t('keyboard.handOpacity')}
                        </label>
                        <span className="text-xs font-bold text-sky-600">{Math.round(handOpacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.3"
                        max="1.0"
                        step="0.05"
                        value={handOpacity}
                        onChange={(e) => saveHandOpacity(parseFloat(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                        <span>{t('keyboard.subtle')}</span>
                        <span>{t('keyboard.balanced')}</span>
                        <span>{t('keyboard.solid')}</span>
                      </div>
                    </div>
                  )}

                  {/* Setting 4: Toggle Finger Prompt & Color Legend */}
                  <div className="space-y-2 pt-1 border-t border-slate-100">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      {t('keyboard.additionalGuidance')}
                    </label>

                    <label className="flex items-center justify-between p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                      <span className="text-xs font-medium text-slate-700">{t('keyboard.fingerHintBar')}</span>
                      <input
                        type="checkbox"
                        checked={showFingerPrompt}
                        onChange={(e) => saveShowFingerPrompt(e.target.checked)}
                        className="rounded text-sky-600 focus:ring-sky-500 w-4 h-4"
                      />
                    </label>

                    <label className="flex items-center justify-between p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                      <span className="text-xs font-medium text-slate-700">{t('keyboard.fingerZonesLegend')}</span>
                      <input
                        type="checkbox"
                        checked={showColorLegend}
                        onChange={(e) => saveShowColorLegend(e.target.checked)}
                        className="rounded text-sky-600 focus:ring-sky-500 w-4 h-4"
                      />
                    </label>
                  </div>

                  {/* Setting 5: Active Key Theme */}
                  <div className="pt-1 border-t border-slate-100">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                      {t('keyboard.activeKeyTheme')}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => saveKeyColor('cyan')}
                        className={`flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all ${keyColor === 'cyan'
                            ? 'border-sky-500 bg-sky-50 text-sky-800 shadow-sm'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 rounded-full bg-[#0284c7] shadow-sm" />
                          <span>Sky Blue</span>
                        </div>
                        {keyColor === 'cyan' && <Check size={14} className="text-sky-600" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => saveKeyColor('orange')}
                        className={`flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all ${keyColor === 'orange'
                            ? 'border-orange-500 bg-orange-50 text-orange-800 shadow-sm'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 rounded-full bg-[#f97316] shadow-sm" />
                          <span>Warm Orange</span>
                        </div>
                        {keyColor === 'orange' && <Check size={14} className="text-orange-600" />}
                      </button>
                    </div>
                  </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-400">
                        {isTamilUi ? 'விசை Esc அழுத்தி மூடலாம்' : 'Press Esc or click outside to close'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowSettingsModal(false)}
                        className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 active:scale-95 transition"
                      >
                        {isTamilUi ? 'முடிந்தது' : 'Done'}
                      </button>
                    </div>
                  </div>
                </div>
        )}
              </div>
            </div>
            );
};

            export default VirtualKeyboard;
