import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { cleanup, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { HomePage } from '@/components/pages/home-page';
import { RemandPage } from '@/components/pages/remand-page';
import { SITE_CONFIG } from '@/config/site';
import { getPhilosophyPillars, getPortalProducts } from '@/data/products';
import { REMAND_EXIT_CODES, REMAND_STACKS, REMAND_VERDICT_SAMPLE } from '@/data/remand-install';
import { HOME_DICTIONARY } from '@/i18n/dictionaries/home';
import { REMAND_DICTIONARY } from '@/i18n/dictionaries/remand';
import { buildRemandSoftwareApplicationJsonLd } from '@/lib/product-jsonld';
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

  const internalHrefs = hrefs.filter((href) => href.startsWith('/') && href !== '/llms.txt');

  expect(internalHrefs.length).toBeGreaterThan(0);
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

describe('bilingual marketing dictionary parity', () => {
  it('keeps strict EN and ZH-CN structural key parity for home and remand dictionaries', () => {
    expect(collectShapeKeys(HOME_DICTIONARY.en)).toEqual(
      collectShapeKeys(HOME_DICTIONARY['zh-cn']),
    );
    expect(collectShapeKeys(REMAND_DICTIONARY.en)).toEqual(
      collectShapeKeys(REMAND_DICTIONARY['zh-cn']),
    );
  });

  it('orders products as docket, remand, inquest, assize with locale-scoped internal links', () => {
    const enProducts = getPortalProducts('en');
    const zhProducts = getPortalProducts('zh-cn');

    expect(enProducts.map((product) => product.id)).toEqual([
      'docket',
      'remand',
      'inquest',
      'assize',
    ]);
    expect(zhProducts.map((product) => product.id)).toEqual([
      'docket',
      'remand',
      'inquest',
      'assize',
    ]);

    expect(enProducts.map((product) => product.href)).toEqual([
      SITE_CONFIG.docketUrl,
      '/remand',
      '/inquest',
      SITE_CONFIG.assizeUrl,
    ]);
    expect(zhProducts.map((product) => product.href)).toEqual([
      SITE_CONFIG.docketUrl,
      '/zh-cn/remand',
      '/zh-cn/inquest',
      SITE_CONFIG.assizeUrl,
    ]);

    expect(enProducts.map((product) => product.docsUrl)).toEqual([
      null,
      '/docs/remand',
      '/docs/inquest',
      null,
    ]);
    expect(zhProducts.map((product) => product.docsUrl)).toEqual([
      null,
      '/zh-cn/docs/remand',
      '/zh-cn/docs/inquest',
      null,
    ]);

    expect(getPhilosophyPillars('en').map((pillar) => pillar.index)).toEqual(['01', '02', '03']);
    expect(getPhilosophyPillars('zh-cn').map((pillar) => pillar.index)).toEqual(['01', '02', '03']);
  });
});

describe('HomePage', () => {
  it('renders data-pagefind-body without nested main, <select>, or dead links in EN and ZH-CN', () => {
    const { container, rerender } = render(createElement(HomePage, { locale: 'en' }));

    expect(container.querySelector('[data-pagefind-body]')).toBeTruthy();
    expect(container.querySelector('main')).toBeNull();
    expect(container.querySelectorAll('select')).toHaveLength(0);
    expect(screen.getByRole('link', { name: /Read Documentation/ })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Explore Remand' }).getAttribute('href')).toBe(
      '/remand',
    );
    expect(screen.getByRole('link', { name: 'Explore Inquest' }).getAttribute('href')).toBe(
      '/inquest',
    );

    rerender(createElement(HomePage, { locale: 'zh-cn' }));

    expect(container.querySelector('[data-pagefind-body]')).toBeTruthy();
    expect(container.querySelector('main')).toBeNull();
    assertZhInternalLinksPrefixed(container);
  });
});

describe('RemandPage', () => {
  it('renders verdict preview, exit codes, stack matrix, and locale-scoped links', () => {
    const { container, rerender } = render(createElement(RemandPage, { locale: 'en' }));

    expect(container.querySelector('[data-pagefind-body]')).toBeTruthy();
    expect(container.querySelector('main')).toBeNull();
    expect(container.textContent).toContain(REMAND_VERDICT_SAMPLE);

    for (const exit of REMAND_EXIT_CODES) {
      expect(container.textContent).toContain(exit.label);
    }

    for (const stack of REMAND_STACKS) {
      expect(container.textContent).toContain(stack.stack);
    }

    expect(screen.getByRole('link', { name: /Read Remand Docs/ }).getAttribute('href')).toBe(
      '/docs/remand',
    );

    rerender(createElement(RemandPage, { locale: 'zh-cn' }));

    expect(container.querySelector('[data-pagefind-body]')).toBeTruthy();
    expect(container.querySelector('main')).toBeNull();
    expect(container.textContent).toContain(REMAND_VERDICT_SAMPLE);
    expect(container.textContent).toContain('运行错误');
    expect(container.textContent).not.toContain('Operational Error');
    expect(container.textContent).toContain('31 条规则 · 8 个 MCP 工具');
    expect(container.textContent).not.toContain('31 rules · 8 MCP tools');

    const stacksRegion = screen.getByRole('region', {
      name: REMAND_DICTIONARY['zh-cn'].capabilities.stacksHeading,
    });

    expect(stacksRegion.getAttribute('tabindex')).toBe('0');
    expect(stacksRegion.className).toContain('overflow-x-auto');
    assertZhInternalLinksPrefixed(container);
  });
});

describe('TanStack Router SSR routes', () => {
  it('renders EN and ZH-CN portal home routes with localized head metadata', async () => {
    const enHtml = await renderRouteHtml('/');
    const zhHtml = await renderRouteHtml('/zh-cn');

    expect(enHtml).toContain(`<title>${HOME_DICTIONARY.en.metaTitle}</title>`);
    expect(enHtml).toContain('<link rel="canonical" href="https://judexlabs.com/"/>');
    expect(enHtml).toContain('data-pagefind-body="true"');

    expect(zhHtml).toContain(`<title>${HOME_DICTIONARY['zh-cn'].metaTitle}</title>`);
    expect(zhHtml).toContain('<link rel="canonical" href="https://judexlabs.com/zh-cn"/>');
    expect(zhHtml).toContain('data-pagefind-body="true"');
  });

  it('renders EN and ZH-CN Remand routes with localized head metadata, hreflang, and JSON-LD', async () => {
    const enHtml = await renderRouteHtml('/remand');
    const zhHtml = await renderRouteHtml('/zh-cn/remand');

    expect(enHtml).toContain(
      `<title>${REMAND_DICTIONARY.en.metaTitle.replaceAll('&', '&amp;')}</title>`,
    );
    expect(enHtml).toContain('<link rel="canonical" href="https://judexlabs.com/remand"/>');
    expect(enHtml).toContain(
      '<link rel="alternate" hrefLang="zh-Hans" href="https://judexlabs.com/zh-cn/remand"/>',
    );
    expect(enHtml).toContain('data-pagefind-body="true"');

    expect(zhHtml).toContain(`<title>${REMAND_DICTIONARY['zh-cn'].metaTitle}</title>`);
    expect(zhHtml).toContain('<link rel="canonical" href="https://judexlabs.com/zh-cn/remand"/>');
    expect(zhHtml).toContain(
      '<link rel="alternate" hrefLang="en" href="https://judexlabs.com/remand"/>',
    );
    expect(zhHtml).toContain('data-pagefind-body="true"');

    expect(buildRemandSoftwareApplicationJsonLd('en')).toMatchObject({
      '@type': 'SoftwareApplication',
      name: 'Remand',
      softwareVersion: SITE_CONFIG.remandVersion,
      url: 'https://judexlabs.com/remand',
    });
    expect(buildRemandSoftwareApplicationJsonLd('zh-cn')).toMatchObject({
      '@type': 'SoftwareApplication',
      name: 'Remand',
      softwareVersion: SITE_CONFIG.remandVersion,
      url: 'https://judexlabs.com/zh-cn/remand',
    });
  });
});
