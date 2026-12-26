import fs from 'node:fs';
import path from 'node:path';
import { parseConfigFileTextToJson } from 'typescript';
import { describe, expect, it } from 'vite-plus/test';
import { ALL_CANONICAL_ROUTES, EN_CANONICAL_ROUTES } from '@/config/routes';
import { SITE_CONFIG } from '@/config/site';
import { getAlternateUrls, getCanonicalUrl, toSitePath } from '@/i18n/urls';
import { validateEcosystemCatalog } from '@/lib/ecosystem/catalog';
import { SAME_HOST_REDIRECTS } from '@/lib/redirects';
import {
  CONTRACTS,
  readDistFile,
  readRepoFile,
  readRouteHtml,
  walkFiles,
} from './contracts.fixture';

const { distDir, repoRoot } = CONTRACTS;
const EXPECTED_PER_LOCALE = EN_CANONICAL_ROUTES.length;
const EXPECTED_CANONICAL = ALL_CANONICAL_ROUTES.length;
const EXPECTED_HTML = EXPECTED_CANONICAL + 1;

function extractJsonLd(html: string) {
  return [
    ...html.matchAll(
      /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ].map((match) => JSON.parse(match[1] ?? '{}') as Record<string, unknown>);
}

function getIdsFromFile(filePath: string, cache: Map<string, Set<string>>) {
  let cached = cache.get(filePath);

  if (cached === undefined) {
    const content = fs.readFileSync(filePath, 'utf8');

    cached = new Set([...content.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1] ?? ''));
    cache.set(filePath, cached);
  }

  return cached;
}

function resolveHtmlTarget(pathname: string) {
  const clean = pathname.replace(/^\/+|\/+$/g, '');

  if (clean === '') {
    return path.join(distDir, 'index.html');
  }

  if (clean === '404') {
    return path.join(distDir, '404.html');
  }

  return path.join(distDir, clean, 'index.html');
}

function parseSitemapUrlBlocks(xml: string) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => {
    const block = match[1] ?? '';
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim() ?? '';
    const alternates = new Map(
      [...block.matchAll(/<xhtml:link\b[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"[^>]*\/?>/g)].map(
        (alt) => [alt[1] ?? '', alt[2] ?? ''],
      ),
    );

    return { loc, alternates };
  });
}

describe('built artifacts, sitemap, redirects, headers, and ecosystem.json', () => {
  it('emits exactly 9 HTML files (4 EN + 4 ZH-CN + flat 404.html) and required static endpoints', () => {
    expect(EXPECTED_PER_LOCALE).toBe(4);
    expect(EXPECTED_CANONICAL).toBe(8);
    expect(EXPECTED_HTML).toBe(9);
    expect(fs.existsSync(path.join(distDir, '404'))).toBe(false);

    const requiredFiles = [
      'index.html',
      'docs/index.html',
      'privacy/index.html',
      'privacy/inquest/index.html',
      'zh-cn/index.html',
      'zh-cn/docs/index.html',
      'zh-cn/privacy/index.html',
      'zh-cn/privacy/inquest/index.html',
      '404.html',
      'llms.txt',
      'llms-full.txt',
      'sitemap.xml',
      'robots.txt',
      '_redirects',
      '_headers',
      'ecosystem.json',
    ];

    for (const rel of requiredFiles) {
      expect(fs.existsSync(path.join(distDir, rel)), `expected dist/client/${rel}`).toBe(true);
    }

    const removedFiles = [
      'pagefind',
      'docs/inquest',
      'docs/remand',
      'zh-cn/docs/inquest',
      'zh-cn/docs/remand',
      'inquest',
      'remand',
      'zh-cn/inquest',
      'zh-cn/remand',
      'browser-extension',
      'privacy/browser-extension',
      'docs/zh-cn',
      'zh-cn/browser-extension',
      'zh-cn/privacy/browser-extension',
      'llms-small.txt',
      '_llms-txt',
    ];

    for (const rel of removedFiles) {
      expect(fs.existsSync(path.join(distDir, rel)), `${rel} must not exist`).toBe(false);
    }

    const htmlFiles = walkFiles(distDir).filter((file) => file.endsWith('.html'));

    expect(htmlFiles).toHaveLength(EXPECTED_HTML);
  });

  it('ships exact 26 ordered 301 _redirects and deduplicated _headers', () => {
    const redirectLines = readDistFile('_redirects')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith('#'));

    const expectedLines = SAME_HOST_REDIRECTS.map(
      (rule) => `${rule.from} ${rule.to} ${rule.status}`,
    );

    expect(redirectLines).toEqual(expectedLines);
    expect(redirectLines).toHaveLength(26);
    expect(
      redirectLines.indexOf(
        '/docs/inquest/llms-full.txt https://inquest.judexlabs.com/llms-full.txt 301',
      ),
    ).toBeLessThan(
      redirectLines.indexOf('/docs/inquest/* https://inquest.judexlabs.com/docs/:splat 301'),
    );
    expect(
      redirectLines.indexOf(
        '/docs/remand/llms-full.txt https://remand.judexlabs.com/llms-full.txt 301',
      ),
    ).toBeLessThan(
      redirectLines.indexOf('/docs/remand/* https://remand.judexlabs.com/docs/:splat 301'),
    );
    expect(
      redirectLines.indexOf(
        '/browser-extension/workflows/inquest https://inquest.judexlabs.com/docs/workflows/audit 301',
      ),
    ).toBeLessThan(
      redirectLines.indexOf('/browser-extension/* https://inquest.judexlabs.com/docs/:splat 301'),
    );

    const robots = readDistFile('robots.txt');

    expect(robots).toContain('Sitemap: https://judexlabs.com/sitemap.xml');
    expect(robots).not.toContain('sitemap-index.xml');
  });

  it('emits valid 7-product static /ecosystem.json with deduplicated _headers CORS and zero Worker invocations', () => {
    const rawCatalog = JSON.parse(readDistFile('ecosystem.json')) as unknown;
    const validated = validateEcosystemCatalog(rawCatalog);

    expect(validated).not.toBeNull();
    expect(validated?.items.map((item) => [item.id, item.status])).toEqual([
      ['docket', 'live'],
      ['remand', 'live'],
      ['inquest', 'live'],
      ['rubric', 'live'],
      ['miter', 'dev'],
      ['assize', 'dev'],
      ['rostra', 'dev'],
    ]);

    const headersRaw = readDistFile('_headers');
    const blocks: Array<{ route: string; headers: string[] }> = [];

    for (const line of headersRaw.split(/\r?\n/)) {
      const trimmed = line.trim();

      if (trimmed === '' || trimmed.startsWith('#')) {
        continue;
      }

      if (/^\S/.test(line)) {
        blocks.push({ route: trimmed, headers: [] });
      } else {
        blocks.at(-1)?.headers.push(trimmed);
      }
    }

    expect(blocks).toEqual([
      {
        route: '/*',
        headers: [
          'X-Content-Type-Options: nosniff',
          'Referrer-Policy: strict-origin-when-cross-origin',
          'X-Frame-Options: DENY',
        ],
      },
      {
        route: '/ecosystem.json',
        headers: [
          'Access-Control-Allow-Origin: *',
          'Cache-Control: public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
        ],
      },
    ]);

    const parsedWrangler = parseConfigFileTextToJson(
      'wrangler.jsonc',
      readRepoFile('wrangler.jsonc'),
    );

    expect(parsedWrangler.error).toBeUndefined();
    const wranglerConfig = parsedWrangler.config as {
      assets?: { run_worker_first?: unknown };
    };

    expect(wranglerConfig.assets?.run_worker_first).toEqual(['/api/*']);
  });

  it('emits 8 slashless sitemap.xml URLs with en/zh-Hans/x-default hreflang alternates on every entry', () => {
    const xml = readDistFile('sitemap.xml');

    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    const entries = parseSitemapUrlBlocks(xml);

    expect(entries).toHaveLength(EXPECTED_CANONICAL);
    const byLoc = new Map(entries.map((entry) => [entry.loc, entry.alternates]));

    for (const entry of entries) {
      expect(entry.loc).toMatch(/^https:\/\/judexlabs\.com(\/|$)/);
      expect(entry.loc).not.toContain('/404');
    }

    const trailingSlashLocs = entries
      .map((entry) => entry.loc)
      .filter((loc) => loc !== 'https://judexlabs.com/' && loc.endsWith('/'));

    expect(trailingSlashLocs).toEqual([]);

    for (const route of ALL_CANONICAL_ROUTES) {
      const loc = getCanonicalUrl(route);
      const expected = getAlternateUrls(route);
      const actual = byLoc.get(loc);

      expect(actual, `missing sitemap entry ${loc}`).toBeDefined();
      expect(actual?.get('en'), `${loc} en alternate`).toBe(expected.en);
      expect(actual?.get('zh-Hans'), `${loc} zh-Hans alternate`).toBe(expected.zhHans);
      expect(actual?.get('x-default'), `${loc} x-default alternate`).toBe(expected.xDefault);
    }
  });
});

describe('HTML metadata, portal routes, and 404 hygiene', () => {
  it('emits matching lang, single title, slashless canonical, hreflang, OG, JSON-LD, and theme script on all 8 canonical pages', () => {
    for (const route of EN_CANONICAL_ROUTES) {
      const alternates = getAlternateUrls(route);

      for (const locale of CONTRACTS.locales) {
        const localized = toSitePath(route, locale.id);
        const expectedCanonical = getCanonicalUrl(localized);
        const html = readRouteHtml(localized);

        expect(html, `${localized} html lang`).toContain(`<html lang="${locale.htmlLang}"`);

        const titles = [...html.matchAll(/<title[^>]*>([^<]*)<\/title>/gi)];

        expect(titles, `${localized} single <title>`).toHaveLength(1);
        expect(html, `${localized} canonical`).toContain(
          `<link rel="canonical" href="${expectedCanonical}"/>`,
        );
        expect(html, `${localized} hreflang en`).toContain(
          `<link rel="alternate" hrefLang="en" href="${alternates.en}"/>`,
        );
        expect(html, `${localized} hreflang zh-Hans`).toContain(
          `<link rel="alternate" hrefLang="zh-Hans" href="${alternates.zhHans}"/>`,
        );
        expect(html, `${localized} hreflang x-default`).toContain(
          `<link rel="alternate" hrefLang="x-default" href="${alternates.xDefault}"/>`,
        );
        expect(html, `${localized} og:image`).toContain(
          '<meta property="og:image" content="https://judexlabs.com/og-image.png"/>',
        );
        expect(html, `${localized} color-scheme`).toContain(
          '<meta name="color-scheme" content="light dark"/>',
        );
        expect(html, `${localized} anti-FOUC key`).toContain('judex-theme');

        const organization = extractJsonLd(html).find((item) => item['@type'] === 'Organization');

        expect(organization, `${localized} Organization JSON-LD`).toBeDefined();
        expect(organization?.name).toBe('Judex Labs');
        expect(organization?.url).toBe('https://judexlabs.com');
      }
    }

    const notFound = readRouteHtml('/404');

    expect(notFound).toMatch(/<meta\b[^>]*name=["']robots["'][^>]*content=["']noindex["']/i);
    expect(notFound).not.toContain('rel="canonical"');
    expect(notFound).not.toMatch(/<link\b[^>]*hreflang=/i);
    expect(notFound).toContain('href="https://remand.judexlabs.com"');
    expect(notFound).toContain('href="https://inquest.judexlabs.com"');
  });

  it('renders portal home, docs directory, and privacy pages with subdomain links and no volatile extension version', () => {
    const home = readRouteHtml('/');

    expect(home).toContain('Quality and taste infrastructure for the AI era.');
    expect(home).toContain(`href="${SITE_CONFIG.charterUrl}"`);
    expect(home).toContain('href="https://docket.judexlabs.com"');
    expect(home).toContain('href="https://remand.judexlabs.com"');
    expect(home).toContain('href="https://inquest.judexlabs.com"');
    expect(home).toContain('href="https://rubric.judexlabs.com"');
    expect(home).toContain('href="https://github.com/judexlabs/miter"');
    expect(home).toContain('href="https://github.com/judexlabs/assize"');
    expect(home).toContain('href="https://github.com/judexlabs/rostra"');
    expect(home).toContain('href="/docs"');
    expect(home).toContain('href="/llms.txt"');
    expect(home).toContain('href="/ecosystem.json"');
    expect(home).toContain('href="/privacy"');

    for (const locale of CONTRACTS.locales) {
      const hub = readRouteHtml(toSitePath('/docs', locale.id));
      const titles = [...hub.matchAll(/<title[^>]*>([^<]*)<\/title>/gi)].map((m) => m[1]);

      expect(titles).toEqual([locale.docsHubTitle]);
      expect(hub).toContain('https://remand.judexlabs.com/llms-full.txt');
      expect(hub).toContain('https://inquest.judexlabs.com/llms-full.txt');
      expect(hub).toContain('https://rubric.judexlabs.com/llms.txt');
      expect(hub).toContain('https://docket.judexlabs.com/llms.txt');
    }

    const privacy = readRouteHtml('/privacy');
    const privacyInquest = readRouteHtml('/privacy/inquest');

    expect(privacy).toContain('privacy@judexlabs.com');
    expect(privacyInquest).toContain('https://id.judexlabs.com');
    expect(privacyInquest).not.toContain('0.4.0');
  });
});

describe('bilingual link scoping and HTML integrity', () => {
  it('prevents unprefixed internal <a> links in dist/client/zh-cn/** outside switcher and shared corpora', () => {
    const zhFiles = walkFiles(path.join(distDir, 'zh-cn')).filter((file) => file.endsWith('.html'));

    expect(zhFiles).toHaveLength(EXPECTED_PER_LOCALE);
    const violations: string[] = [];

    for (const file of zhFiles) {
      const html = fs.readFileSync(file, 'utf8');
      const rel = path.relative(repoRoot, file);

      for (const match of html.matchAll(/<a\b([^>]*\bhref="(\/[^"]*)"[^>]*)>/gi)) {
        const attrs = match[1] ?? '';
        const href = match[2] ?? '';

        if (
          href.startsWith('/zh-cn') ||
          CONTRACTS.sharedRootEndpoints.has(href) ||
          /\bhreflang="en"/i.test(attrs) ||
          href.startsWith('/assets/')
        ) {
          continue;
        }

        violations.push(`${rel}: unprefixed ZH-CN link "${href}"`);
      }
    }

    expect(violations).toEqual([]);
  });

  it('keeps zero empty SVGs, broken internal links/anchors, native <select>, nested/empty <p>, or literal **', () => {
    const htmlFiles = walkFiles(distDir).filter((file) => file.endsWith('.html'));
    const idCache = new Map<string, Set<string>>();
    const issues: string[] = [];

    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      const rel = path.relative(repoRoot, file);

      if (/<svg\b[^>]*>\s*<\/svg>/i.test(html)) {
        issues.push(`${rel}: empty <svg></svg>`);
      }

      if (/<select\b/i.test(html)) {
        issues.push(`${rel}: native <select>`);
      }

      if (/<p>\s*<p\b/i.test(html) || /<p>\s*<\/p>/i.test(html)) {
        issues.push(`${rel}: nested or empty <p>`);
      }

      for (const match of html.matchAll(/href="(#[^"]*)"/g)) {
        const rawHref = match[1] ?? '';
        const hash = decodeURIComponent(rawHref.slice(1));

        if (hash.length > 0 && !getIdsFromFile(file, idCache).has(hash)) {
          issues.push(`${rel}: broken same-page anchor "${rawHref}"`);
        }
      }

      for (const match of html.matchAll(/href="(\/(?!\/)[^"]*)"/g)) {
        const rawHref = match[1] ?? '';
        const [pathname = '', rawHash] = rawHref.split('#');
        const cleanPath = pathname.split('?')[0] ?? '';

        if (
          cleanPath.endsWith('.txt') ||
          cleanPath.endsWith('.xml') ||
          cleanPath.endsWith('.json') ||
          cleanPath.endsWith('.svg') ||
          cleanPath.endsWith('.png') ||
          cleanPath.startsWith('/assets/')
        ) {
          const assetFile = path.join(distDir, cleanPath.replace(/^\/+/, ''));

          if (!fs.existsSync(assetFile)) {
            issues.push(`${rel}: missing static target "${rawHref}"`);
          }

          continue;
        }

        const targetFile = resolveHtmlTarget(cleanPath);

        if (!fs.existsSync(targetFile)) {
          issues.push(`${rel}: broken internal link "${rawHref}"`);
          continue;
        }

        if (rawHash !== undefined && rawHash.length > 0) {
          const hash = decodeURIComponent(rawHash);

          if (!getIdsFromFile(targetFile, idCache).has(hash)) {
            issues.push(`${rel}: broken internal anchor "${rawHref}"`);
          }
        }
      }
    }

    for (const route of ALL_CANONICAL_ROUTES) {
      const html = readRouteHtml(route);
      const region =
        html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i) ??
        html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);

      expect(region, `${route} should render <article> or <main>`).not.toBeNull();
      const prose = (region?.[1] ?? '')
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, '')
        .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, '')
        .replace(/<[^>]+>/g, '');

      if (prose.includes('**')) {
        issues.push(`${route}: literal ** in rendered prose`);
      }
    }

    expect(issues).toEqual([]);
  });
});
