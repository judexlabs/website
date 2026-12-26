import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { cleanup, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { DocsHubPage } from '@/components/pages/docs-hub-page';
import { HomePage } from '@/components/pages/home-page';
import { getPhilosophyPillars, getPortalProducts } from '@/data/products';
import { COMMON_DICTIONARY } from '@/i18n/dictionaries/common';
import { HOME_DICTIONARY } from '@/i18n/dictionaries/home';
import { getHubData } from '@/i18n/hub';
import { routeTree } from '@/routeTree.gen';

afterEach(() => {
  cleanup();
});

function collectShapeKeys(value: unknown, prefix = ''): string[] {
  if (typeof value === 'string') {
    return [prefix];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collectShapeKeys(item, `${prefix}[${index}]`));
  }

  if (value !== null && typeof value === 'object') {
    return Object.entries(value)
      .sort(([a], [b]) => a.localeCompare(b))
      .flatMap(([key, child]) => collectShapeKeys(child, prefix ? `${prefix}.${key}` : key));
  }

  return [prefix];
}

function assertZhInternalLinksPrefixed(container: HTMLElement) {
  const hrefs = Array.from(container.querySelectorAll('a')).map(
    (anchor) => anchor.getAttribute('href') ?? '',
  );

  expect(hrefs.length).toBeGreaterThan(0);
  expect(
    hrefs.filter((href) => href === '#' || href.toLowerCase().includes('javascript:')),
  ).toEqual([]);

  const internalHrefs = hrefs.filter(
    (href) =>
      href.startsWith('/') &&
      href !== '/llms.txt' &&
      href !== '/llms-full.txt' &&
      href !== '/ecosystem.json',
  );

  expect(internalHrefs.filter((href) => !/^\/zh-cn(\/|$)/.test(href))).toEqual([]);
}

async function renderRouteHtml(path: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });

  await router.load();

  return renderToString(createElement(RouterProvider, { router }));
}

describe('bilingual portal dictionary parity', () => {
  it('keeps strict EN and ZH-CN structural key parity for common and home dictionaries', () => {
    expect(collectShapeKeys(COMMON_DICTIONARY.en)).toEqual(
      collectShapeKeys(COMMON_DICTIONARY['zh-cn']),
    );
    expect(collectShapeKeys(HOME_DICTIONARY.en)).toEqual(
      collectShapeKeys(HOME_DICTIONARY['zh-cn']),
    );
  });

  it('orders all 7 products aligned with the ecosystem catalog and localized subdomain links', () => {
    const enProducts = getPortalProducts('en');
    const zhProducts = getPortalProducts('zh-cn');

    expect(enProducts.map((product) => product.id)).toEqual([
      'docket',
      'remand',
      'inquest',
      'rubric',
      'miter',
      'assize',
      'rostra',
    ]);
    expect(zhProducts.map((product) => product.id)).toEqual([
      'docket',
      'remand',
      'inquest',
      'rubric',
      'miter',
      'assize',
      'rostra',
    ]);

    expect(enProducts.map((product) => product.href)).toEqual([
      'https://docket.judexlabs.com',
      'https://remand.judexlabs.com',
      'https://inquest.judexlabs.com',
      'https://rubric.judexlabs.com',
      'https://miter.judexlabs.com',
      'https://github.com/judexlabs/assize',
      'https://rostra.judexlabs.com',
    ]);
    expect(zhProducts.map((product) => product.href)).toEqual([
      'https://docket.judexlabs.com',
      'https://remand.judexlabs.com/zh-cn',
      'https://inquest.judexlabs.com/zh-cn',
      'https://rubric.judexlabs.com',
      'https://miter.judexlabs.com/zh-cn',
      'https://github.com/judexlabs/assize',
      'https://rostra.judexlabs.com/zh-cn',
    ]);

    expect(enProducts.map((product) => product.docsUrl)).toEqual([
      null,
      'https://remand.judexlabs.com/docs',
      'https://inquest.judexlabs.com/docs',
      'https://rubric.judexlabs.com/docs',
      'https://miter.judexlabs.com/docs',
      null,
      'https://rostra.judexlabs.com/docs',
    ]);
    expect(zhProducts.map((product) => product.docsUrl)).toEqual([
      null,
      'https://remand.judexlabs.com/zh-cn/docs',
      'https://inquest.judexlabs.com/zh-cn/docs',
      'https://rubric.judexlabs.com/docs',
      'https://miter.judexlabs.com/zh-cn/docs',
      null,
      'https://rostra.judexlabs.com/zh-cn/docs',
    ]);

    expect(getPhilosophyPillars('en').map((pillar) => pillar.index)).toEqual(['01', '02', '03']);
    expect(getPhilosophyPillars('zh-cn').map((pillar) => pillar.index)).toEqual(['01', '02', '03']);
  });
});

describe('HomePage', () => {
  it('renders both product groups, all 7 products, In Dev badges, and localized links', () => {
    const { container, rerender } = render(createElement(HomePage, { locale: 'en' }));

    expect(container.querySelector('main')).toBeNull();
    expect(container.querySelectorAll('select')).toHaveLength(0);
    expect(screen.getByText('Core Pipeline')).toBeTruthy();
    expect(screen.getByText('Craft & Foundation')).toBeTruthy();
    expect(screen.getAllByText('In Dev')).toHaveLength(1);
    expect(screen.getByRole('link', { name: /Explore Remand/i }).getAttribute('href')).toBe(
      'https://remand.judexlabs.com',
    );
    expect(screen.getByRole('link', { name: /Explore Inquest/i }).getAttribute('href')).toBe(
      'https://inquest.judexlabs.com',
    );
    expect(screen.getByRole('link', { name: /Open Rubric/i }).getAttribute('href')).toBe(
      'https://rubric.judexlabs.com',
    );
    expect(screen.getByRole('link', { name: /Explore Miter/i }).getAttribute('href')).toBe(
      'https://miter.judexlabs.com',
    );
    expect(screen.getByRole('link', { name: /Explore Rostra/i }).getAttribute('href')).toBe(
      'https://rostra.judexlabs.com',
    );

    rerender(createElement(HomePage, { locale: 'zh-cn' }));

    expect(container.querySelector('main')).toBeNull();
    expect(screen.getByText('核心闭环')).toBeTruthy();
    expect(screen.getByText('工艺与基础设施')).toBeTruthy();
    expect(screen.getAllByText('开发中')).toHaveLength(1);
    assertZhInternalLinksPrefixed(container);
  });
});

describe('DocsHubPage', () => {
  it('lists Remand, Inquest, Rubric, and Docket pointing to live subdomain docs and llms endpoints', () => {
    const { container, rerender } = render(createElement(DocsHubPage, { locale: 'en' }));

    expect(container.querySelector('main')).toBeNull();
    expect(
      screen.getByRole('link', { name: /Open Remand Documentation/i }).getAttribute('href'),
    ).toBe('https://remand.judexlabs.com/docs');
    expect(
      screen.getByRole('link', { name: /Open Inquest Documentation/i }).getAttribute('href'),
    ).toBe('https://inquest.judexlabs.com/docs');
    expect(
      screen.getByRole('link', { name: /Open Miter Documentation/i }).getAttribute('href'),
    ).toBe('https://miter.judexlabs.com/docs');
    expect(
      screen.getByRole('link', { name: /Open Rubric Documentation/i }).getAttribute('href'),
    ).toBe('https://rubric.judexlabs.com/docs');
    expect(screen.getByRole('link', { name: /Open Docket/i }).getAttribute('href')).toBe(
      'https://docket.judexlabs.com',
    );
    expect(
      screen.getByRole('link', { name: /Open Rostra Documentation/i }).getAttribute('href'),
    ).toBe('https://rostra.judexlabs.com/docs');

    rerender(createElement(DocsHubPage, { locale: 'zh-cn' }));

    expect(screen.getByRole('link', { name: /进入 Remand 文档/i }).getAttribute('href')).toBe(
      'https://remand.judexlabs.com/zh-cn/docs',
    );
    expect(screen.getByRole('link', { name: /进入 Inquest 文档/i }).getAttribute('href')).toBe(
      'https://inquest.judexlabs.com/zh-cn/docs',
    );
    expect(screen.getByRole('link', { name: /进入 Miter 文档/i }).getAttribute('href')).toBe(
      'https://miter.judexlabs.com/zh-cn/docs',
    );
    expect(screen.getByRole('link', { name: /进入 Rostra 文档/i }).getAttribute('href')).toBe(
      'https://rostra.judexlabs.com/zh-cn/docs',
    );
    assertZhInternalLinksPrefixed(container);
  });
});

describe('TanStack Router SSR routes', () => {
  it('renders EN and ZH-CN portal home and docs directory routes with localized head metadata', async () => {
    const enHtml = await renderRouteHtml('/');
    const zhHtml = await renderRouteHtml('/zh-cn');
    const enDocs = await renderRouteHtml('/docs');
    const zhDocs = await renderRouteHtml('/zh-cn/docs');

    expect(enHtml).toContain(`<title>${HOME_DICTIONARY.en.metaTitle}</title>`);
    expect(enHtml).toContain('<link rel="canonical" href="https://judexlabs.com/"/>');
    expect(zhHtml).toContain(`<title>${HOME_DICTIONARY['zh-cn'].metaTitle}</title>`);
    expect(zhHtml).toContain('<link rel="canonical" href="https://judexlabs.com/zh-cn"/>');

    expect(enDocs).toContain(`<title>${getHubData('en').title}</title>`);
    expect(enDocs).toContain('<link rel="canonical" href="https://judexlabs.com/docs"/>');
    expect(zhDocs).toContain(`<title>${getHubData('zh-cn').title}</title>`);
    expect(zhDocs).toContain('<link rel="canonical" href="https://judexlabs.com/zh-cn/docs"/>');
  });
});
