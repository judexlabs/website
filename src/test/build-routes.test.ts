import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

const DIST_DIR = path.resolve(import.meta.dirname, '../../dist');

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

function readBuiltRoute(relativePath: string) {
  const fullPath = path.join(DIST_DIR, relativePath);

  if (!existsSync(fullPath)) {
    throw new Error(`Missing built route "dist/${relativePath}". Run "pnpm build" first.`);
  }

  return readFileSync(fullPath, 'utf8');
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

describe('built static legal and 404 routes', () => {
  it('emits shared canonical, OG image, and Organization JSON-LD metadata on all three routes', () => {
    const routes = [
      'privacy/index.html',
      'privacy/browser-extension/index.html',
      '404.html',
    ] as const;

    for (const route of routes) {
      assertSharedSeoMetadata(readBuiltRoute(route), route);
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
    expect(html).toContain('href="/privacy/browser-extension"');

    const normalized = html.toLowerCase();

    expect(normalized).not.toContain('cookie-banner');
    expect(normalized).not.toContain('cookie banner');
    expect(normalized).not.toContain('accept cookies');
    expect(normalized).not.toContain('cookie consent');
    expect(normalized).not.toContain('google-analytics');
    expect(normalized).not.toContain('googletagmanager');
    expect(normalized).not.toContain('gtag(');
  });

  it('ships zero client JS islands and complete store-parity disclosures on /privacy/browser-extension', () => {
    const html = readBuiltRoute('privacy/browser-extension/index.html');

    expect(html).not.toContain('<astro-island');
    expect(html).toContain('independent developer project');
    expect(html).toContain('3 months');
    expect(html).toContain('30 days');
    expect(html).toContain('privacy@judexlabs.com');
    expect(html).toContain('support@judexlabs.com');
    expect(html).toContain('ws://127.0.0.1');
    expect(html).toContain('websiteContent');
    expect(html).toContain('about:addons');
    expect(html).toContain('href="/privacy"');

    for (const permission of EXPECTED_PERMISSIONS) {
      expect(html, `permission ${permission}`).toContain(permission);
    }
  });

  it('marks /404 as noindex with zero client JS islands', () => {
    const html = readBuiltRoute('404.html');

    expect(html).toMatch(/<meta[^>]+name=["']robots["'][^>]+content=["']noindex["']/i);
    expect(html).not.toContain('<astro-island');
  });
});
