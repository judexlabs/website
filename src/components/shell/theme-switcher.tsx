import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getCommonDictionary } from '@/i18n/dictionaries/common';
import type { Locale } from '@/i18n/locales';
import type { ThemePreference } from '@/lib/theme-state';
import { useTheme } from './theme-provider';

export interface ThemeSwitcherProps {
  readonly locale: Locale;
}

function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function ThemeSwitcher({ locale }: ThemeSwitcherProps) {
  const { theme, setTheme } = useTheme();
  const dict = getCommonDictionary(locale);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={dict.theme.ariaLabel}
            title={dict.theme.label}
          />
        }
      >
        {theme === 'light' ? (
          <SunIcon className="size-4" aria-hidden="true" />
        ) : theme === 'dark' ? (
          <MoonIcon className="size-4" aria-hidden="true" />
        ) : (
          <MonitorIcon className="size-4" aria-hidden="true" />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-36">
        <DropdownMenuRadioGroup
          aria-label={dict.theme.label}
          value={theme}
          onValueChange={(value) => {
            if (isThemePreference(value)) {
              setTheme(value);
            }
          }}
        >
          <DropdownMenuRadioItem value="light" closeOnClick>
            <SunIcon className="size-4" aria-hidden="true" />
            <span>{dict.theme.light}</span>
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark" closeOnClick>
            <MoonIcon className="size-4" aria-hidden="true" />
            <span>{dict.theme.dark}</span>
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system" closeOnClick>
            <MonitorIcon className="size-4" aria-hidden="true" />
            <span>{dict.theme.system}</span>
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
