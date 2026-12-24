import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { SITE_CONFIG } from '@/config/site';
import {
  CHROME_DATA_USE_CERTIFICATIONS,
  EXTENSION_DATA_DISCLOSURES,
  EXTENSION_PERMISSIONS,
} from '@/data/privacy-extension';
import { PRODUCTS } from '@/data/products';
import { RULE_COPY, RULE_ITEMS } from '@/data/rules';
import {
  UPSTREAM_INQUEST_EXTENSION,
  UPSTREAM_INQUEST_MCP,
  UPSTREAM_REMAND,
  UPSTREAM_SYNC_STATE,
} from '@/data/upstream';
import { verifyDataDir } from '../../tools/sync-upstream/src/sync.ts';

const UPSTREAM_DIR = path.resolve(import.meta.dirname, '../data/upstream');

describe('upstream snapshot parity', () => {
  it('verifies canonical JSON, SHA-256 digests, and primary/secondary artifact versions', () => {
    const state = verifyDataDir(UPSTREAM_DIR);

    expect(state.sources['inquest-mcp'].syncedMajorMinor).toBe('0.3');
    expect(state.sources['inquest-mcp'].syncedVersion).toBe('0.3.0');
    expect(state.sources['inquest-mcp'].syncedAt).toBe('2026-12-24');

    expect(state.sources['inquest-mcp'].secondaryVersions.protocol).toBe(
      UPSTREAM_INQUEST_MCP.artifacts.protocol.version,
    );

    expect(state.sources['inquest-extension'].syncedMajorMinor).toBe('0.3');
    expect(state.sources['inquest-extension'].syncedVersion).toBe('0.3.0');
    expect(state.sources['inquest-extension'].syncedAt).toBe('2026-12-24');

    expect(state.sources['inquest-extension'].secondaryVersions.chromeLive).toBe(
      UPSTREAM_INQUEST_EXTENSION.stores.chrome.liveVersion,
    );

    expect(state.sources.remand.syncedMajorMinor).toBe('0.1');
    expect(state.sources.remand.syncedVersion).toBe('0.1.0');
    expect(state.sources.remand.syncedAt).toBe('2026-12-24');

    expect(state.sources.remand.secondaryVersions.lint).toBe(
      UPSTREAM_REMAND.artifacts.lint.version,
    );

    expect(UPSTREAM_SYNC_STATE).toEqual(state);
  });

  it('matches RULE_COPY keyset strictly against all 22 upstream Inquest rule IDs', () => {
    const copyKeys = Object.keys(RULE_COPY).sort();
    const upstreamIds = UPSTREAM_INQUEST_MCP.rules.map((rule) => rule.id).sort();

    expect(upstreamIds).toHaveLength(22);
    expect(copyKeys).toEqual(upstreamIds);

    expect(RULE_ITEMS.map((rule) => rule.id)).toEqual(
      UPSTREAM_INQUEST_MCP.rules.map((rule) => rule.id),
    );
  });

  it('derives SITE_CONFIG versions, 5 rule group URLs, and Chrome store metadata from upstream', () => {
    expect(SITE_CONFIG.version).toBe('0.3.0');
    expect(SITE_CONFIG.remandVersion).toBe('0.1.0');
    expect(SITE_CONFIG.stores.chrome.status).toBe('live');
    expect(SITE_CONFIG.stores.chrome.liveVersion).toBe('0.1.0');
    expect(SITE_CONFIG.stores.chrome.url).toBe(UPSTREAM_INQUEST_EXTENSION.stores.chrome.url);

    expect(Object.keys(SITE_CONFIG.docsRuleGroupUrls)).toEqual([
      'hard-defects',
      'visual-order',
      'interaction-craft',
      'design-drift',
      'slop',
    ]);
  });

  it('re-exports privacy disclosures, permissions, and certifications from inquest-extension.json', () => {
    expect(EXTENSION_DATA_DISCLOSURES).toBe(UPSTREAM_INQUEST_EXTENSION.dataDisclosures);
    expect(EXTENSION_PERMISSIONS).toBe(UPSTREAM_INQUEST_EXTENSION.permissions);

    expect(CHROME_DATA_USE_CERTIFICATIONS).toBe(
      UPSTREAM_INQUEST_EXTENSION.chromeDataUseCertifications,
    );
  });

  it('reflects upstream rule and MCP tool counts in PRODUCTS entries', () => {
    const remand = PRODUCTS.find((product) => product.id === 'remand');
    const inquest = PRODUCTS.find((product) => product.id === 'inquest');

    expect(remand?.facts).toContain(`${UPSTREAM_REMAND.rules.length} canonical rules`);
    expect(inquest?.facts).toContain(`${UPSTREAM_INQUEST_MCP.rules.length} W3C/WCAG & craft rules`);
    expect(inquest?.statusLabel).toBe('0.3.0 · Chrome Web Store (live 0.1.0)');

    expect(inquest?.summary).toContain(
      `${UPSTREAM_INQUEST_MCP.mcpTools.length}-tool 127.0.0.1 loopback MCP bridge`,
    );
  });
});
