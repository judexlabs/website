import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

const DIST_DIR = path.resolve(import.meta.dirname, '../../dist');

const EXPECTED_RULE_IDS = [
  'layout/horizontal-overflow',
  'layout/silent-text-clipping',
  'layout/hit-test-occlusion',
  'layout/element-collision',
  'style/low-contrast',
  'layout/distorted-image',
  'style/palette-disorder',
  'layout/spacing-rhythm',
  'layout/micro-misalignment',
  'style/weak-hierarchy',
  'layout/small-touch-target',
  'layout/stacking-z-index',
  'interaction/missing-state-feedback',
  'interaction/form-usability',
] as const;

const EXPECTED_MCP_REPO_URL = 'https://github.com/judexlabs/inquest-mcp';

const EXPECTED_MCP_FALLBACK_URL =
  'https://github.com/judexlabs/inquest-mcp/blob/release/INSTALL.md#4-pre-release--local-checkout-fallback-contributors';

const EXPECTED_PERMISSIONS = [
  'sidePanel',
  'tabs',
  'activeTab',
  'scripting',
  'storage',
  'alarms',
  'http://*/*',
  'https://*/*',
] as const;

const SCANNED_EXTENSIONS = new Set(['.html', '.txt', '.xml', '.js', '.css']);

const FORBIDDEN_DIST_SUBSTRINGS = [
  'href="#"',
  'javascript:void(0)',
  'animate-pulse',
  '/Users/',
  'file:../',
  '@judexlabs/core',
  '@judexlabs/inquest-core',
  '@judexlabs/inquest-extension',
  'normalizeThemePatch',
  'litingyes/judex',
  'optical-crosshair',
  '@base-ui/react',
] as const;

function readBuiltRoute(relativePath: string) {
  const fullPath = path.join(DIST_DIR, relativePath);

  if (!existsSync(fullPath)) {
    throw new Error(`Missing built route "dist/${relativePath}". Run "pnpm build" first.`);
  }

  return readFileSync(fullPath, 'utf8');
}

function collectTextAssets(directory: string): string[] {
  const entries = readdirSync(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...collectTextAssets(fullPath));
    } else if (entry.isFile() && SCANNED_EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

function extractXmlLocs(xml: string) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((match) => (match[1] ?? '').trim());
}

function extractJsonLd(html: string) {
  const matches = [
    ...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
  ];

  return matches.map((match) => JSON.parse(match[1] ?? '{}') as Record<string, unknown>);
}

function assertSharedSeoMetadata(html: string, routeLabel: string) {
  expect(html, `${routeLabel} canonical link`).toMatch(/<link[^>]+rel=["']canonical["']/i);

  expect(html, `${routeLabel} og:image`).toMatch(
    /<meta[^>]+property=["']og:image["'][^>]+content=["']https:\/\/judexlabs\.com\/og-image\.png["']/i,
  );

  const jsonLdEntries = extractJsonLd(html);
  const organization = jsonLdEntries.find((entry) => entry['@type'] === 'Organization');

  expect(organization, `${routeLabel} Organization JSON-LD`).toBeDefined();
  expect(organization?.name).toBe('Judex Labs');
  expect(organization?.url).toBe('https://judexlabs.com');
  expect(JSON.stringify(organization)).toContain('support@judexlabs.com');
}

describe('built static homepage, legal, GEO, and 404 routes', () => {
  it('emits shared canonical, OG image, and Organization JSON-LD metadata on all HTML routes', () => {
    const routes = [
      'index.html',
      'privacy/index.html',
      'privacy/inquest/index.html',
      '404.html',
    ] as const;

    for (const route of routes) {
      assertSharedSeoMetadata(readBuiltRoute(route), route);
    }
  });

  it('prerenders complete homepage content, 14 rule IDs, JSON-LD, store fallbacks, and roadmap copy', () => {
    const html = readBuiltRoute('index.html');

    expect(html).toMatch(/<h1[\s>]/i);
    expect(html).toContain('The ruthless judge for the AI Agent era.');
    expect(html).toContain('3 VETO');
    expect(html).toContain('1 WARN');

    for (const ruleId of EXPECTED_RULE_IDS) {
      expect(html, `rule ${ruleId}`).toContain(ruleId);
    }

    const jsonLdEntries = extractJsonLd(html);
    const appJsonLd = jsonLdEntries.find((entry) => entry['@type'] === 'SoftwareApplication');

    expect(appJsonLd, 'SoftwareApplication JSON-LD').toBeDefined();
    expect(appJsonLd?.name).toBe('Inquest');
    expect(appJsonLd?.applicationCategory).toBe('DeveloperApplication');
    expect(appJsonLd?.operatingSystem).toBe('Google Chrome');
    expect(appJsonLd?.softwareVersion).toBe('0.1.0');

    const offers = appJsonLd?.offers as Record<string, unknown> | undefined;

    expect(offers?.['@type']).toBe('Offer');
    expect(offers?.price).toBe('0');
    expect(offers?.priceCurrency).toBe('USD');

    expect(html).toContain('Store Review Pending');
    expect(html).toContain('href="https://docs.judexlabs.com"');
    expect(html).toContain('href="https://docs.judexlabs.com/inquest/rules"');

    expect(html).toContain('href="https://docs.judexlabs.com/inquest/rules/hard-defects"');

    expect(html).toContain('href="https://docs.judexlabs.com/inquest/rules/visual-order"');

    expect(html).toContain('href="https://docs.judexlabs.com/inquest/rules/interaction-craft"');

    expect(html).toContain(
      'href="https://github.com/judexlabs/inquest-mcp/blob/release/INSTALL.md"',
    );

    expect(html).toContain(`href="${EXPECTED_MCP_REPO_URL}"`);
    expect(html).toContain('href="/privacy/inquest"');
    expect(html).not.toContain(`href="${EXPECTED_MCP_FALLBACK_URL}"`);
    expect(html).not.toContain('awaiting npm publication');

    expect(html).toContain('Available Now');
    expect(html).toContain('Upcoming');

    const installMatch = html.match(/<section[^>]+id=["']install["'][\s\S]*?<\/section>/i);

    expect(installMatch, '#install section').not.toBeNull();

    const installHtml = installMatch?.[0] ?? '';

    expect(installHtml).not.toMatch(
      /\b(buy now|subscribe|join waitlist|start free trial|add to cart)\b/i,
    );

    for (const removed of [
      'Firefox Add-ons',
      'Edge Add-ons',
      'Microsoft Edge',
      'data_collection_permissions',
      'about:addons',
    ]) {
      expect(html, `index.html must not contain ${removed}`).not.toContain(removed);
    }
  });

  it('ships zero forbidden patterns, leaks, dead anchors, or local paths in dist text assets', () => {
    const assets = collectTextAssets(DIST_DIR);

    expect(assets.length).toBeGreaterThan(0);

    for (const filePath of assets) {
      const relative = path.relative(DIST_DIR, filePath);
      const content = readFileSync(filePath, 'utf8');

      for (const forbidden of FORBIDDEN_DIST_SUBSTRINGS) {
        expect(content, `${relative} must not contain ${forbidden}`).not.toContain(forbidden);
      }
    }
  });

  it('publishes valid robots.txt, llms.txt, and slashless sitemap excluding /404', () => {
    const robots = readBuiltRoute('robots.txt');

    expect(robots).toContain('https://judexlabs.com/sitemap-index.xml');

    const llms = readBuiltRoute('llms.txt');

    expect(llms).toContain('https://docs.judexlabs.com');
    expect(llms).toContain('/privacy/inquest');
    expect(llms).toContain('judexlabs/inquest-mcp');

    const sitemapIndex = readBuiltRoute('sitemap-index.xml');
    const childUrls = extractXmlLocs(sitemapIndex);

    expect(childUrls.length).toBeGreaterThan(0);

    const pageUrls: string[] = [];

    for (const childUrl of childUrls) {
      const childPath = new URL(childUrl).pathname.replace(/^\/+/, '');
      const childXml = readBuiltRoute(childPath);

      pageUrls.push(...extractXmlLocs(childXml));
    }

    expect(pageUrls).toContain('https://judexlabs.com/');
    expect(pageUrls).toContain('https://judexlabs.com/privacy');
    expect(pageUrls).toContain('https://judexlabs.com/privacy/inquest');
    expect(pageUrls).not.toContain('https://judexlabs.com/privacy/');
    expect(pageUrls).not.toContain('https://judexlabs.com/privacy/inquest/');

    for (const url of pageUrls) {
      expect(url, `sitemap excludes /404: ${url}`).not.toMatch(/\/404\/?$/);
    }
  });

  it('ships zero client JS islands and complete operator/retention copy on /privacy', () => {
    const html = readBuiltRoute('privacy/index.html');

    expect(html).not.toContain('<astro-island');
    expect(html).toContain('independent developer project');
    expect(html).toContain('3 months');
    expect(html).toContain('30 days');
    expect(html).toContain('privacy@judexlabs.com');
    expect(html).toContain('support@judexlabs.com');
    expect(html).toContain('href="/privacy/inquest"');

    const normalized = html.toLowerCase();

    expect(normalized).not.toContain('cookie-banner');
    expect(normalized).not.toContain('cookie banner');
    expect(normalized).not.toContain('accept cookies');
    expect(normalized).not.toContain('cookie consent');
    expect(normalized).not.toContain('google-analytics');
    expect(normalized).not.toContain('googletagmanager');
    expect(normalized).not.toContain('gtag(');
  });

  it('ships zero client JS islands and complete store-parity disclosures on /privacy/inquest', () => {
    const html = readBuiltRoute('privacy/inquest/index.html');

    expect(html).not.toContain('<astro-island');
    expect(html).toContain('Inquest Side Panel');
    expect(html).toContain('independent developer project');
    expect(html).toContain('3 months');
    expect(html).toContain('30 days');
    expect(html).toContain('privacy@judexlabs.com');
    expect(html).toContain('support@judexlabs.com');
    expect(html).toContain('ws://127.0.0.1');
    expect(html).toContain('websiteContent');
    expect(html).toContain('On-Demand SEO/GEO Network Probe');
    expect(html).toContain('/robots.txt');
    expect(html).toContain('/llms.txt');
    expect(html).toContain('Optional BYOK AI SEO/GEO Suggestions');
    expect(html).toContain('no screenshot');
    expect(html).toContain('href="/privacy"');

    for (const permission of EXPECTED_PERMISSIONS) {
      expect(html, `permission ${permission}`).toContain(permission);
    }

    for (const removed of [
      'Firefox Add-ons',
      'Edge Add-ons',
      'Microsoft Edge',
      'data_collection_permissions',
      'about:addons',
    ]) {
      expect(html, `privacy/inquest must not contain ${removed}`).not.toContain(removed);
    }
  });

  it('redirects /privacy/browser-extension to /privacy/inquest via Cloudflare _redirects without emitting legacy HTML', () => {
    const redirects = readBuiltRoute('_redirects');

    expect(redirects).toContain('/privacy/browser-extension /privacy/inquest 301');
    expect(existsSync(path.join(DIST_DIR, 'privacy/browser-extension/index.html'))).toBe(false);
  });

  it('marks /404 as noindex with zero client JS islands', () => {
    const html = readBuiltRoute('404.html');

    expect(html).toMatch(/<meta[^>]+name=["']robots["'][^>]+content=["']noindex["']/i);
    expect(html).not.toContain('<astro-island');
  });

  it('emits dual-theme anti-FOUC script, color-scheme meta, popover reset, and zero native <select> on all routes', () => {
    const routes = [
      'index.html',
      'privacy/index.html',
      'privacy/inquest/index.html',
      '404.html',
    ] as const;

    for (const route of routes) {
      const html = readBuiltRoute(route);

      expect(html, `${route} color-scheme meta`).toContain(
        '<meta name="color-scheme" content="light dark">',
      );

      expect(html, `${route} anti-FOUC storage key`).toContain('judex-website-theme');
      expect(html, `${route} hamur-menu switcher`).toContain('<hamur-menu');

      expect(html, `${route} hamur-menu-positioner starts hidden`).toMatch(
        /<hamur-menu-positioner\b[^>]*\bhidden\b/i,
      );

      const indicatorTags = html.match(/<hamur-menu-radio-item-indicator\b[^>]*>/gi) ?? [];

      expect(indicatorTags, `${route} 3 radio indicators`).toHaveLength(3);

      for (const tag of indicatorTags) {
        expect(tag, `${route} radio indicator starts hidden`).toMatch(/\bhidden\b/i);
      }

      expect(html, `${route} must not contain native <select>`).not.toMatch(/<select[\s>]/i);
    }

    const cssFiles = collectTextAssets(path.join(DIST_DIR, '_astro')).filter((filePath) =>
      filePath.endsWith('.css'),
    );

    expect(cssFiles.length).toBeGreaterThan(0);

    const combinedCss = cssFiles.map((filePath) => readFileSync(filePath, 'utf8')).join('\n');

    expect(combinedCss).toContain(':where([popover])');
    expect(combinedCss).toContain(':not(:defined)');
  });
});
