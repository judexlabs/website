import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { cleanup, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { PrivacyIndexPage } from '@/components/pages/privacy-index-page';
import { PrivacyInquestPage } from '@/components/pages/privacy-inquest-page';
import { SITE_CONFIG } from '@/config/site';
import {
  CHROME_DATA_USE_CERTIFICATIONS,
  EXTENSION_DATA_DISCLOSURES,
  EXTENSION_PERMISSIONS,
} from '@/data/privacy-extension';
import {
  CHROME_DATA_USE_CERTIFICATIONS_ZH,
  EXTENSION_DATA_DISCLOSURES_ZH,
  EXTENSION_PERMISSIONS_ZH,
} from '@/data/privacy-extension-zh';
import { PRIVACY_DICTIONARY } from '@/i18n/dictionaries/privacy';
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

function assertZhPrivacyLinksScoped(
  container: HTMLElement,
  allowedEnControllingHrefs: string[] = [],
) {
  const anchors = Array.from(container.querySelectorAll('a'));

  expect(anchors.length).toBeGreaterThan(0);

  const hrefs = anchors.map((anchor) => anchor.getAttribute('href') ?? '');

  expect(
    hrefs.filter((href) => href === '#' || href.toLowerCase().includes('javascript:')),
  ).toEqual([]);

  const unprefixed = anchors
    .filter((anchor) => {
      const href = anchor.getAttribute('href') ?? '';

      if (!href.startsWith('/') || href === '/llms.txt') {
        return false;
      }

      if (allowedEnControllingHrefs.includes(href) && anchor.getAttribute('hreflang') === 'en') {
        return false;
      }

      return !/^\/zh-cn(\/|$)/.test(href);
    })
    .map((anchor) => anchor.getAttribute('href'));

  expect(unprefixed).toEqual([]);
}

async function renderRouteHtml(path: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });

  await router.load();

  return renderToString(createElement(RouterProvider, { router }));
}

describe('PRIVACY_DICTIONARY parity', () => {
  it('maintains strict structural key parity between en and zh-cn', () => {
    expect(collectShapeKeys(PRIVACY_DICTIONARY.en)).toEqual(
      collectShapeKeys(PRIVACY_DICTIONARY['zh-cn']),
    );
  });
});

describe('PrivacyIndexPage', () => {
  it('preserves all legal commitments, emails, retention, and links in EN and ZH-CN', () => {
    const { container, rerender } = render(createElement(PrivacyIndexPage, { locale: 'en' }));

    expect(container.querySelector('[data-pagefind-body]')).toBeTruthy();
    expect(container.querySelector('main')).toBeNull();
    expect(container.querySelectorAll('select')).toHaveLength(0);

    const enText = container.textContent ?? '';

    expect(enText).toContain(SITE_CONFIG.effectiveDate);
    expect(enText).toContain('independent developer project');
    expect(enText).toContain('privacy@judexlabs.com');
    expect(enText).toContain('support@judexlabs.com');
    expect(enText).toContain('social@judexlabs.com');
    expect(enText).toContain('3 months');
    expect(enText).toContain('30 days');
    const inquestPrivacyLinks = screen.getAllByRole('link', {
      name: /Inquest Browser Extension/,
    });

    expect(inquestPrivacyLinks.length).toBeGreaterThanOrEqual(2);

    for (const link of inquestPrivacyLinks) {
      expect(link.getAttribute('href')).toBe('/privacy/inquest');
    }

    rerender(createElement(PrivacyIndexPage, { locale: 'zh-cn' }));

    expect(container.querySelector('[data-pagefind-body]')).toBeTruthy();
    expect(container.querySelector('main')).toBeNull();
    expect(container.textContent).toContain('3 个月');
    expect(container.textContent).toContain('30 天');
    expect(container.textContent).toContain('privacy@judexlabs.com');
    assertZhPrivacyLinksScoped(container);
  });
});

describe('PrivacyInquestPage', () => {
  it('renders verbatim English disclosures, ordered permissions, and certifications on /privacy/inquest', () => {
    const { container } = render(createElement(PrivacyInquestPage, { locale: 'en' }));

    expect(container.querySelector('[data-pagefind-body]')).toBeTruthy();
    expect(container.querySelector('main')).toBeNull();
    expect(container.querySelectorAll('select')).toHaveLength(0);

    const text = container.textContent ?? '';

    for (const row of EXTENSION_DATA_DISCLOSURES) {
      expect(text).toContain(row.featureMode);
      expect(text).toContain(row.dataProcessed);
      expect(text).toContain(row.transmittedOffDevice);
      expect(text).toContain(row.destination);
    }

    for (const row of EXTENSION_PERMISSIONS) {
      expect(text).toContain(row.permission);
      expect(text).toContain(row.justification);
    }

    for (const cert of CHROME_DATA_USE_CERTIFICATIONS) {
      expect(text).toContain(cert);
    }

    expect(text).toContain('https://id.judexlabs.com');
    expect(text).toContain('30 days');
    expect(text).toContain('3 months');

    const regions = container.querySelectorAll('[role="region"]');

    expect(regions).toHaveLength(3);
    expect(regions[0]?.getAttribute('aria-label')).toBe(
      PRIVACY_DICTIONARY.en.inquest.guaranteeTitle,
    );
    expect(regions[1]?.getAttribute('tabindex')).toBe('0');
    expect(regions[1]?.getAttribute('aria-labelledby')).toBe('data-summary-caption');
    expect(container.querySelector('#data-summary-caption')?.tagName).toBe('CAPTION');
    expect(regions[2]?.getAttribute('tabindex')).toBe('0');
    expect(regions[2]?.getAttribute('aria-labelledby')).toBe('permissions-caption');
    expect(container.querySelector('#permissions-caption')?.tagName).toBe('CAPTION');

    const privacyLinks = screen.getAllByRole('link', { name: /Judex Labs Privacy Policy/ });

    expect(privacyLinks.length).toBeGreaterThanOrEqual(2);

    for (const link of privacyLinks) {
      expect(link.getAttribute('href')).toBe('/privacy');
    }
  });

  it('renders translated Chinese rows, verbatim identifiers, and controlling-English Alert on /zh-cn/privacy/inquest', () => {
    const { container } = render(createElement(PrivacyInquestPage, { locale: 'zh-cn' }));

    expect(container.querySelector('[data-pagefind-body]')).toBeTruthy();
    expect(container.querySelector('main')).toBeNull();
    expect(container.querySelectorAll('select')).toHaveLength(0);

    const alerts = container.querySelectorAll('[data-slot="alert"]');

    expect(alerts.length).toBeGreaterThanOrEqual(2);
    expect(alerts[0]?.getAttribute('role')).toBe('note');
    expect(alerts[1]?.getAttribute('role')).toBe('region');

    const controllingLink = screen.getByRole('link', { name: '/privacy/inquest' });

    expect(controllingLink.getAttribute('href')).toBe('/privacy/inquest');
    expect(controllingLink.getAttribute('hreflang')).toBe('en');

    const text = container.textContent ?? '';

    for (const row of EXTENSION_DATA_DISCLOSURES_ZH) {
      expect(text).toContain(row.featureModeZh);
      expect(text).toContain(row.dataProcessedZh);
    }

    for (const row of EXTENSION_PERMISSIONS_ZH) {
      expect(text).toContain(row.permission);
      expect(text).toContain(row.justificationZh);
    }

    for (const item of CHROME_DATA_USE_CERTIFICATIONS_ZH) {
      expect(text).toContain(item.textZh);
    }

    expect(text).toContain('ws://127.0.0.1:<port>');
    expect(text).toContain('websiteContent');
    expect(text).toContain('https://id.judexlabs.com');
    expect(text).toContain('sidePanel');
    expect(text).toContain('http://*/*');
    expect(text).toContain('https://*/*');

    assertZhPrivacyLinksScoped(container, ['/privacy/inquest']);
  });
});

describe('TanStack Router privacy SSR routes', () => {
  it('renders EN and ZH-CN /privacy and /privacy/inquest routes with localized metadata', async () => {
    const enPrivacy = await renderRouteHtml('/privacy');
    const zhPrivacy = await renderRouteHtml('/zh-cn/privacy');
    const enInquestPrivacy = await renderRouteHtml('/privacy/inquest');
    const zhInquestPrivacy = await renderRouteHtml('/zh-cn/privacy/inquest');

    expect(enPrivacy).toContain(`<title>${PRIVACY_DICTIONARY.en.index.metaTitle}</title>`);
    expect(enPrivacy).toContain('<link rel="canonical" href="https://judexlabs.com/privacy"/>');
    expect(enPrivacy).toContain(
      '<link rel="alternate" hrefLang="zh-Hans" href="https://judexlabs.com/zh-cn/privacy"/>',
    );
    expect(enPrivacy).toContain('data-pagefind-body="true"');

    expect(zhPrivacy).toContain(`<title>${PRIVACY_DICTIONARY['zh-cn'].index.metaTitle}</title>`);
    expect(zhPrivacy).toContain(
      '<link rel="canonical" href="https://judexlabs.com/zh-cn/privacy"/>',
    );
    expect(zhPrivacy).toContain(
      '<link rel="alternate" hrefLang="en" href="https://judexlabs.com/privacy"/>',
    );
    expect(zhPrivacy).toContain('data-pagefind-body="true"');

    expect(enInquestPrivacy).toContain(`<title>${PRIVACY_DICTIONARY.en.inquest.metaTitle}</title>`);
    expect(enInquestPrivacy).toContain(
      '<link rel="canonical" href="https://judexlabs.com/privacy/inquest"/>',
    );
    expect(enInquestPrivacy).toContain('data-pagefind-body="true"');

    expect(zhInquestPrivacy).toContain(
      `<title>${PRIVACY_DICTIONARY['zh-cn'].inquest.metaTitle}</title>`,
    );
    expect(zhInquestPrivacy).toContain(
      '<link rel="canonical" href="https://judexlabs.com/zh-cn/privacy/inquest"/>',
    );
    expect(zhInquestPrivacy).toContain('data-pagefind-body="true"');
  });
});
