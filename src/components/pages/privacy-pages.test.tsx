import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { cleanup, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { PrivacyDocketPage } from '@/components/pages/privacy-docket-page';
import { PrivacyIndexPage } from '@/components/pages/privacy-index-page';
import { PrivacyInquestPage } from '@/components/pages/privacy-inquest-page';
import { SITE_CONFIG } from '@/config/site';
import { DOCKET_PRIVACY_EN } from '@/data/privacy-docket';
import { DOCKET_PRIVACY_ZH } from '@/data/privacy-docket-zh';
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
import { PRIVACY_DOCKET_DICTIONARY } from '@/i18n/dictionaries/privacy-docket';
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

    expect(container.querySelector('main')).toBeNull();
    expect(container.querySelectorAll('select')).toHaveLength(0);

    const text = container.textContent ?? '';
    expect(container.querySelectorAll('header dl > div')).toHaveLength(3);
    expect(text).not.toContain('Version');
    expect(text).not.toContain('0.4.0');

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

describe('PrivacyDocketPage', () => {
  it('renders English data categories, sections, and terms link on /privacy/docket', () => {
    const { container } = render(createElement(PrivacyDocketPage, { locale: 'en' }));

    expect(container.querySelector('main')).toBeNull();
    expect(container.querySelectorAll('select')).toHaveLength(0);

    const text = container.textContent ?? '';

    for (const row of DOCKET_PRIVACY_EN.dataRows) {
      expect(text).toContain(row.dataCategory);
    }

    for (const section of DOCKET_PRIVACY_EN.sections) {
      expect(text).toContain(section.heading);
    }

    expect(screen.getByRole('link', { name: 'Docket Terms of Service' }).getAttribute('href')).toBe(
      'https://docket.judexlabs.com/terms',
    );
  });

  it('renders Chinese translation, controlling-English Alert, and scoped links on /zh-cn/privacy/docket', () => {
    const { container } = render(createElement(PrivacyDocketPage, { locale: 'zh-cn' }));

    expect(container.querySelector('main')).toBeNull();
    expect(container.querySelectorAll('select')).toHaveLength(0);

    const controllingLink = screen.getByRole('link', { name: '/privacy/docket' });

    expect(controllingLink.getAttribute('href')).toBe('/privacy/docket');
    expect(controllingLink.getAttribute('hreflang')).toBe('en');

    const text = container.textContent ?? '';

    for (const row of DOCKET_PRIVACY_ZH.dataRows) {
      expect(text).toContain(row.dataCategoryZh);
    }

    expect(screen.getByRole('link', { name: 'Docket 服务条款' }).getAttribute('href')).toBe(
      'https://docket.judexlabs.com/zh-cn/terms',
    );

    assertZhPrivacyLinksScoped(container, ['/privacy/docket']);
  });
});

describe('TanStack Router privacy SSR routes', () => {
  it('renders EN and ZH-CN /privacy, /privacy/inquest, and /privacy/docket routes with localized metadata', async () => {
    const enPrivacy = await renderRouteHtml('/privacy');
    const zhPrivacy = await renderRouteHtml('/zh-cn/privacy');
    const enInquestPrivacy = await renderRouteHtml('/privacy/inquest');
    const zhInquestPrivacy = await renderRouteHtml('/zh-cn/privacy/inquest');
    const enDocketPrivacy = await renderRouteHtml('/privacy/docket');
    const zhDocketPrivacy = await renderRouteHtml('/zh-cn/privacy/docket');

    expect(enPrivacy).toContain(`<title>${PRIVACY_DICTIONARY.en.index.metaTitle}</title>`);
    expect(enPrivacy).toContain('<link rel="canonical" href="https://judexlabs.com/privacy"/>');
    expect(enPrivacy).toContain(
      '<link rel="alternate" hrefLang="zh-Hans" href="https://judexlabs.com/zh-cn/privacy"/>',
    );

    expect(zhPrivacy).toContain(`<title>${PRIVACY_DICTIONARY['zh-cn'].index.metaTitle}</title>`);
    expect(zhPrivacy).toContain(
      '<link rel="canonical" href="https://judexlabs.com/zh-cn/privacy"/>',
    );
    expect(zhPrivacy).toContain(
      '<link rel="alternate" hrefLang="en" href="https://judexlabs.com/privacy"/>',
    );

    expect(enInquestPrivacy).toContain(`<title>${PRIVACY_DICTIONARY.en.inquest.metaTitle}</title>`);
    expect(enInquestPrivacy).toContain(
      '<link rel="canonical" href="https://judexlabs.com/privacy/inquest"/>',
    );

    expect(zhInquestPrivacy).toContain(
      `<title>${PRIVACY_DICTIONARY['zh-cn'].inquest.metaTitle}</title>`,
    );
    expect(zhInquestPrivacy).toContain(
      '<link rel="canonical" href="https://judexlabs.com/zh-cn/privacy/inquest"/>',
    );

    expect(enDocketPrivacy).toContain(`<title>${PRIVACY_DOCKET_DICTIONARY.en.metaTitle}</title>`);
    expect(enDocketPrivacy).toContain(
      '<link rel="canonical" href="https://judexlabs.com/privacy/docket"/>',
    );

    expect(zhDocketPrivacy).toContain(
      `<title>${PRIVACY_DOCKET_DICTIONARY['zh-cn'].metaTitle}</title>`,
    );
    expect(zhDocketPrivacy).toContain(
      '<link rel="canonical" href="https://judexlabs.com/zh-cn/privacy/docket"/>',
    );
  });
});
