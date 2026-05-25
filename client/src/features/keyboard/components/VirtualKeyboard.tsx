import { registry } from '@languages/registry';
import type { KeyDefinition, KeyboardLayout } from '@languages/types';
import type { VirtualKeyboardProps } from '../types/keyboard.types';

// ─────────────────────────────────────────────────────────────────────────────
// VirtualKeyboard — generic, layout-driven visual keyboard
//
// Renders any language keyboard layout from the LanguageRegistry.
// If no layout prop is provided, falls back to Tamil 99 (default language).
//
// Usage:
//   <VirtualKeyboard />                          -- Tamil (default)
//   <VirtualKeyboard layoutId="hindi-inscript" /> -- Hindi InScript
//   <VirtualKeyboard layout={myCustomLayout} />   -- custom layout object
// ─────────────────────────────────────────────────────────────────────────────

interface Props extends Partial<VirtualKeyboardProps> {
  /** Alternative to passing layout directly: resolve from registry by ID */
  layoutId?: string;
  /** ISO language code to resolve from registry (e.g. "hi", "kn") */
  languageCode?: string;
}

function resolveLayout(props: Props): { layout: KeyboardLayout; fontFamily: string } {
  // 1. Explicit layout prop takes priority
  if (props.layout) {
    const lang = registry.get(props.layout.language);
    return { layout: props.layout, fontFamily: props.fontFamily ?? lang?.fontFamily ?? 'system-ui' };
  }
  // 2. Resolve by layout ID
  if (props.layoutId) {
    for (const lang of registry.getAll()) {
      if (lang.layout.id === props.layoutId) {
        return { layout: lang.layout, fontFamily: props.fontFamily ?? lang.fontFamily };
      }
    }
  }
  // 3. Resolve by language code
  if (props.languageCode) {
    const lang = registry.get(props.languageCode);
    if (lang) return { layout: lang.layout, fontFamily: props.fontFamily ?? lang.fontFamily };
  }
  // 4. Default: Tamil
  const tamil = registry.get('ta');
  if (tamil) return { layout: tamil.layout, fontFamily: tamil.fontFamily };
  throw new Error('[VirtualKeyboard] No languages registered. Did you import @languages/index?');
}

// ─── Key Cell ─────────────────────────────────────────────────────────────────

function KeyCell({
  definition,
  isHighlighted,
  showShift,
  fontFamily,
}: {
  definition: KeyDefinition;
  isHighlighted: boolean;
  showShift: boolean;
  fontFamily: string;
}) {
  const displayChar = showShift && definition.shift ? definition.shift : definition.normal;

  return (
    <div
      className={`
        flex flex-col items-center justify-center
        min-w-[3rem] h-14 rounded-lg border-2
        transition-all duration-200 select-none
        ${isHighlighted
          ? 'bg-orange-500 border-orange-600 text-white scale-105 shadow-lg'
          : 'bg-white border-gray-300 text-gray-800 hover:border-orange-300 hover:bg-orange-50'
        }
      `}
    >
      <span className="text-xs uppercase text-gray-400 leading-none">{definition.key}</span>
      <span
        className="text-xl font-semibold leading-tight"
        style={{ fontFamily }}
      >
        {displayChar}
      </span>
      {definition.shift && !showShift && (
        <span className="text-xs leading-none" style={{ fontFamily, color: '#aaa' }}>
          {definition.shift}
        </span>
      )}
    </div>
  );
}

// ─── VirtualKeyboard ──────────────────────────────────────────────────────────

export default function VirtualKeyboard({
  layout: layoutProp,
  layoutId,
  languageCode,
  highlightKey = '',
  showShift = false,
  fontFamily: fontFamilyProp,
}: Props) {
  const { layout, fontFamily } = resolveLayout({
    layout: layoutProp,
    layoutId,
    languageCode,
    fontFamily: fontFamilyProp,
  });

  const renderRow = (row: KeyDefinition[], rowIndex: number) => {
    const offsets = ['ml-0', 'ml-8', 'ml-16'];
    return (
      <div
        key={rowIndex}
        className={`flex justify-center gap-2 ${offsets[rowIndex] ?? ''}`}
      >
        {row.map((keyDef) => {
          const isHighlighted =
            highlightKey?.toLowerCase() === keyDef.key.toLowerCase() ||
            highlightKey === keyDef.normal ||
            (showShift && highlightKey === keyDef.shift);
          return (
            <KeyCell
              key={keyDef.key}
              definition={keyDef}
              isHighlighted={isHighlighted}
              showShift={showShift}
              fontFamily={fontFamily}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="bg-gray-50 p-6 rounded-xl shadow-inner border border-gray-200">
      <div className="max-w-4xl mx-auto space-y-2">
        {layout.rows.map((row, i) => renderRow(row, i))}
        <div className="flex justify-center mt-4">
          <div className="w-64 h-14 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center text-gray-500 font-medium select-none">
            Space Bar
          </div>
        </div>
      </div>
      <div className="text-center mt-4 text-sm text-gray-500">
        {layout.name} Keyboard Layout
      </div>
    </div>
  );
}
