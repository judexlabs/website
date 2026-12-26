import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';
import { SITE_CONFIG } from '@/config/site';
import { buildPageHead } from '@/lib/head';
import { THEME_STORAGE_KEY } from '@/lib/theme-state';
import { routeTree } from '@/routeTree.gen';
import { CopyButton } from './copy-button';
import { JudexMark } from './judex-mark';
import { LocaleSwitcher } from './locale-switcher';
import { NotFoundView } from './not-found-view';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';
import { ThemeProvider } from './theme-provider';
import { ThemeSwitcher } from './theme-switcher';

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

beforeEach(() => {
  document.documentElement.classList.remove('dark');
  document.documentElement.style.colorScheme = '';
});

afterEach(() => {
  cleanup();
});

describe('buildPageHead', () => {
  it('emits slashless canonical URL, en/zh-Hans/x-default hreflang links, and escaped JSON-LD', () => {
    const head = buildPageHead({
      title: 'Inquest | Judex Labs',
      description: 'Deterministic live-DOM judge.',
      enPath: '/inquest/',
      locale: 'en',
      jsonLd: [{ '@type': 'SoftwareApplication', name: '<Inquest>' }],
    });

    const canonical = head.links.find((link) => link.rel === 'canonical');
    const alternates = head.links.filter((link) => link.rel === 'alternate');

    expect(canonical?.href).toBe('https://judexlabs.com/inquest');
    expect(alternates).toEqual([
      { rel: 'alternate', hrefLang: 'en', href: 'https://judexlabs.com/inquest' },
      { rel: 'alternate', hrefLang: 'zh-Hans', href: 'https://judexlabs.com/zh-cn/inquest' },
      { rel: 'alternate', hrefLang: 'x-default', href: 'https://judexlabs.com/inquest' },
    ]);

    const robots = head.meta.find((entry) => 'name' in entry && entry.name === 'robots');

    expect(robots).toBeUndefined();

    const ogLocale = head.meta.find(
      (entry) => 'property' in entry && entry.property === 'og:locale',
    );

    expect(ogLocale && 'content' in ogLocale ? ogLocale.content : undefined).toBe('en_US');

    expect(head.scripts.length).toBe(2);
    expect(head.scripts[1]?.children).toContain('\\u003cInquest>');
    expect(head.scripts[1]?.children).not.toContain('<Inquest>');
  });

  it('normalizes zh-cn canonical URLs without double-prefixing or trailing slashes', () => {
    const head = buildPageHead({
      title: 'Remand | Judex Labs',
      description: 'Agent-first verification gate.',
      enPath: '/zh-cn/docs/remand/',
      locale: 'zh-cn',
    });

    const canonical = head.links.find((link) => link.rel === 'canonical');
    const alternates = head.links.filter((link) => link.rel === 'alternate');

    expect(canonical?.href).toBe('https://judexlabs.com/zh-cn/docs/remand');
    expect(alternates).toEqual([
      { rel: 'alternate', hrefLang: 'en', href: 'https://judexlabs.com/docs/remand' },
      { rel: 'alternate', hrefLang: 'zh-Hans', href: 'https://judexlabs.com/zh-cn/docs/remand' },
      { rel: 'alternate', hrefLang: 'x-default', href: 'https://judexlabs.com/docs/remand' },
    ]);

    const ogLocale = head.meta.find(
      (entry) => 'property' in entry && entry.property === 'og:locale',
    );

    expect(ogLocale && 'content' in ogLocale ? ogLocale.content : undefined).toBe('zh_CN');
  });

  it('adds robots noindex and omits canonical and hreflang alternates on 404', () => {
    const head = buildPageHead({
      title: '404 — Page Not Found | Judex Labs',
      description: 'Page not found.',
      enPath: '/404',
      locale: 'en',
      noindex: true,
    });

    const robots = head.meta.find((entry) => 'name' in entry && entry.name === 'robots');
    const ogUrl = head.meta.find((entry) => 'property' in entry && entry.property === 'og:url');
    const alternates = head.links.filter((link) => link.rel === 'alternate');
    const canonical = head.links.find((link) => link.rel === 'canonical');

    expect(robots && 'content' in robots ? robots.content : undefined).toBe('noindex');
    expect(ogUrl).toBeUndefined();
    expect(canonical).toBeUndefined();
    expect(alternates).toEqual([]);
  });
});

describe('JudexMark', () => {
  it('renders the 06B meridian split SVG geometry with dual-theme fills', () => {
    const { container } = render(<JudexMark size={20} label="Judex Labs" />);
    const svg = container.querySelector('svg');
    const paths = container.querySelectorAll('path');

    expect(svg?.getAttribute('viewBox')).toBe('0 0 100 100');
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('Judex Labs');
    expect(paths).toHaveLength(2);
    expect(paths[0]?.getAttribute('d')).toBe(
      'M 50 10 A 40 40 0 1 1 10 50 H 30 A 20 20 0 0 0 50 70 Z',
    );
    expect(paths[1]?.getAttribute('d')).toBe('M 10.62 43 A 40 40 0 0 1 43 10.62 V 43 Z');
  });
});

describe('CopyButton', () => {
  it('copies text and announces copied status outside the button', async () => {
    const copied: string[] = [];
    const writeText = async (value: string) => {
      copied.push(value);
    };

    render(
      <CopyButton
        text="npx -y @judexlabs/inquest-mcp"
        label="Copy command"
        copiedLabel="Copied"
        writeText={writeText}
      />,
    );

    const button = screen.getByRole('button', { name: 'Copy command' });
    const status = screen.getByRole('status');

    expect(button.textContent).toContain('Copy command');
    expect(status.className).not.toContain('sr-only');
    expect(button.contains(status)).toBe(false);

    fireEvent.click(button);

    await waitFor(() => {
      expect(copied).toEqual(['npx -y @judexlabs/inquest-mcp']);
      expect(status.textContent?.trim()).toBe('Copied');
    });
  });

  it('announces error state when clipboard rejects', async () => {
    let attempts = 0;
    const writeText = async () => {
      attempts += 1;
      throw new Error('denied');
    };

    render(
      <CopyButton
        text="https://judexlabs.com"
        label="Copy URL"
        errorLabel="Copy failed"
        writeText={writeText}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Copy URL' }));

    await waitFor(() => {
      expect(attempts).toBe(1);
      expect(screen.getByRole('status').textContent?.trim()).toBe('Copy failed');
    });
  });
});

describe('LocaleSwitcher', () => {
  it('links to the exact opposite locale path with matching hreflang', () => {
    const { rerender } = render(<LocaleSwitcher locale="en" pathname="/inquest" />);
    const toZh = screen.getByRole('link', { name: /Switch language/i });

    expect(toZh.getAttribute('href')).toBe('/zh-cn/inquest');
    expect(toZh.getAttribute('hreflang')).toBe('zh-Hans');

    rerender(<LocaleSwitcher locale="zh-cn" pathname="/zh-cn/docs/remand/rules" />);
    const toEn = screen.getByRole('link', { name: /切换语言/i });

    expect(toEn.getAttribute('href')).toBe('/docs/remand/rules');
    expect(toEn.getAttribute('hreflang')).toBe('en');

    rerender(<LocaleSwitcher locale="en" pathname="/" />);
    expect(screen.getByRole('link', { name: /Switch language/i }).getAttribute('href')).toBe(
      '/zh-cn',
    );
  });
});

describe('ThemeSwitcher', () => {
  it('toggles .dark on documentElement and persists theme choice in storage', async () => {
    const storage = createMemoryStorage();

    render(
      <ThemeProvider storage={storage}>
        <ThemeSwitcher locale="en" />
      </ThemeProvider>,
    );

    const trigger = screen.getByRole('button', { name: 'Theme' });

    fireEvent.click(trigger);

    const darkOption = await screen.findByRole('menuitemradio', { name: 'Dark' });

    fireEvent.click(darkOption);

    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.documentElement.style.colorScheme).toBe('dark');
      expect(storage.getItem(THEME_STORAGE_KEY)).toBe('dark');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });

    fireEvent.click(trigger);

    const lightOption = await screen.findByRole('menuitemradio', { name: 'Light' });

    fireEvent.click(lightOption);

    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(document.documentElement.style.colorScheme).toBe('light');
      expect(storage.getItem(THEME_STORAGE_KEY)).toBe('light');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });

    fireEvent.click(trigger);

    const systemOption = await screen.findByRole('menuitemradio', { name: 'System' });

    fireEvent.click(systemOption);

    await waitFor(() => {
      expect(storage.getItem(THEME_STORAGE_KEY)).toBeNull();
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });
  });
});

describe('SiteHeader', () => {
  it('renders zero <select> controls, marks data-pagefind-ignore, uses internal docs link, and triggers search', () => {
    let searchOpens = 0;

    const { container } = render(
      <ThemeProvider storage={createMemoryStorage()}>
        <SiteHeader
          locale="en"
          pathname="/remand"
          onOpenSearch={() => {
            searchOpens += 1;
          }}
        />
      </ThemeProvider>,
    );

    const header = container.querySelector('header');

    expect(header?.hasAttribute('data-pagefind-ignore')).toBe(true);
    expect(container.querySelectorAll('select')).toHaveLength(0);

    const docsLink = screen.getByRole('link', { name: 'Docs' });

    expect(docsLink.getAttribute('href')).toBe('/docs/remand');
    expect(docsLink.getAttribute('target')).toBeNull();
    expect(screen.getByRole('button', { name: 'Remand — Products' })).toBeTruthy();

    const searchButton = screen.getByRole('button', { name: 'Search documentation and site' });

    fireEvent.click(searchButton);
    expect(searchOpens).toBe(1);

    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    expect(searchOpens).toBe(2);

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(searchOpens).toBe(3);

    fireEvent.keyDown(window, { key: 'k', metaKey: true, altKey: true });
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true, shiftKey: true });
    expect(searchOpens).toBe(3);

    const localeLink = screen.getByRole('link', { name: /Switch language/i });

    expect(localeLink.getAttribute('href')).toBe('/zh-cn/remand');
    expect(localeLink.getAttribute('hreflang')).toBe('zh-Hans');
  });

  it('marks Docs link with aria-current="page" when viewing docs routes', () => {
    render(
      <ThemeProvider storage={createMemoryStorage()}>
        <SiteHeader locale="en" pathname="/docs/remand" />
      </ThemeProvider>,
    );

    expect(screen.getByRole('link', { name: 'Docs' }).getAttribute('aria-current')).toBe('page');
  });

  it('opens EcosystemSwitcher with all 6 products, local route overrides, and In Dev badges', async () => {
    render(
      <ThemeProvider storage={createMemoryStorage()}>
        <SiteHeader locale="en" pathname="/inquest" />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Inquest — Products' }));

    const popup = await screen.findByLabelText('Judex Labs ecosystem');
    const panel = within(popup);

    expect(panel.getByRole('link', { name: /Judex Labs/i }).getAttribute('href')).toBe('/');
    expect(panel.getByRole('link', { name: /Docket/i }).getAttribute('href')).toBe(
      'https://docket.judexlabs.com',
    );
    expect(panel.getByRole('link', { name: /Remand/i }).getAttribute('href')).toBe('/remand');
    expect(panel.getByRole('link', { name: /Inquest/i }).getAttribute('href')).toBe('/inquest');
    expect(panel.getByRole('link', { name: /Inquest/i }).getAttribute('aria-current')).toBe('page');
    expect(panel.getByRole('link', { name: /Rubric/i }).getAttribute('href')).toBe(
      'https://rubric.judexlabs.com',
    );
    expect(panel.getByRole('link', { name: /Miter/i }).getAttribute('href')).toBe(
      'https://github.com/judexlabs/miter',
    );
    expect(panel.getByRole('link', { name: /Assize/i }).getAttribute('href')).toBe(
      'https://github.com/judexlabs/assize',
    );
    expect(panel.getAllByText('In Dev')).toHaveLength(2);
  });
});

describe('SiteFooter', () => {
  it('marks data-pagefind-ignore and renders unified internal and support links', () => {
    const { container } = render(<SiteFooter locale="zh-cn" />);
    const footer = container.querySelector('footer');

    expect(footer?.hasAttribute('data-pagefind-ignore')).toBe(true);
    expect(screen.getByRole('link', { name: '文档' }).getAttribute('href')).toBe('/zh-cn/docs');
    expect(screen.getByRole('link', { name: 'llms.txt' }).getAttribute('href')).toBe('/llms.txt');
    expect(
      screen.getByRole('link', { name: SITE_CONFIG.emails.support }).getAttribute('href'),
    ).toBe(`mailto:${SITE_CONFIG.emails.support}`);
  });
});

describe('NotFoundView', () => {
  it('renders locale-aware recovery links with data-pagefind-ignore', () => {
    const { container, rerender } = render(<NotFoundView locale="en" />);
    const section = container.querySelector('section');

    expect(section?.hasAttribute('data-pagefind-ignore')).toBe(true);
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Return Home' }).getAttribute('href')).toBe('/');
    expect(screen.getByRole('link', { name: 'Docs' }).getAttribute('href')).toBe('/docs');
    expect(screen.getByRole('link', { name: /Docket/ }).getAttribute('href')).toBe(
      SITE_CONFIG.docketUrl,
    );

    rerender(<NotFoundView locale="zh-cn" />);
    expect(screen.getByRole('heading', { name: '页面未找到' })).toBeTruthy();
    expect(screen.getByRole('link', { name: '返回首页' }).getAttribute('href')).toBe('/zh-cn');
    expect(screen.getByRole('link', { name: '文档' }).getAttribute('href')).toBe('/zh-cn/docs');
  });

  it('emits noindex and localized 404 title without canonical or hreflang for unmatched routes', async () => {
    for (const [path, expectedTitle] of [
      ['/missing', '404 — Page Not Found | Judex Labs'],
      ['/zh-cn/missing', '404 — 页面未找到 | Judex Labs'],
    ] as const) {
      const router = createRouter({
        routeTree,
        history: createMemoryHistory({ initialEntries: [path] }),
      });

      await router.load();

      const html = renderToString(<RouterProvider router={router} />);
      const head = html.match(/<head>[\s\S]*?<\/head>/)?.[0] ?? '';

      expect(head).toContain(`<title>${expectedTitle}</title>`);
      expect(head.match(/<title[^>]*>/g)).toHaveLength(1);
      expect(head).toContain('<meta name="robots" content="noindex"/>');
      expect(head).not.toContain('rel="canonical"');
      expect(head).not.toContain('rel="alternate"');
    }
  });
});
