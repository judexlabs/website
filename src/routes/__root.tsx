import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  useRouterState,
} from '@tanstack/react-router';
import { useEffect, useState, type ReactNode } from 'react';
import { NotFoundView } from '@/components/shell/not-found-view';
import { SiteFooter } from '@/components/shell/site-footer';
import { SiteHeader } from '@/components/shell/site-header';
import { ThemeProvider } from '@/components/shell/theme-provider';
import { getCommonDictionary } from '@/i18n/dictionaries/common';
import { getHtmlLang, getLocaleFromPath } from '@/i18n/locales';
import { THEME_INIT_SCRIPT } from '@/lib/theme-state';
import appCss from '../styles/global.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'color-scheme', content: 'light dark' },
      { title: 'Judex Labs' },
    ],
    links: [
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: RootShell,
  component: RootOutlet,
  notFoundComponent: RootNotFound,
});

function RootShell({ children }: { readonly children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const locale = getLocaleFromPath(pathname);
  const htmlLang = getHtmlLang(locale);
  const dict = getCommonDictionary(locale);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = htmlLang;
  }, [htmlLang]);

  return (
    <html lang={htmlLang} suppressHydrationWarning>
      <head>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="flex min-h-svh flex-col bg-background text-foreground antialiased">
        <ThemeProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:border focus:border-border focus:bg-background focus:px-3.5 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-ring"
          >
            {dict.skipToContent}
          </a>
          <SiteHeader
            locale={locale}
            pathname={pathname}
            onOpenSearch={() => {
              setSearchOpen(true);
            }}
          />
          <main
            id="main"
            className="flex flex-1 flex-col"
            data-search-open={searchOpen ? 'true' : undefined}
          >
            {children}
          </main>
          <SiteFooter locale={locale} />
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootOutlet() {
  return <Outlet />;
}

function RootNotFound() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const locale = getLocaleFromPath(pathname);

  return <NotFoundView locale={locale} />;
}
