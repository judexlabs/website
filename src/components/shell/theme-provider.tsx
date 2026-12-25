import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  readThemePreference,
  resolveIsDark,
  writeThemePreference,
  type ThemePreference,
} from '@/lib/theme-state';

export interface ThemeContextValue {
  readonly theme: ThemePreference;
  readonly resolvedTheme: 'light' | 'dark';
  readonly setTheme: (preference: ThemePreference) => void;
}

export interface ThemeProviderProps {
  readonly children: ReactNode;
  readonly initialTheme?: ThemePreference;
  readonly storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemPrefersDark() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function applyResolvedTheme(isDark: boolean) {
  if (typeof document === 'undefined') {
    return;
  }

  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
}

export function ThemeProvider({ children, initialTheme = 'system', storage }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemePreference>(initialTheme);
  const [prefersDark, setPrefersDark] = useState(false);

  useEffect(() => {
    const stored = readThemePreference(storage);
    const systemDark = getSystemPrefersDark();

    setThemeState(stored);
    setPrefersDark(systemDark);
    applyResolvedTheme(resolveIsDark(stored, systemDark));
  }, [storage]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersDark(event.matches);

      if (theme === 'system') {
        applyResolvedTheme(event.matches);
      }
    };

    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [theme]);

  const setTheme = useCallback(
    (preference: ThemePreference) => {
      const systemDark = getSystemPrefersDark();

      setThemeState(preference);
      setPrefersDark(systemDark);
      writeThemePreference(preference, storage);
      applyResolvedTheme(resolveIsDark(preference, systemDark));
    },
    [storage],
  );

  const resolvedTheme: 'light' | 'dark' = resolveIsDark(theme, prefersDark) ? 'dark' : 'light';

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
    }),
    [theme, resolvedTheme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (context === null) {
    throw new Error('useTheme must be used within a ThemeProvider.');
  }

  return context;
}
