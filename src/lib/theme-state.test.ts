import { describe, expect, it } from 'vite-plus/test';
import {
  readThemePreference,
  resolveIsDark,
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
  writeThemePreference,
} from './theme-state';

function createMemoryStorage(initialEntries: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initialEntries));

  return {
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
    has(key: string) {
      return store.has(key);
    },
  };
}

describe('theme-state', () => {
  it('uses judex-theme as the unified storage key', () => {
    expect(THEME_STORAGE_KEY).toBe('judex-theme');
  });

  it('defaults to system on null storage, missing key, corrupt values, or SecurityError', () => {
    expect(readThemePreference(null)).toBe('system');
    expect(readThemePreference(createMemoryStorage())).toBe('system');
    expect(readThemePreference(createMemoryStorage({ [THEME_STORAGE_KEY]: 'sepia' }))).toBe(
      'system',
    );
    expect(readThemePreference(createMemoryStorage({ [THEME_STORAGE_KEY]: '{bad-json' }))).toBe(
      'system',
    );

    expect(
      readThemePreference({
        getItem() {
          throw new DOMException('Blocked by sandbox', 'SecurityError');
        },
      }),
    ).toBe('system');
  });

  it('reads valid stored light and dark preferences', () => {
    expect(readThemePreference(createMemoryStorage({ [THEME_STORAGE_KEY]: 'light' }))).toBe(
      'light',
    );

    expect(readThemePreference(createMemoryStorage({ [THEME_STORAGE_KEY]: 'dark' }))).toBe('dark');
  });

  it('removes stored key when writing system and persists light or dark values', () => {
    const storage = createMemoryStorage({ [THEME_STORAGE_KEY]: 'dark' });

    writeThemePreference('system', storage);
    expect(storage.has(THEME_STORAGE_KEY)).toBe(false);

    writeThemePreference('light', storage);
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('light');

    writeThemePreference('dark', storage);
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('tolerates null storage and SecurityError/quota throws on write', () => {
    const throwingStorage = {
      setItem() {
        throw new DOMException('Blocked by sandbox', 'SecurityError');
      },
      removeItem() {
        throw new DOMException('Blocked by sandbox', 'SecurityError');
      },
    };

    expect(() => writeThemePreference('dark', null)).not.toThrow();
    expect(() => writeThemePreference('dark', throwingStorage)).not.toThrow();
    expect(() => writeThemePreference('system', throwingStorage)).not.toThrow();
  });

  it('resolves dark mode state for light, dark, and system', () => {
    expect(resolveIsDark('light', true)).toBe(false);
    expect(resolveIsDark('dark', false)).toBe(true);
    expect(resolveIsDark('system', false)).toBe(false);
    expect(resolveIsDark('system', true)).toBe(true);
  });

  it('provides an anti-FOUC inline script wrapped in try/catch toggling .dark and color-scheme', () => {
    expect(THEME_INIT_SCRIPT).toContain("localStorage.getItem('judex-theme')");
    expect(THEME_INIT_SCRIPT).toContain('try');
    expect(THEME_INIT_SCRIPT).toContain('catch');
    expect(THEME_INIT_SCRIPT).toContain("classList.toggle('dark'");
    expect(THEME_INIT_SCRIPT).toContain('colorScheme');
  });
});
