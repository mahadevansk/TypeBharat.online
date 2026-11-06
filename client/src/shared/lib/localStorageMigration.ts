/**
 * localStorageMigration.ts
 *
 * Backward-compatible migration for localStorage keys from
 * the TypeIndia branding to TypeBharat.
 *
 * Rules:
 * - Read existing data from old key when new key is absent.
 * - Migrate value without changing schema.
 * - Preserve all lesson completion, scores, stars, sessions, preferences.
 * - Do not overwrite valid new data with older values.
 * - Handle malformed or unavailable localStorage data safely.
 * - Do not delete legacy keys until migration is verified.
 * - Make migration idempotent.
 */

interface MigrationEntry {
  oldKey: string;
  newKey: string;
}

/**
 * Keys that need backward-compatible migration.
 * The storage identifiers use `ti_` and `typeindia_` prefixes.
 * We keep the same keys to maintain backward compatibility —
 * the data schema is identical. No renaming needed for:
 * - ti_hands_mode, ti_hand_opacity, etc. (short prefixes, not user-visible branding)
 * - anonymous_id (generic)
 *
 * Only keys with explicit "typeindia" in the name need migration:
 */
const MIGRATION_MAP: MigrationEntry[] = [
  { oldKey: 'typeindia_local_sessions', newKey: 'typebharat_local_sessions' },
  { oldKey: 'typeindia_tamil99_progress', newKey: 'typebharat_tamil99_progress' },
  { oldKey: 'typeindia_active_language', newKey: 'typebharat_active_language' },
];

let migrationExecuted = false;

/**
 * Runs the one-time migration. Safe to call multiple times (idempotent).
 * Should be called early in the application lifecycle (e.g., in main.tsx).
 */
export function runLocalStorageMigration(): void {
  if (migrationExecuted) return;
  migrationExecuted = true;

  try {
    for (const { oldKey, newKey } of MIGRATION_MAP) {
      // If new key already has data, skip — don't overwrite
      const newValue = localStorage.getItem(newKey);
      if (newValue !== null) continue;

      // Read from old key
      const oldValue = localStorage.getItem(oldKey);
      if (oldValue === null) continue;

      // Validate JSON if the value looks like JSON
      if (oldValue.startsWith('{') || oldValue.startsWith('[')) {
        try {
          JSON.parse(oldValue); // Just validate, don't modify
        } catch {
          console.warn(`[TypeBharat Migration] Skipping malformed data in '${oldKey}'`);
          continue;
        }
      }

      // Migrate: write to new key
      localStorage.setItem(newKey, oldValue);
      console.info(`[TypeBharat Migration] Migrated '${oldKey}' → '${newKey}'`);
    }
  } catch (err) {
    console.warn('[TypeBharat Migration] Migration failed (localStorage may be unavailable):', err);
  }
}

/**
 * Read a value from the new key first, falling back to the old key.
 * This helper is for modules that directly read localStorage.
 */
export function readWithFallback(newKey: string, oldKey: string): string | null {
  try {
    const newValue = localStorage.getItem(newKey);
    if (newValue !== null) return newValue;
    return localStorage.getItem(oldKey);
  } catch {
    return null;
  }
}
