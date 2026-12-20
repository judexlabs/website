import '@hamur/ui-web/menu';
import {
  THEME_STORAGE_KEY,
  readThemePreference,
  resolveMetaColorScheme,
  resolveThemeColor,
  writeThemePreference,
  type ThemePreference,
} from '@/lib/theme-state';

interface MenuRadioGroupElement extends HTMLElement {
  value?: string;
  onValueChange?: (value: unknown) => void;
}

interface MenuRadioItemElement extends HTMLElement {
  value?: string;
  closeOnClick?: boolean;
}

type ThemeStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}

function getDefaultStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

type MatchMediaFn = (
  query: string,
) => Pick<MediaQueryList, 'matches' | 'addEventListener' | 'removeEventListener'>;

function getDefaultMatchMedia() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return null;
  }

  return ((query: string) => window.matchMedia(query)) satisfies MatchMediaFn;
}

function updateThemeColorMeta(pref: ThemePreference, prefersDark: boolean) {
  const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[data-theme-color]');

  if (themeColorMeta !== null) {
    themeColorMeta.setAttribute('content', resolveThemeColor(pref, prefersDark));
  }
}

export function applyTheme(
  pref: ThemePreference,
  groups: readonly MenuRadioGroupElement[],
  matchMedia: MatchMediaFn | null = getDefaultMatchMedia(),
) {
  const root = document.documentElement;

  if (pref === 'light' || pref === 'dark') {
    root.dataset.theme = pref;
  } else {
    delete root.dataset.theme;
  }

  const colorSchemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');

  if (colorSchemeMeta !== null) {
    colorSchemeMeta.setAttribute('content', resolveMetaColorScheme(pref));
  }

  const prefersDark = matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;

  updateThemeColorMeta(pref, prefersDark);

  const triggers = document.querySelectorAll<HTMLButtonElement>('[data-theme-trigger]');

  for (const trigger of triggers) {
    trigger.dataset.themeMode = pref;
  }

  for (const group of groups) {
    if (group.value !== pref) {
      group.value = pref;
    }
  }
}

export function initThemeController(
  storage: ThemeStorage | null = getDefaultStorage(),
  matchMedia: MatchMediaFn | null = getDefaultMatchMedia(),
) {
  const groups = Array.from(
    document.querySelectorAll<MenuRadioGroupElement>('[data-theme-radio-group]'),
  );

  const items = document.querySelectorAll<MenuRadioItemElement>('[data-theme-value]');

  for (const item of items) {
    const value = item.dataset.themeValue;

    if (isThemePreference(value)) {
      item.value = value;

      item.closeOnClick = true;
    }
  }

  applyTheme(readThemePreference(storage), groups, matchMedia);

  let syncing = false;

  for (const group of groups) {
    group.onValueChange = (nextValue) => {
      if (syncing || !isThemePreference(nextValue)) {
        return;
      }

      syncing = true;

      try {
        writeThemePreference(nextValue, storage);

        applyTheme(nextValue, groups, matchMedia);
      } finally {
        syncing = false;
      }
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY && event.key !== null) {
      return;
    }

    syncing = true;

    try {
      applyTheme(readThemePreference(storage), groups, matchMedia);
    } finally {
      syncing = false;
    }
  };

  window.addEventListener('storage', handleStorage);

  const mediaQuery = matchMedia?.('(prefers-color-scheme: dark)') ?? null;

  const handleMediaChange = (event: MediaQueryListEvent) => {
    const current = readThemePreference(storage);

    if (current === 'system') {
      updateThemeColorMeta(current, event.matches);
    }
  };

  mediaQuery?.addEventListener('change', handleMediaChange);

  return () => {
    window.removeEventListener('storage', handleStorage);

    mediaQuery?.removeEventListener('change', handleMediaChange);
  };
}

if (
  typeof document !== 'undefined' &&
  document.querySelector('[data-theme-radio-group]') !== null
) {
  initThemeController();
}
