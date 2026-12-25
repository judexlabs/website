import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { canonicalizeJson, sha256Hex, verifySha256Hex } from './canonical.ts';
import { assertNoForbiddenTokens, validateManifest } from './schema.ts';
import { compareSemver, majorMinorOf, parseSemver } from './semver.ts';
import { resolveGithubManifestUrl, syncSourceFromData, verifyDataDir } from './sync.ts';

const tempDirs: string[] = [];

function makeTempDir() {
  const dir = mkdtempSync(path.join(tmpdir(), 'judex-sync-test-'));

  tempDirs.push(dir);

  return dir;
}

function makeMcpManifest(version = '0.3.0', protocolVersion = version) {
  return {
    schemaVersion: 1,
    sourceId: 'inquest-mcp',
    productId: 'inquest',
    repo: ['judexlabs', 'inquest-mcp'].join('/'),
    tag: `@judexlabs/inquest-mcp@${version}`,
    releaseUrl: `https://github.com/judexlabs/inquest-mcp/releases/tag/@judexlabs/inquest-mcp@${version}`,
    changelogUrl: 'https://github.com/judexlabs/inquest-mcp/blob/release/packages/mcp/CHANGELOG.md',
    artifacts: {
      mcp: {
        name: '@judexlabs/inquest-mcp',
        registry: 'npm',
        status: 'published',
        version,
      },
      protocol: {
        name: '@judexlabs/inquest-protocol',
        registry: 'npm',
        version: protocolVersion,
      },
    },
    install: {
      pluginPath: 'plugins/inquest',
      universalInstallUrl:
        'https://raw.githubusercontent.com/judexlabs/inquest-mcp/release/INSTALL.md',
      fallbackInstallUrl:
        'https://github.com/judexlabs/inquest-mcp/blob/release/INSTALL.md#4-pre-release--local-checkout-fallback-contributors',
    },
    mcpTools: [
      {
        name: 'inquest_preview_theme',
        description: 'Preview a presetId or partial WCAG-guarded theme patch on a tab.',
        inputKeys: ['presetId', 'tabId'],
      },
    ],
    ruleGroups: ['hard-defects'],
    rules: [
      {
        id: 'layout/horizontal-overflow',
        category: 'layout',
        defaultSeverity: 'veto',
        group: 'hard-defects',
        scope: 'inquest-and-probe',
        standards: [
          {
            source: 'W3C',
            code: 'CSS Overflow 3',
            title: 'CSS Overflow Module Level 3',
            url: 'https://www.w3.org/TR/css-overflow-3/',
          },
        ],
      },
    ],
    seoGeoChecks: [
      {
        id: 'meta/title',
        dimension: 'metadata',
        requiresNetwork: false,
        targets: ['seo', 'geo'],
        standards: [
          {
            source: 'MDN',
            title: 'title element',
            url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title',
          },
        ],
      },
    ],
    protocol: { bridgeProtocolVersion: 2 },
  };
}

function makeExtensionManifest(
  overrides: Partial<{
    version: string;
    status: 'live' | 'review-pending' | 'unlisted';
    url: string | null;
    liveVersion: string | null;
    repo?: string;
  }> = {},
) {
  const base: Record<string, unknown> = {
    schemaVersion: 1,
    sourceId: 'inquest-extension',
    productId: 'inquest',
    version: overrides.version ?? '0.3.0',
    releasedAt: '2026-12-23',
    stores: {
      chrome: {
        extensionId: 'copoohfadmcdadhdghbckfnhaocpniid',
        status: overrides.status ?? 'live',
        url:
          overrides.url !== undefined
            ? overrides.url
            : 'https://chromewebstore.google.com/detail/inquest/copoohfadmcdadhdghbckfnhaocpniid',
        liveVersion: overrides.liveVersion !== undefined ? overrides.liveVersion : '0.1.0',
      },
    },
    themePresets: ['deep-obsidian'],
    dataDisclosures: [
      {
        featureMode: 'Core Audit',
        dataProcessed: 'DOM layout',
        transmittedOffDevice: 'No',
        destination: 'None',
      },
    ],
    permissions: [
      {
        permission: 'sidePanel',
        type: 'permissions',
        justification: 'Hosts the side panel.',
      },
    ],
    chromeDataUseCertifications: ['Data is NOT sold to third parties'],
  };

  if (overrides.repo !== undefined) {
    base.repo = overrides.repo;
  }

  return base;
}

function makeRemandManifest(version = '0.1.0') {
  return {
    schemaVersion: 1,
    sourceId: 'remand',
    productId: 'remand',
    repo: ['judexlabs', 'remand'].join('/'),
    tag: `remand@${version}`,
    releaseUrl: `https://github.com/judexlabs/remand/releases/tag/remand@${version}`,
    changelogUrl: 'https://github.com/judexlabs/remand/blob/release/CHANGELOG.md',
    artifacts: {
      cli: {
        binary: 'remand',
        installScriptUrl: 'https://github.com/judexlabs/remand/releases/latest/download/install.sh',
        name: 'remand-cli',
        registry: 'crates.io',
        version,
      },
      lint: {
        name: '@judexlabs/remand-lint',
        registry: 'npm',
        version,
      },
    },
    cliSubcommands: ['check'],
    mcpTools: [{ name: 'remand_check', description: 'Run read-only gate.' }],
    rules: [
      {
        id: 'RMD-CFG-001',
        domain: 'integrity',
        engine: 'remand-core',
        defaultAction: 'escalate_to_human',
        languages: ['*'],
        lintRule: null,
        summary: 'Locked configuration file modified in agent mode',
        waivable: false,
      },
    ],
    supportedStacks: ['ts-js'],
  };
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();

    if (dir) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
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

  it('coerces undefined elements inside arrays to null', () => {
    expect(canonicalizeJson({ list: ['a', undefined, 'b'] })).toBe(
      '{\n  "list": [\n    "a",\n    null,\n    "b"\n  ]\n}\n',
    );
  });

  it('verifies SHA-256 digests with constant-time comparison', () => {
    const digest = sha256Hex('hello world\n');

    expect(verifySha256Hex(digest, digest.toUpperCase())).toBe(true);
    expect(verifySha256Hex(digest, '0'.repeat(64))).toBe(false);
    expect(verifySha256Hex('short', digest)).toBe(false);
  });
});

describe('semver helpers', () => {
  it('parses, compares prereleases, and extracts major.minor', () => {
    expect(parseSemver('0.3.0').minor).toBe(3);
    expect(majorMinorOf('0.3.1')).toBe('0.3');
    expect(compareSemver('0.1.0', '0.3.0')).toBeLessThan(0);
    expect(compareSemver('0.3.0-alpha.1', '0.3.0')).toBeLessThan(0);
    expect(compareSemver('0.3.0-alpha.2', '0.3.0-alpha.10')).toBeLessThan(0);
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
      ['apps', 'extension'].join('/'),
      ['packages', 'core'].join('/'),
      ['normalize', 'Theme', 'Patch'].join(''),
      ['judexlabs', 'inquest'].join('/'),
      ['judexlabs', 'inquest-core'].join('/'),
      ['wcag', 'guard'].join('-'),
      ['WCAG', 'Guard.ts'].join('-'),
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
  it('accepts optional inputKeys on mcpTools and rejects non-string entries', () => {
    const valid = validateManifest('inquest-mcp', makeMcpManifest());

    expect(valid.mcpTools[0]?.inputKeys).toEqual(['presetId', 'tabId']);

    const bad = makeMcpManifest();

    (bad.mcpTools[0] as { inputKeys: unknown }).inputKeys = [123];

    expect(() => validateManifest('inquest-mcp', bad)).toThrow(/expected non-empty string/);
  });

  it('enforces schemaVersion === 1 and stores.chrome status invariants', () => {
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

describe('syncSourceFromData and verifyDataDir', () => {
  it('rejects SemVer downgrades unless allowDowngrade is set and detects byte drift', () => {
    const dir = makeTempDir();

    const stateContent = JSON.stringify(
      {
        schemaVersion: 1,
        sources: {
          'inquest-mcp': {
            syncedMajorMinor: '0.3',
            lastReviewedVersion: '0.3.0',
            lastReviewedAt: '2026-12-24',
          },
          'inquest-extension': {
            syncedMajorMinor: '0.3',
            lastReviewedVersion: '0.3.0',
            lastReviewedAt: '2026-12-24',
          },
          remand: {
            syncedMajorMinor: '0.1',
            lastReviewedVersion: '0.1.0',
            lastReviewedAt: '2026-12-24',
          },
        },
      },
      null,
      2,
    );

    writeFileSync(path.join(dir, 'sync-state.json'), stateContent, 'utf8');

    const mcpRes = syncSourceFromData({
      dataDir: dir,
      sourceId: 'inquest-mcp',
      rawManifest: JSON.stringify(makeMcpManifest('0.3.0')),
    });

    expect(mcpRes.changed).toBe(true);

    const mcpUnchanged = syncSourceFromData({
      dataDir: dir,
      sourceId: 'inquest-mcp',
      rawManifest: JSON.stringify(makeMcpManifest('0.3.0')),
    });

    expect(mcpUnchanged.changed).toBe(false);

    syncSourceFromData({
      dataDir: dir,
      sourceId: 'inquest-extension',
      rawManifest: JSON.stringify(makeExtensionManifest()),
    });

    syncSourceFromData({
      dataDir: dir,
      sourceId: 'remand',
      rawManifest: JSON.stringify(makeRemandManifest('0.1.0')),
    });

    expect(readFileSync(path.join(dir, 'sync-state.json'), 'utf8')).toBe(stateContent);

    expect(() => verifyDataDir(dir)).not.toThrow();

    expect(() =>
      syncSourceFromData({
        dataDir: dir,
        sourceId: 'inquest-mcp',
        rawManifest: JSON.stringify(makeMcpManifest('0.2.0')),
      }),
    ).toThrow(/downgrade/i);

    expect(() =>
      syncSourceFromData({
        dataDir: dir,
        sourceId: 'inquest-mcp',
        rawManifest: JSON.stringify(makeMcpManifest('0.2.0')),
        allowDowngrade: true,
      }),
    ).not.toThrow();

    expect(readFileSync(path.join(dir, 'sync-state.json'), 'utf8')).toBe(stateContent);

    const snapshotPath = path.join(dir, 'remand.json');
    const original = readFileSync(snapshotPath, 'utf8');

    writeFileSync(snapshotPath, `${original}\n`, 'utf8');

    expect(() => verifyDataDir(dir)).toThrow(/canonical/i);
  });
});
