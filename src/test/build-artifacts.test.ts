import fs from 'node:fs';
import path from 'node:path';
import { parseConfigFileTextToJson } from 'typescript';
import { describe, expect, it } from 'vite-plus/test';
import { ALL_CANONICAL_ROUTES, EN_CANONICAL_ROUTES } from '@/config/routes';
import { SITE_CONFIG } from '@/config/site';
import { getAlternateUrls, getCanonicalUrl, toSitePath } from '@/i18n/urls';
import { validateEcosystemCatalog } from '@/lib/ecosystem/catalog';
import { SAME_HOST_REDIRECTS } from '@/lib/redirects';
import { renderRuleIndexRows } from '@/lib/upstream-markdown';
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

describe('built artifacts, sitemap, redirects, headers, and Pagefind', () => {
  it('emits exactly 79 HTML files (39 EN + 39 ZH-CN + flat 404.html) and required static endpoints', () => {
    expect(EXPECTED_PER_LOCALE).toBe(39);
    expect(EXPECTED_CANONICAL).toBe(78);
    expect(EXPECTED_HTML).toBe(79);
    expect(fs.existsSync(path.join(distDir, '404'))).toBe(false);

    const requiredFiles = [
      'index.html',
      'zh-cn/index.html',
      '404.html',
      'llms.txt',
      'llms-full.txt',
      'docs/inquest/llms-full.txt',
      'docs/remand/llms-full.txt',
      'sitemap.xml',
      'robots.txt',
      '_redirects',
      '_headers',
      'ecosystem.json',
    ];

    for (const rel of requiredFiles) {
      expect(fs.existsSync(path.join(distDir, rel)), `expected dist/client/${rel}`).toBe(true);
    }

    for (const route of ALL_CANONICAL_ROUTES) {
      const target = resolveHtmlTarget(route);

      expect(fs.existsSync(target), `expected ${path.relative(repoRoot, target)}`).toBe(true);
    }

    const htmlFiles = walkFiles(distDir).filter((file) => file.endsWith('.html'));

    expect(htmlFiles).toHaveLength(EXPECTED_HTML);
  });

  it('ships ordered 301 _redirects without shadowed legacy directories and emits org _headers', () => {
    for (const shadowed of [
      'browser-extension',
      'privacy/browser-extension',
      'docs/zh-cn',
      'zh-cn/browser-extension',
      'zh-cn/privacy/browser-extension',
      'inquest/llms-full.txt',
      'remand/llms-full.txt',
      'llms-small.txt',
      '_llms-txt',
    ]) {
      expect(fs.existsSync(path.join(distDir, shadowed)), `${shadowed} must not exist`).toBe(false);
    }

    const redirectLines = readDistFile('_redirects')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith('#'));

    const expectedLines = SAME_HOST_REDIRECTS.map(
      (rule) => `${rule.from} ${rule.to} ${rule.status}`,
    );

    expect(redirectLines).toEqual(expectedLines);
    expect(redirectLines).toHaveLength(12);
    expect(
      redirectLines.indexOf(
        '/browser-extension/workflows/inquest /docs/inquest/workflows/audit 301',
      ),
    ).toBeLessThan(redirectLines.indexOf('/browser-extension/* /docs/inquest/:splat 301'));
    expect(
      redirectLines.indexOf(
        '/zh-cn/browser-extension/workflows/inquest /zh-cn/docs/inquest/workflows/audit 301',
      ),
    ).toBeLessThan(
      redirectLines.indexOf('/zh-cn/browser-extension/* /zh-cn/docs/inquest/:splat 301'),
    );

    const headers = readDistFile('_headers');

    expect(headers).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(headers).toContain('X-Frame-Options: DENY');

    const robots = readDistFile('robots.txt');

    expect(robots).toContain('Sitemap: https://judexlabs.com/sitemap.xml');
    expect(robots).not.toContain('sitemap-index.xml');
  });

  it('emits valid static /ecosystem.json with /ecosystem.json _headers CORS and zero Worker invocations', () => {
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
          'X-Content-Type-Options: nosniff',
          'Referrer-Policy: strict-origin-when-cross-origin',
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

  it('emits 78 slashless sitemap.xml URLs with en/zh-Hans/x-default hreflang alternates on every entry', () => {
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

  it('indexes 39 en and 39 zh-cn pages in Pagefind with zero unused UI bundles', () => {
    const pagefindDir = path.join(distDir, 'pagefind');

    expect(fs.statSync(pagefindDir).isDirectory()).toBe(true);
    const entry = JSON.parse(readDistFile('pagefind/pagefind-entry.json')) as {
      languages: Record<string, { page_count: number }>;
    };

    expect(Object.keys(entry.languages).toSorted()).toEqual(['en', 'zh-cn']);
    expect(entry.languages.en?.page_count).toBe(EXPECTED_PER_LOCALE);
    expect(entry.languages['zh-cn']?.page_count).toBe(EXPECTED_PER_LOCALE);

    const forbiddenAssets = walkFiles(pagefindDir)
      .map((file) => path.basename(file))
      .filter((name) => CONTRACTS.prunedPagefindPatterns.some((pattern) => pattern.test(name)));

    expect(forbiddenAssets).toEqual([]);
  });
});

describe('HTML metadata, portal entry routes, and 404 hygiene', () => {
  it('emits matching lang, single title, slashless canonical, hreflang, OG, JSON-LD, and theme script on all 78 canonical pages', () => {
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
    expect(notFound).toContain('href="/remand"');
    expect(notFound).toContain('href="/inquest"');
  });

  it('renders portal, Remand, Inquest, Docs hub, and privacy pages with valid JSON-LD and zero removed stores', () => {
    const chromeStoreUrl = SITE_CONFIG.stores.chrome.url ?? '';
    const home = readRouteHtml('/');

    expect(home).toContain('Quality and taste infrastructure for the AI era.');
    expect(home).toContain(`href="${SITE_CONFIG.charterUrl}"`);
    expect(home).toContain('href="https://docket.judexlabs.com"');
    expect(home).toContain('href="https://assize.judexlabs.com"');
    expect(home).toContain('href="/remand"');
    expect(home).toContain('href="/inquest"');
    expect(home).toContain('href="/docs"');
    expect(home).toContain('href="/llms.txt"');
    expect(home).toContain('href="/privacy"');

    const remand = readRouteHtml('/remand');
    const remandApp = extractJsonLd(remand).find((item) => item['@type'] === 'SoftwareApplication');

    expect(remandApp?.name).toBe('Remand');
    expect(remandApp?.softwareVersion).toBe(SITE_CONFIG.remandVersion);
    expect(remandApp?.url).toBe('https://judexlabs.com/remand');
    expect(remand).toContain('RMD-CFG-001');
    expect(remand).toContain('ESCALATE_TO_HUMAN');

    const inquest = readRouteHtml('/inquest');
    const inquestApp = extractJsonLd(inquest).find(
      (item) => item['@type'] === 'SoftwareApplication',
    );

    expect(inquestApp?.name).toBe('Inquest');
    expect(inquestApp?.softwareVersion).toBe(SITE_CONFIG.version);
    expect(inquestApp?.operatingSystem).toBe('Google Chrome');
    expect(inquest).toContain(`href="${chromeStoreUrl}"`);
    expect(inquest).toContain('Available Now');
    expect(inquest).toContain('Upcoming');
    expect(inquest).toContain('Inquest Pro');
    expect(inquest).not.toContain('Local Pro');
    expect(inquest).not.toContain('Store Review Pending');

    for (const removed of [
      'Firefox Add-ons',
      'Edge Add-ons',
      'Microsoft Edge',
      'data_collection_permissions',
      'about:addons',
    ]) {
      expect(inquest, `inquest must not contain ${removed}`).not.toContain(removed);
    }

    for (const locale of CONTRACTS.locales) {
      const hub = readRouteHtml(toSitePath('/docs', locale.id));
      const titles = [...hub.matchAll(/<title[^>]*>([^<]*)<\/title>/gi)].map((m) => m[1]);

      expect(titles).toEqual([locale.docsHubTitle]);
    }

    expect(readRouteHtml('/privacy')).toContain('privacy@judexlabs.com');
    expect(readRouteHtml('/privacy/inquest')).toContain('https://id.judexlabs.com');
  });
});

describe('bilingual link scoping, RuleIndexTable anchors, and HTML integrity', () => {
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
          /^\/(?:assets|pagefind)\//.test(href)
        ) {
          continue;
        }

        violations.push(`${rel}: unprefixed ZH-CN link "${href}"`);
      }
    }

    expect(violations).toEqual([]);
  });

  it('resolves every RuleIndexTable #anchor in EN and ZH-CN HTML to an existing id="..." on the target page', () => {
    const idCache = new Map<string, Set<string>>();
    const broken: string[] = [];

    for (const locale of CONTRACTS.locales) {
      for (const source of ['inquest-mcp', 'remand'] as const) {
        const indexRoute = toSitePath(
          source === 'remand' ? '/docs/remand/rules' : '/docs/inquest/rules',
          locale.id,
        );
        const indexHtml = readRouteHtml(indexRoute);
        const expectedRows = renderRuleIndexRows(source, locale.id);

        const hashHrefs = [...indexHtml.matchAll(/<table\b[\s\S]*?<\/table>/gi)].flatMap((tbl) =>
          [...tbl[0].matchAll(/href="([^"]+#[^"]+)"/g)].map((m) => m[1] ?? ''),
        );

        expect(hashHrefs).toHaveLength(expectedRows.length);

        for (const href of hashHrefs) {
          const [pathname = '', rawHash = ''] = href.split('#');
          const targetFile = resolveHtmlTarget(pathname);
          const hash = decodeURIComponent(rawHash);

          if (!fs.existsSync(targetFile) || !getIdsFromFile(targetFile, idCache).has(hash)) {
            broken.push(`${indexRoute}: broken RuleIndexTable anchor "${href}"`);
          }
        }
      }
    }

    expect(broken).toEqual([]);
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
          cleanPath.endsWith('.svg') ||
          cleanPath.endsWith('.png') ||
          cleanPath.startsWith('/assets/') ||
          cleanPath.startsWith('/pagefind/')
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
