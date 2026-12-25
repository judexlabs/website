import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { canonicalizeJson, sha256Hex, verifySha256Hex } from './canonical.ts';
import {
  assertNoForbiddenTokens,
  getManifestVersion,
  PUBLIC_REPO_ALLOWLIST,
  SOURCE_IDS,
  validateManifest,
} from './schema.ts';
import { compareSemver, majorMinorOf, parseSemver } from './semver.ts';
import { resolveGithubManifestUrl } from './sync.ts';
import { makeExtensionManifest, makeMcpManifest, makeRemandManifest } from './test-fixtures.ts';

describe('active sources and canonical types', () => {
  it('omits docket from SOURCE_IDS while keeping judexlabs/docket allowlist-only', () => {
    expect(SOURCE_IDS).toEqual(['inquest-mcp', 'inquest-extension', 'remand']);
    expect(SOURCE_IDS).not.toContain('docket');
    expect(PUBLIC_REPO_ALLOWLIST['inquest-mcp']).toBe('judexlabs/inquest-mcp');
    expect(PUBLIC_REPO_ALLOWLIST.remand).toBe('judexlabs/remand');
    expect(PUBLIC_REPO_ALLOWLIST.docket).toBe('judexlabs/docket');
  });

  it('uses schema-types.ts and removes manifest-types.ts', () => {
    expect(existsSync(path.join(import.meta.dirname, 'schema-types.ts'))).toBe(true);
    expect(existsSync(path.join(import.meta.dirname, 'manifest-types.ts'))).toBe(false);
  });
});

describe('canonicalizeJson and SHA-256 verification', () => {
  it('sorts object keys deterministically and preserves own __proto__ keys without pollution', () => {
    const protoKey = ['__', 'proto', '__'].join('');
    const raw = `{"z":1,"${protoKey}":{"polluted":true},"a":2}`;
    const parsed: unknown = JSON.parse(raw);
    const canonical = canonicalizeJson(parsed);

    expect(canonical).toContain(`"${protoKey}": {`);
    expect(canonical.indexOf(`"${protoKey}"`)).toBeLessThan(canonical.indexOf('"a"'));
    expect(canonical.indexOf('"a"')).toBeLessThan(canonical.indexOf('"z"'));
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();

    const roundTrip: unknown = JSON.parse(canonical);

    expect(Object.hasOwn(roundTrip as object, protoKey)).toBe(true);
  });

  it('coerces undefined elements inside arrays to null, omits undefined keys, and rejects non-finite numbers', () => {
    expect(canonicalizeJson({ list: ['a', undefined, 'b'], omitted: undefined })).toBe(
      '{\n  "list": [\n    "a",\n    null,\n    "b"\n  ]\n}\n',
    );

    expect(() => canonicalizeJson({ n: Number.NaN })).toThrow(/non-finite/i);
    expect(() => canonicalizeJson({ n: Number.POSITIVE_INFINITY })).toThrow(/non-finite/i);
  });

  it('verifies SHA-256 digests with constant-time comparison', () => {
    const digest = sha256Hex('hello world\n');

    expect(verifySha256Hex(digest, digest.toUpperCase())).toBe(true);
    expect(verifySha256Hex(digest, '0'.repeat(64))).toBe(false);
    expect(verifySha256Hex('short', digest)).toBe(false);
  });
});

describe('semver helpers', () => {
  it('parses, compares prereleases (including large integers), and extracts major.minor', () => {
    expect(parseSemver('0.3.0').minor).toBe(3);
    expect(majorMinorOf('0.3.1')).toBe('0.3');
    expect(compareSemver('0.1.0', '0.3.0')).toBeLessThan(0);
    expect(compareSemver('0.3.0-alpha.1', '0.3.0')).toBeLessThan(0);
    expect(compareSemver('0.3.0-alpha.2', '0.3.0-alpha.10')).toBeLessThan(0);
    expect(compareSemver('0.3.0-alpha.9007199254740992', '0.3.0-alpha.9007199254740993')).toBe(-1);
    expect(compareSemver('1.0.0', '1.0.0')).toBe(0);
    expect(() => parseSemver('01.2.3')).toThrow();
  });
});

describe('forbidden token scan and SSRF guards', () => {
  it('rejects case-insensitive forbidden tokens while allowing WCAG-guarded and inquest-mcp', () => {
    expect(() =>
      assertNoForbiddenTokens({ desc: 'Partial WCAG-guarded theme patch' }),
    ).not.toThrow();

    expect(() =>
      assertNoForbiddenTokens({
        repo: ['judexlabs', 'inquest-mcp'].join('/'),
        protocolPkg: ['@judexlabs', 'inquest-protocol'].join('/'),
        mcpPkg: ['@judexlabs', 'inquest-mcp'].join('/'),
      }),
    ).not.toThrow();

    const forbiddenSamples = [
      ['', 'users', 'alice'].join('/'),
      ['', 'HOME', 'bob'].join('/'),
      ['@JUDEXLABS', 'inquest-core'].join('/'),
      ['@judexlabs', 'INQUEST-EXTENSION'].join('/'),
      ['DOCS', 'SUPERPOWERS', 'plan.md'].join('/'),
      ['FILE:..', 'other'].join('/'),
      ['file:', '..'].join(''),
      ['apps', 'extension'].join('/'),
      ['packages', 'core'].join('/'),
      ['normalize', 'Theme', 'Patch'].join(''),
      ['judexlabs', 'inquest'].join('/'),
      ['judexlabs', 'inquest-core'].join('/'),
      ['wcag', 'guard'].join('-'),
      ['WCAG', 'Guard.ts'].join('-'),
      ['litingyes', 'judex'].join('/'),
      ['browser-extension-mcp', 'blob', 'main', ''].join('/'),
      ['inquest-mcp', 'blob', 'main', ''].join('/'),
      ['href=', '"#"'].join(''),
      ['javascript:', 'void(0)'].join(''),
      ['animate', 'pulse'].join('-'),
    ];

    for (const sample of forbiddenSamples) {
      expect(() => assertNoForbiddenTokens({ sample }), sample).toThrow(/forbidden token/i);
    }

    const forbiddenKey = ['wcag', 'guard'].join('-');

    expect(() => assertNoForbiddenTokens({ [forbiddenKey]: true })).toThrow(/forbidden token/i);
  });

  it('enforces strict SSRF repo allowlist and blocks repo on inquest-extension', () => {
    expect(resolveGithubManifestUrl('judexlabs/inquest-mcp', 'v0.3.0', 'manifest.json')).toBe(
      'https://github.com/judexlabs/inquest-mcp/releases/download/v0.3.0/manifest.json',
    );

    expect(
      resolveGithubManifestUrl(
        'judexlabs/inquest-mcp',
        '@judexlabs/inquest-mcp@0.3.0',
        'docs-manifest.json',
      ),
    ).toBe(
      'https://github.com/judexlabs/inquest-mcp/releases/download/%40judexlabs%2Finquest-mcp%400.3.0/docs-manifest.json',
    );

    expect(resolveGithubManifestUrl('judexlabs/remand', 'remand@0.1.0', 'remand.json')).toContain(
      'github.com/judexlabs/remand/',
    );

    expect(resolveGithubManifestUrl('judexlabs/docket', 'v0.1.0', 'docket.json')).toContain(
      'github.com/judexlabs/docket/',
    );

    expect(() => resolveGithubManifestUrl('evil/inquest-mcp', 'v1', 'a.json')).toThrow(
      /allowlisted/,
    );

    expect(() => resolveGithubManifestUrl('judexlabs/remand', '../x', 'a.json')).toThrow(/invalid/);

    expect(() => resolveGithubManifestUrl('judexlabs/remand', 'bad//tag', 'a.json')).toThrow(
      /invalid/,
    );

    expect(() =>
      validateManifest(
        'inquest-extension',
        makeExtensionManifest({ repo: 'judexlabs/inquest-mcp' }),
      ),
    ).toThrow(/must not be present/);
  });
});

describe('manifest schema and stores.chrome invariants', () => {
  it('validates strict mcpTools, protocol, seoGeoChecks, and remand rules', () => {
    const valid = validateManifest('inquest-mcp', makeMcpManifest());

    expect(valid.mcpTools[0]?.inputKeys).toEqual(['presetId', 'tabId']);
    expect(getManifestVersion(valid)).toBe('0.3.0');

    const badTools = makeMcpManifest();

    (badTools.mcpTools[0] as { inputKeys: unknown }).inputKeys = [123];
    expect(() => validateManifest('inquest-mcp', badTools)).toThrow(/expected non-empty string/);

    const badProtocol = makeMcpManifest();

    badProtocol.protocol.defaultBridgePort = 70_000;
    expect(() => validateManifest('inquest-mcp', badProtocol)).toThrow(/defaultBridgePort/);

    const badCheck = makeMcpManifest();

    (badCheck.seoGeoChecks[0] as { requiresNetwork: unknown }).requiresNetwork = 'yes';
    expect(() => validateManifest('inquest-mcp', badCheck)).toThrow(/requiresNetwork/);

    const badRemand = makeRemandManifest();

    (badRemand.rules[0] as { waivable: unknown }).waivable = 'false';
    expect(() => validateManifest('remand', badRemand)).toThrow(/waivable/);
  });

  it('enforces schemaVersion === 1 and stores.chrome status invariants including unlisted', () => {
    const badSchema = { ...makeExtensionManifest(), schemaVersion: 2 };

    expect(() => validateManifest('inquest-extension', badSchema)).toThrow(/schemaVersion/);

    expect(() =>
      validateManifest(
        'inquest-extension',
        makeExtensionManifest({ status: 'review-pending', url: null, liveVersion: null }),
      ),
    ).not.toThrow();

    expect(() =>
      validateManifest(
        'inquest-extension',
        makeExtensionManifest({
          status: 'review-pending',
          url: 'https://chromewebstore.google.com/detail/x',
          liveVersion: null,
        }),
      ),
    ).toThrow(/non-live status/);

    expect(() =>
      validateManifest(
        'inquest-extension',
        makeExtensionManifest({ status: 'unlisted', url: null, liveVersion: null }),
      ),
    ).not.toThrow();

    expect(() =>
      validateManifest(
        'inquest-extension',
        makeExtensionManifest({
          status: 'unlisted',
          url: 'https://chromewebstore.google.com/detail/x',
          liveVersion: null,
        }),
      ),
    ).toThrow(/non-live status/);

    expect(() =>
      validateManifest(
        'inquest-extension',
        makeExtensionManifest({ status: 'live', liveVersion: '0.4.0', version: '0.3.0' }),
      ),
    ).toThrow(/exceeds version/);

    expect(() =>
      validateManifest(
        'inquest-extension',
        makeExtensionManifest({ status: 'live', liveVersion: null, version: '0.3.0' }),
      ),
    ).toThrow(/liveVersion/);
  });
});
