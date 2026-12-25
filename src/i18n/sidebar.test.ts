import { describe, expect, it } from 'vite-plus/test';
import { DOCS_PRODUCTS } from '@/config/products';
import { ALL_CANONICAL_ROUTES, ALL_PRERENDER_ROUTES, isValidDocSlug } from '@/config/routes';
import { SITE_CONFIG } from '@/config/site';
import { ALL_DOC_SLUGS, getBreadcrumbs, getPagination, getSidebarGroups } from './sidebar';

describe('unified route manifest and docs config', () => {
  it('points all SITE_CONFIG docs URLs to https://judexlabs.com/docs...', () => {
    expect(SITE_CONFIG.siteUrl).toBe('https://judexlabs.com');
    expect(SITE_CONFIG.docsUrl).toBe('https://judexlabs.com/docs');
    expect(SITE_CONFIG.docsLlmsUrl).toBe('https://judexlabs.com/llms.txt');
    expect(SITE_CONFIG.websiteRepoUrl).toBe('https://github.com/judexlabs/website');
    expect(SITE_CONFIG.inquestDocsUrl).toBe('https://judexlabs.com/docs/inquest');
    expect(SITE_CONFIG.remandDocsUrl).toBe('https://judexlabs.com/docs/remand');
    expect(SITE_CONFIG.docsRulesUrl).toBe('https://judexlabs.com/docs/inquest/rules');
    expect(SITE_CONFIG.docsRuleGroupUrls['hard-defects']).toBe(
      'https://judexlabs.com/docs/inquest/rules/hard-defects',
    );
  });

  it('registers Remand and Inquest in DOCS_PRODUCTS', () => {
    expect(DOCS_PRODUCTS.map((product) => product.id)).toEqual(['remand', 'inquest']);
    expect(DOCS_PRODUCTS.map((product) => product.llmsFullPath)).toEqual([
      '/docs/remand/llms-full.txt',
      '/docs/inquest/llms-full.txt',
    ]);
  });

  it('enumerates 33 doc slugs, 78 canonical routes, and 79 prerender routes', () => {
    expect(ALL_DOC_SLUGS).toHaveLength(33);
    expect(new Set(ALL_DOC_SLUGS).size).toBe(33);

    expect(ALL_CANONICAL_ROUTES).toHaveLength(78);
    expect(new Set(ALL_CANONICAL_ROUTES).size).toBe(78);
    expect(ALL_CANONICAL_ROUTES).not.toContain('/404');

    expect(ALL_PRERENDER_ROUTES).toHaveLength(79);
    expect(ALL_PRERENDER_ROUTES).toContain('/404');

    expect(isValidDocSlug('inquest/rules/hard-defects')).toBe(true);
    expect(isValidDocSlug('remand/mcp')).toBe(true);
    expect(isValidDocSlug('unknown/page')).toBe(false);
  });
});

describe('sidebar, breadcrumbs, and pagination', () => {
  it('exposes sidebar groups for remand and inquest totaling 33 pages', () => {
    const remandCount = getSidebarGroups('remand').reduce(
      (total, group) => total + group.items.length,
      0,
    );
    const inquestCount = getSidebarGroups('inquest').reduce(
      (total, group) => total + group.items.length,
      0,
    );

    expect(remandCount).toBe(12);
    expect(inquestCount).toBe(21);
  });

  it('builds localized breadcrumbs rooted under /docs and /zh-cn/docs', () => {
    expect(getBreadcrumbs('remand', 'en')).toEqual([
      { label: 'Docs', href: '/docs' },
      { label: 'Remand', href: null },
    ]);

    expect(getBreadcrumbs('inquest/rules/hard-defects', 'zh-cn')).toEqual([
      { label: '文档', href: '/zh-cn/docs' },
      { label: 'Inquest', href: '/zh-cn/docs/inquest' },
      { label: '规则参考', href: '/zh-cn/docs/inquest/rules' },
      { label: '硬性缺陷', href: null },
    ]);

    expect(getBreadcrumbs('unknown/slug', 'en')).toEqual([]);
  });

  it('builds prev/next pagination scoped to each product under /docs and /zh-cn/docs', () => {
    expect(getPagination('remand', 'en')).toEqual({
      prev: null,
      next: { label: 'Installation', href: '/docs/remand/installation' },
    });

    expect(getPagination('remand/ci-and-troubleshooting', 'zh-cn')).toEqual({
      prev: { label: 'MCP 与 Agent 插件', href: '/zh-cn/docs/remand/mcp' },
      next: null,
    });
  });
});
