import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

const DIST_DIR = path.resolve(import.meta.dirname, '../../dist');

const EXPECTED_ROUTES = [
  'index.html',
  'remand/index.html',
  'inquest/index.html',
  'privacy/index.html',
  'privacy/inquest/index.html',
  '404.html',
] as const;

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
  'design-drift/color-token-bypass',
  'design-drift/typography-drift',
  'design-drift/radius-scale-drift',
  'design-drift/forbidden-pattern',
  'slop/placeholder-or-dead-affordance',
  'slop/fake-live-telemetry',
  'slop/eyebrow-pill-spam',
  'slop/heavy-ai-decoration',
] as const;

const CHROME_STORE_URL =
  'https://chromewebstore.google.com/detail/inquest/copoohfadmcdadhdghbckfnhaocpniid';

const EXPECTED_MCP_REPO_URL = 'https://github.com/judexlabs/inquest-mcp';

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

  const organization = extractJsonLd(html).find((entry) => entry['@type'] === 'Organization');

  expect(organization, `${routeLabel} Organization JSON-LD`).toBeDefined();
  expect(organization?.name).toBe('Judex Labs');
  expect(organization?.url).toBe('https://judexlabs.com');
  expect(JSON.stringify(organization)).toContain('support@judexlabs.com');
}

describe('built multi-product portal, product entry, legal, GEO, and 404 routes', () => {
  it('emits shared canonical, OG image, and Organization JSON-LD metadata on all 6 HTML routes', () => {
    for (const route of EXPECTED_ROUTES) {
      assertSharedSeoMetadata(readBuiltRoute(route), route);
    }
  });

  it('prerenders a zero-island multi-product portal homepage linking Docket, Remand, Inquest, and Docs', () => {
    const html = readBuiltRoute('index.html');

    expect(html).not.toContain('<astro-island');
    expect(html).toContain('The ruthless judge for the AI Agent era.');
    expect(html).toContain('0.3.0 · Chrome Web Store (live 0.1.0)');
    expect(html).toContain('href="https://docket.judexlabs.com"');
    expect(html).toContain('href="/remand"');
    expect(html).toContain('href="/inquest"');
    expect(html).toContain('href="https://docs.judexlabs.com"');
    expect(html).toContain('href="https://docs.judexlabs.com/llms.txt"');
    expect(html).toContain('href="/privacy"');
    expect(html).not.toContain('href="#install"');
  });

  it('prerenders the Remand 0.1.0 entry page with verdict preview, stacks, install commands, and JSON-LD', () => {
    const html = readBuiltRoute('remand/index.html');

    expect(html).toContain('The agent-first verification gate.');

    for (const expected of [
      'RMD-CFG-001',
      'RMD-TST-004',
      'ESCALATE_TO_HUMAN',
      'BLAKE3',
      'install.sh',
      'cargo install remand-cli',
      '@judexlabs/remand-lint',
      'remand_check',
      'https://docs.judexlabs.com/remand',
      'https://docs.judexlabs.com/remand/rules',
      'https://docs.judexlabs.com/remand/configuration',
      'https://docs.judexlabs.com/remand/mcp',
    ]) {
      expect(html, `remand/index.html missing ${expected}`).toContain(expected);
    }

    const appJsonLd = extractJsonLd(html).find((entry) => entry['@type'] === 'SoftwareApplication');

    expect(appJsonLd?.name).toBe('Remand');
    expect(appJsonLd?.softwareVersion).toBe('0.1.0');
    expect(appJsonLd?.url).toBe('https://judexlabs.com/remand');
  });

  it('prerenders the Inquest 0.3.0 entry page with 22 rules, live Chrome Web Store link, and JSON-LD', () => {
    const html = readBuiltRoute('inquest/index.html');

    expect(html).toMatch(/<h1[\s>]/i);
    expect(html).toContain('3 VETO');
    expect(html).toContain('1 WARN');

    for (const ruleId of EXPECTED_RULE_IDS) {
      expect(html, `rule ${ruleId}`).toContain(ruleId);
    }

    const appJsonLd = extractJsonLd(html).find((entry) => entry['@type'] === 'SoftwareApplication');

    expect(appJsonLd?.name).toBe('Inquest');
    expect(appJsonLd?.applicationCategory).toBe('DeveloperApplication');
    expect(appJsonLd?.operatingSystem).toBe('Google Chrome');
    expect(appJsonLd?.softwareVersion).toBe('0.3.0');
    expect(appJsonLd?.url).toBe('https://judexlabs.com/inquest');

    expect(html).toContain(`href="${CHROME_STORE_URL}"`);
    expect(html).toContain('Add to Chrome');
    expect(html).not.toContain('Store Review Pending');
    expect(html).toContain('href="https://docs.judexlabs.com/inquest/rules"');
    expect(html).toContain('href="https://docs.judexlabs.com/inquest/rules/hard-defects"');
    expect(html).toContain('href="https://docs.judexlabs.com/inquest/rules/visual-order"');
    expect(html).toContain('href="https://docs.judexlabs.com/inquest/rules/interaction-craft"');
    expect(html).toContain('href="https://docs.judexlabs.com/inquest/rules/design-drift"');
    expect(html).toContain('href="https://docs.judexlabs.com/inquest/rules/slop"');
    expect(html).toContain(`href="${EXPECTED_MCP_REPO_URL}"`);
    expect(html).toContain('href="/privacy/inquest"');
    expect(html).toContain('Available Now');
    expect(html).toContain('Upcoming');
    expect(html).toContain('Inquest Pro');
    expect(html).not.toContain('Local Pro');

    for (const removed of [
      'Firefox Add-ons',
      'Edge Add-ons',
      'Microsoft Edge',
      'data_collection_permissions',
      'about:addons',
    ]) {
      expect(html, `inquest/index.html must not contain ${removed}`).not.toContain(removed);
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

  it('publishes valid robots.txt, multi-product llms.txt, and slashless sitemap for all 5 routes', () => {
    expect(readBuiltRoute('robots.txt')).toContain('https://judexlabs.com/sitemap-index.xml');

    const llms = readBuiltRoute('llms.txt');

    for (const expected of [
      'https://docket.judexlabs.com',
      'https://judexlabs.com/remand',
      'https://docs.judexlabs.com/remand',
      'https://judexlabs.com/inquest',
      'https://docs.judexlabs.com/inquest',
      CHROME_STORE_URL,
      'https://docs.judexlabs.com',
      '/privacy/inquest',
      'judexlabs/inquest-mcp',
    ]) {
      expect(llms, `llms.txt missing ${expected}`).toContain(expected);
    }

    const childUrls = extractXmlLocs(readBuiltRoute('sitemap-index.xml'));
    const pageUrls: string[] = [];

    for (const childUrl of childUrls) {
      pageUrls.push(
        ...extractXmlLocs(readBuiltRoute(new URL(childUrl).pathname.replace(/^\/+/, ''))),
      );
    }

    for (const url of [
      'https://judexlabs.com/',
      'https://judexlabs.com/remand',
      'https://judexlabs.com/inquest',
      'https://judexlabs.com/privacy',
      'https://judexlabs.com/privacy/inquest',
    ]) {
      expect(pageUrls, `sitemap missing ${url}`).toContain(url);
    }

    for (const url of pageUrls) {
      expect(url, `sitemap excludes /404: ${url}`).not.toMatch(/\/404\/?$/);
    }
  });

  it('preserves zero-island privacy pages, legacy redirect, and noindex 404', () => {
    const privacy = readBuiltRoute('privacy/index.html');

    expect(privacy).not.toContain('<astro-island');
    expect(privacy).toContain('independent developer project');
    expect(privacy).toContain('privacy@judexlabs.com');
    expect(privacy).toContain('href="/privacy/inquest"');

    const inquestPrivacy = readBuiltRoute('privacy/inquest/index.html');

    expect(inquestPrivacy).not.toContain('<astro-island');
    expect(inquestPrivacy).toContain('Inquest Side Panel');
    expect(inquestPrivacy).toContain('websiteContent');
    expect(inquestPrivacy).toContain('Optional Judex Labs Account');
    expect(inquestPrivacy).toContain('https://id.judexlabs.com');

    for (const permission of EXPECTED_PERMISSIONS) {
      expect(inquestPrivacy, `permission ${permission}`).toContain(permission);
    }

    expect(readBuiltRoute('_redirects')).toContain(
      '/privacy/browser-extension /privacy/inquest 301',
    );

    expect(existsSync(path.join(DIST_DIR, 'privacy/browser-extension/index.html'))).toBe(false);

    const notFound = readBuiltRoute('404.html');

    expect(notFound).toMatch(/<meta[^>]+name=["']robots["'][^>]+content=["']noindex["']/i);
    expect(notFound).not.toContain('<astro-island');
    expect(notFound).toContain('href="/remand"');
    expect(notFound).toContain('href="/inquest"');
  });

  it('emits dual-theme anti-FOUC script, two SSR-hidden hamur-menus, and zero native <select> on all 6 routes', () => {
    for (const route of EXPECTED_ROUTES) {
      const html = readBuiltRoute(route);

      expect(html, `${route} color-scheme meta`).toContain(
        '<meta name="color-scheme" content="light dark">',
      );

      expect(html, `${route} anti-FOUC storage key`).toContain('judex-website-theme');

      const positionerTags = html.match(/<hamur-menu-positioner\b[^>]*>/gi) ?? [];

      expect(positionerTags, `${route} 2 menu positioners (Products + Theme)`).toHaveLength(2);

      for (const tag of positionerTags) {
        expect(tag, `${route} menu positioner starts hidden`).toMatch(/\bhidden\b/i);
      }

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

    const combinedCss = cssFiles.map((filePath) => readFileSync(filePath, 'utf8')).join('\n');

    expect(combinedCss).toContain(':where([popover])');
    expect(combinedCss).toContain(':not(:defined)');
  });
});
