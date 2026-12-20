import { afterEach, describe, expect, it } from 'vite-plus/test';
import { THEME_STORAGE_KEY } from '@/lib/theme-state';
import { initThemeController } from './theme';

interface FakeRadioGroupElement extends HTMLElement {
  value?: string;
  onValueChange?: (value: unknown) => void;
}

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
  };
}

function createFakeMatchMedia(initialDark: boolean) {
  let matches = initialDark;
  const listeners = new Set<(event: { matches: boolean }) => void>();

  const mediaQuery = {
    media: '(prefers-color-scheme: dark)',
    get matches() {
      return matches;
    },
    addEventListener(type: string, listener: (event: { matches: boolean }) => void) {
      if (type === 'change') {
        listeners.add(listener);
      }
    },
    removeEventListener(type: string, listener: (event: { matches: boolean }) => void) {
      if (type === 'change') {
        listeners.delete(listener);
      }
    },
  };

  return {
    matchMedia: () => mediaQuery as unknown as MediaQueryList,
    setDark(nextDark: boolean) {
      matches = nextDark;

      for (const listener of listeners) {
        listener({ matches });
      }
    },
    listenerCount() {
      return listeners.size;
    },
  };
}

function setupThemeDom() {
  document.head.innerHTML =
    '<meta name="color-scheme" content="light dark" /><meta name="theme-color" data-theme-color content="#faf9f6" />';

  document.body.innerHTML = `
    <button type="button" data-theme-trigger></button>
    <div data-theme-radio-group>
      <div data-theme-value="light"></div>
      <div data-theme-value="dark"></div>
      <div data-theme-value="system"></div>
    </div>
  `;

  delete document.documentElement.dataset.theme;

  const trigger = document.querySelector<HTMLButtonElement>('[data-theme-trigger]')!;
  const group = document.querySelector<FakeRadioGroupElement>('[data-theme-radio-group]')!;
  const colorSchemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')!;
  const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[data-theme-color]')!;

  return { trigger, group, colorSchemeMeta, themeColorMeta };
}

const originalMatchMedia = window.matchMedia;

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  delete document.documentElement.dataset.theme;
});

describe('theme controller', () => {
  it('initializes system mode, persists overrides, syncs cross-tab storage, and cleans up listeners', () => {
    const { trigger, group, colorSchemeMeta, themeColorMeta } = setupThemeDom();
    const storage = createMemoryStorage();
    const fakeMedia = createFakeMatchMedia(false);

    window.matchMedia = fakeMedia.matchMedia;

    const cleanup = initThemeController(storage);

    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(trigger.dataset.themeMode).toBe('system');
    expect(group.value).toBe('system');
    expect(colorSchemeMeta.getAttribute('content')).toBe('light dark');
    expect(themeColorMeta.getAttribute('content')).toBe('#faf9f6');

    group.onValueChange?.('dark');

    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(trigger.dataset.themeMode).toBe('dark');
    expect(group.value).toBe('dark');
    expect(colorSchemeMeta.getAttribute('content')).toBe('dark');
    expect(themeColorMeta.getAttribute('content')).toBe('#0f1013');

    storage.removeItem(THEME_STORAGE_KEY);
    window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY }));

    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(colorSchemeMeta.getAttribute('content')).toBe('light dark');
    expect(themeColorMeta.getAttribute('content')).toBe('#faf9f6');
    expect(trigger.dataset.themeMode).toBe('system');
    expect(group.value).toBe('system');

    cleanup();

    storage.setItem(THEME_STORAGE_KEY, 'dark');
    window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY }));

    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(fakeMedia.listenerCount()).toBe(0);
  });

  it('tracks OS prefers-color-scheme changes in system mode without deleting explicit overrides', () => {
    const { group, themeColorMeta } = setupThemeDom();
    const storage = createMemoryStorage();
    const fakeMedia = createFakeMatchMedia(false);

    window.matchMedia = fakeMedia.matchMedia;

    const cleanup = initThemeController(storage);

    expect(themeColorMeta.getAttribute('content')).toBe('#faf9f6');

    fakeMedia.setDark(true);

    expect(themeColorMeta.getAttribute('content')).toBe('#0f1013');
    expect(document.documentElement.dataset.theme).toBeUndefined();

    group.onValueChange?.('light');

    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(themeColorMeta.getAttribute('content')).toBe('#faf9f6');

    fakeMedia.setDark(false);

    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(themeColorMeta.getAttribute('content')).toBe('#faf9f6');

    cleanup();
  });
});
