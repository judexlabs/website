import { describe, expect, it } from 'vite-plus/test';
import { ALL_CANONICAL_ROUTES } from '@/config/routes';
import { SITE_CONFIG } from '@/config/site';
import { getCanonicalUrl } from '@/i18n/urls';
import { buildLlmsFull, buildLlmsIndex } from './llms';
import { buildSitemapXml } from './sitemap';

describe('organization llms endpoints and sitemap', () => {
  it('builds /llms.txt listing all 7 products, subdomain llms pointers, ecosystem.json, and legal pages', () => {
    const index = buildLlmsIndex();

    expect(index.startsWith('# Judex Labs\n')).toBe(true);
    expect(index).not.toContain('https://docs.judexlabs.com');
    expect(index).not.toContain('https://judexlabs.com/docs/inquest');
    expect(index).not.toContain('https://judexlabs.com/docs/remand');

    for (const url of [
      `${SITE_CONFIG.siteUrl}/llms-full.txt`,
      `${SITE_CONFIG.siteUrl}/ecosystem.json`,
      `${SITE_CONFIG.inquestUrl}/llms.txt`,
      `${SITE_CONFIG.inquestUrl}/llms-full.txt`,
      `${SITE_CONFIG.remandUrl}/llms.txt`,
      `${SITE_CONFIG.remandUrl}/llms-full.txt`,
      `${SITE_CONFIG.miterUrl}/llms.txt`,
      `${SITE_CONFIG.miterUrl}/llms-full.txt`,
      `${SITE_CONFIG.rubricUrl}/llms.txt`,
      `${SITE_CONFIG.docketUrl}/llms.txt`,
      `${SITE_CONFIG.rostraUrl}/llms.txt`,
      `${SITE_CONFIG.rostraUrl}/llms-full.txt`,
      `${SITE_CONFIG.siteUrl}/docs`,
      `${SITE_CONFIG.siteUrl}/privacy`,
      `${SITE_CONFIG.siteUrl}/privacy/inquest`,
      `${SITE_CONFIG.siteUrl}/privacy/docket`,
      'https://github.com/judexlabs/miter',
      'https://github.com/judexlabs/assize',
      'https://github.com/judexlabs/rostra',
    ]) {
      expect(index).toContain(url);
    }

    for (const name of ['Docket', 'Remand', 'Inquest', 'Rubric', 'Miter', 'Assize', 'Rostra']) {
      expect(index).toContain(name);
    }
  });

  it('builds compact /llms-full.txt with mission, pillars, 7 products, website privacy, and Inquest disclosures', () => {
    const full = buildLlmsFull();

    expect(full).toContain('# Judex Labs — Organization Corpus');
    expect(full).toContain('## Mission');
    expect(full).toContain('## Three Principles');
    expect(full).toContain('## Ecosystem Products (7)');
    expect(full).toContain('## Website Privacy Summary');
    expect(full).toContain('## Inquest Chrome Web Store Privacy Summary');
    expect(full).toContain('### Data Disclosures (7)');
    expect(full).toContain('### Permissions (8)');
    expect(full).toContain('### Chrome Web Store Data Use Certifications (3)');
    expect(full).toContain('https://id.judexlabs.com');
    expect(full).toContain('https://inquest.judexlabs.com/llms-full.txt');
    expect(full).toContain('https://remand.judexlabs.com/llms-full.txt');
    expect(full).toContain('Rostra');
    expect(full).not.toContain('https://docs.judexlabs.com');
    expect(full).not.toContain('0.4.0');
  });

  it('builds sitemap.xml with all 10 canonical slashless URLs and bilingual hreflang alternates', () => {
    const xml = buildSitemapXml();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    expect(locs).toHaveLength(ALL_CANONICAL_ROUTES.length);
    expect(locs).toHaveLength(10);

    for (const route of ALL_CANONICAL_ROUTES) {
      const expected = getCanonicalUrl(route);

      expect(locs, `missing sitemap loc ${expected}`).toContain(expected);
      expect(expected).not.toMatch(/\/404$/);
    }

    expect(xml).toContain('hreflang="en" href="https://judexlabs.com/privacy/inquest"');
    expect(xml).toContain('hreflang="zh-Hans" href="https://judexlabs.com/zh-cn/privacy/inquest"');
    expect(xml).toContain('hreflang="x-default" href="https://judexlabs.com/privacy/inquest"');
    expect(xml).toContain('hreflang="en" href="https://judexlabs.com/privacy/docket"');
    expect(xml).toContain('hreflang="zh-Hans" href="https://judexlabs.com/zh-cn/privacy/docket"');
    expect(xml).toContain('hreflang="x-default" href="https://judexlabs.com/privacy/docket"');
    expect(xml).not.toContain('/404');
  });
});
