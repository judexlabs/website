import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';
import { SITE_CONFIG } from '@/config/site';
import { buildPageHead } from '@/lib/head';
import { THEME_STORAGE_KEY } from '@/lib/theme-state';
import { routeTree } from '@/routeTree.gen';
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
      title: 'Judex Labs Docs',
      description: 'Standalone docs directory.',
      enPath: '/docs/',
      locale: 'en',
      jsonLd: [{ '@type': 'WebSite', name: '<Judex>' }],
    });

    const canonical = head.links.find((link) => link.rel === 'canonical');
    const alternates = head.links.filter((link) => link.rel === 'alternate');

    expect(canonical?.href).toBe('https://judexlabs.com/docs');
    expect(alternates).toEqual([
      { rel: 'alternate', hrefLang: 'en', href: 'https://judexlabs.com/docs' },
      { rel: 'alternate', hrefLang: 'zh-Hans', href: 'https://judexlabs.com/zh-cn/docs' },
      { rel: 'alternate', hrefLang: 'x-default', href: 'https://judexlabs.com/docs' },
    ]);

    const robots = head.meta.find((entry) => 'name' in entry && entry.name === 'robots');

    expect(robots).toBeUndefined();

    const ogLocale = head.meta.find(
      (entry) => 'property' in entry && entry.property === 'og:locale',
    );

    expect(ogLocale && 'content' in ogLocale ? ogLocale.content : undefined).toBe('en_US');

    expect(head.scripts.length).toBe(2);
    expect(head.scripts[1]?.children).toContain('\\u003cJudex>');
    expect(head.scripts[1]?.children).not.toContain('<Judex>');
  });

  it('normalizes zh-cn canonical URLs without double-prefixing or trailing slashes', () => {
    const head = buildPageHead({
      title: '隐私政策 — Judex Labs',
      description: 'Privacy policy.',
      enPath: '/zh-cn/privacy/inquest/',
      locale: 'zh-cn',
    });

    const canonical = head.links.find((link) => link.rel === 'canonical');
    const alternates = head.links.filter((link) => link.rel === 'alternate');

    expect(canonical?.href).toBe('https://judexlabs.com/zh-cn/privacy/inquest');
    expect(alternates).toEqual([
      { rel: 'alternate', hrefLang: 'en', href: 'https://judexlabs.com/privacy/inquest' },
      {
        rel: 'alternate',
        hrefLang: 'zh-Hans',
        href: 'https://judexlabs.com/zh-cn/privacy/inquest',
      },
      { rel: 'alternate', hrefLang: 'x-default', href: 'https://judexlabs.com/privacy/inquest' },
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

describe('LocaleSwitcher', () => {
  it('links to the exact opposite locale path with matching hreflang', () => {
    const { rerender } = render(<LocaleSwitcher locale="en" pathname="/privacy/inquest" />);
    const toZh = screen.getByRole('link', { name: /Switch language/i });

    expect(toZh.getAttribute('href')).toBe('/zh-cn/privacy/inquest');
    expect(toZh.getAttribute('hreflang')).toBe('zh-Hans');

    rerender(<LocaleSwitcher locale="zh-cn" pathname="/zh-cn/docs" />);
    const toEn = screen.getByRole('link', { name: /切换语言/i });

    expect(toEn.getAttribute('href')).toBe('/docs');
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
  it('renders zero <select> controls, no search button, and links to portal docs', () => {
    const { container } = render(
      <ThemeProvider storage={createMemoryStorage()}>
        <SiteHeader locale="en" pathname="/" />
      </ThemeProvider>,
    );

    expect(container.querySelectorAll('select')).toHaveLength(0);
    expect(screen.queryByRole('button', { name: /Search/i })).toBeNull();

    const docsLink = screen.getByRole('link', { name: 'Docs' });

    expect(docsLink.getAttribute('href')).toBe('/docs');
    expect(docsLink.getAttribute('target')).toBeNull();
    expect(screen.getByRole('button', { name: 'Products' })).toBeTruthy();

    const localeLink = screen.getByRole('link', { name: /Switch language/i });

    expect(localeLink.getAttribute('href')).toBe('/zh-cn');
    expect(localeLink.getAttribute('hreflang')).toBe('zh-Hans');
  });

  it('marks Docs link with aria-current="page" when viewing /docs', () => {
    render(
      <ThemeProvider storage={createMemoryStorage()}>
        <SiteHeader locale="en" pathname="/docs" />
      </ThemeProvider>,
    );

    expect(screen.getByRole('link', { name: 'Docs' }).getAttribute('aria-current')).toBe('page');
  });

  it('opens EcosystemSwitcher with all 7 products linking directly to subdomains and In Dev badges', async () => {
    render(
      <ThemeProvider storage={createMemoryStorage()}>
        <SiteHeader locale="en" pathname="/" />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Products' }));

    const popup = await screen.findByLabelText('Judex Labs ecosystem');
    const panel = within(popup);

    expect(panel.getByRole('link', { name: /Judex Labs/i }).getAttribute('href')).toBe('/');
    expect(panel.getByRole('link', { name: /Judex Labs/i }).getAttribute('aria-current')).toBe(
      'page',
    );
    expect(panel.getByRole('link', { name: /Docket/i }).getAttribute('href')).toBe(
      'https://docket.judexlabs.com',
    );
    expect(panel.getByRole('link', { name: /Remand/i }).getAttribute('href')).toBe(
      'https://remand.judexlabs.com',
    );
    expect(panel.getByRole('link', { name: /Inquest/i }).getAttribute('href')).toBe(
      'https://inquest.judexlabs.com',
    );
    expect(panel.getByRole('link', { name: /Rubric/i }).getAttribute('href')).toBe(
      'https://rubric.judexlabs.com',
    );
    expect(panel.getByRole('link', { name: /Miter/i }).getAttribute('href')).toBe(
      'https://miter.judexlabs.com',
    );
    expect(panel.getByRole('link', { name: /Assize/i }).getAttribute('href')).toBe(
      'https://github.com/judexlabs/assize',
    );
    expect(panel.getByRole('link', { name: /Rostra/i }).getAttribute('href')).toBe(
      'https://rostra.judexlabs.com',
    );
    expect(panel.getAllByText('In Dev')).toHaveLength(1);
  });
});

describe('SiteFooter', () => {
  it('renders localized subdomain, Rubric, docs, llms.txt, and support links', () => {
    render(<SiteFooter locale="zh-cn" />);

    expect(screen.getByRole('link', { name: /Remand/i }).getAttribute('href')).toBe(
      'https://remand.judexlabs.com/zh-cn',
    );
    expect(screen.getByRole('link', { name: /^Inquest\s*（/ }).getAttribute('href')).toBe(
      'https://inquest.judexlabs.com/zh-cn',
    );
    expect(screen.getByRole('link', { name: 'Inquest 隐私' }).getAttribute('href')).toBe(
      '/zh-cn/privacy/inquest',
    );
    expect(screen.getByRole('link', { name: /Rubric/i }).getAttribute('href')).toBe(
      'https://rubric.judexlabs.com',
    );
    expect(screen.getByRole('link', { name: /Miter/i }).getAttribute('href')).toBe(
      'https://miter.judexlabs.com/zh-cn',
    );
    expect(screen.getByRole('link', { name: '文档' }).getAttribute('href')).toBe('/zh-cn/docs');
    expect(screen.getByRole('link', { name: 'llms.txt' }).getAttribute('href')).toBe('/llms.txt');
    expect(
      screen.getByRole('link', { name: SITE_CONFIG.emails.support }).getAttribute('href'),
    ).toBe(`mailto:${SITE_CONFIG.emails.support}`);
  });
});

describe('NotFoundView', () => {
  it('renders locale-aware recovery links pointing directly to live subdomains', () => {
    const { rerender } = render(<NotFoundView locale="en" />);

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Return Home' }).getAttribute('href')).toBe('/');
    expect(screen.getByRole('link', { name: /Remand/i }).getAttribute('href')).toBe(
      'https://remand.judexlabs.com',
    );
    expect(screen.getByRole('link', { name: /Inquest/i }).getAttribute('href')).toBe(
      'https://inquest.judexlabs.com',
    );
    expect(screen.getByRole('link', { name: /Rubric/i }).getAttribute('href')).toBe(
      'https://rubric.judexlabs.com',
    );
    expect(screen.getByRole('link', { name: /Miter/i }).getAttribute('href')).toBe(
      'https://miter.judexlabs.com',
    );
    expect(screen.getByRole('link', { name: 'Docs' }).getAttribute('href')).toBe('/docs');

    rerender(<NotFoundView locale="zh-cn" />);
    expect(screen.getByRole('heading', { name: '页面未找到' })).toBeTruthy();
    expect(screen.getByRole('link', { name: '返回首页' }).getAttribute('href')).toBe('/zh-cn');
    expect(screen.getByRole('link', { name: /Remand/i }).getAttribute('href')).toBe(
      'https://remand.judexlabs.com/zh-cn',
    );
    expect(screen.getByRole('link', { name: /^Inquest\s*（/ }).getAttribute('href')).toBe(
      'https://inquest.judexlabs.com/zh-cn',
    );
    expect(screen.getByRole('link', { name: /Miter/i }).getAttribute('href')).toBe(
      'https://miter.judexlabs.com/zh-cn',
    );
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
