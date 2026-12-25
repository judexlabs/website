import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeAll, describe, expect, it } from 'vite-plus/test';
import { canonicalizeJson, sha256Hex } from './canonical.ts';
import { pollPublicReleases, syncFromEvent, syncSourceFromData, verifyDataDir } from './sync.ts';
import { makeExtensionManifest, makeMcpManifest, makeRemandManifest } from './test-fixtures.ts';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..', '..');
const CLI_PATH = path.join(import.meta.dirname, 'cli.ts');
const tempDirs: string[] = [];

function makeTempDir() {
  const dir = mkdtempSync(path.join(tmpdir(), 'judex-sync-test-'));

  tempDirs.push(dir);

  return dir;
}

function makeJsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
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

describe('syncSourceFromData, syncFromEvent, pollPublicReleases, and CLI', () => {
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

  it('verifies timingSafeEqual SHA-256 on inline events, rejects docket events, and polls only active public sources', async () => {
    const dir = makeTempDir();
    const ext = makeExtensionManifest();
    const digest = sha256Hex(canonicalizeJson(ext));

    const ok = await syncFromEvent({
      dataDir: dir,
      payload: {
        sourceId: 'inquest-extension',
        manifest: ext,
        sha256: digest.toUpperCase(),
      },
    });

    expect(ok.changed).toBe(true);
    expect(ok.sha256).toBe(digest);

    await expect(
      syncFromEvent({
        dataDir: dir,
        payload: {
          sourceId: 'inquest-extension',
          manifest: { ...ext, releasedAt: '2026-12-22' },
          sha256: digest,
        },
      }),
    ).rejects.toThrow(/sha-?256/i);

    await expect(
      syncFromEvent({
        dataDir: dir,
        payload: { sourceId: 'docket', repo: 'judexlabs/docket', tag: 'v0.1.0' },
      }),
    ).rejects.toThrow(/unsupported/i);

    await expect(
      syncFromEvent({
        dataDir: dir,
        payload: {
          sourceId: 'inquest-extension',
          manifest: [ext],
          sha256: digest,
        },
      }),
    ).rejects.toThrow(/manifest object/i);

    const requestedUrls: string[] = [];

    const fakeFetcher = async (url: string) => {
      requestedUrls.push(url);

      if (url.includes('api.github.com/repos/judexlabs/inquest-mcp/releases')) {
        return makeJsonResponse([
          {
            tag_name: '@judexlabs/inquest-mcp@0.4.0-rc.1',
            draft: false,
            prerelease: true,
            published_at: '2026-12-25T00:00:00Z',
            assets: [{ name: 'docs-manifest.json' }],
          },
          {
            tag_name: '@judexlabs/inquest-mcp@0.3.1',
            draft: false,
            prerelease: false,
            published_at: '2026-12-24T00:00:00Z',
            assets: [{ name: 'docs-manifest.json' }],
          },
        ]);
      }

      if (url.includes('api.github.com/repos/judexlabs/remand/releases')) {
        return makeJsonResponse([
          {
            tag_name: 'remand@0.2.0',
            draft: true,
            prerelease: false,
            published_at: '2026-12-25T00:00:00Z',
            assets: [{ name: 'docs-manifest.json' }],
          },
          {
            tag_name: 'remand@0.1.0',
            draft: false,
            prerelease: false,
            published_at: '2026-12-24T00:00:00Z',
            assets: [{ name: 'docs-manifest.json' }],
          },
        ]);
      }

      if (url.endsWith('/%40judexlabs%2Finquest-mcp%400.3.1/docs-manifest.json')) {
        return makeJsonResponse(makeMcpManifest('0.3.1'));
      }

      if (url.endsWith('/remand%400.1.0/docs-manifest.json')) {
        return makeJsonResponse(makeRemandManifest('0.1.0'));
      }

      return makeJsonResponse({ message: 'not found' }, 404);
    };

    const pollRes = await pollPublicReleases({
      dataDir: dir,
      sourceFilter: 'all',
      fetcher: fakeFetcher,
    });

    expect(pollRes.results.map((item) => item.sourceId)).toEqual(['inquest-mcp', 'remand']);
    expect(requestedUrls.some((url) => url.includes('docket'))).toBe(false);

    expect(requestedUrls).toContain(
      'https://github.com/judexlabs/inquest-mcp/releases/download/%40judexlabs%2Finquest-mcp%400.3.1/docs-manifest.json',
    );

    expect(requestedUrls).toContain(
      'https://github.com/judexlabs/remand/releases/download/remand%400.1.0/docs-manifest.json',
    );
  });

  let verifyResult: SpawnSyncReturns<string>;
  let docketResult: SpawnSyncReturns<string>;

  beforeAll(() => {
    verifyResult = spawnSync(process.execPath, [CLI_PATH, '--verify'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });

    docketResult = spawnSync(process.execPath, [CLI_PATH, '--poll-public', '--source', 'docket'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
  });

  it('runs --verify against repo snapshots and rejects --source docket in CLI', () => {
    expect(verifyResult.status, verifyResult.stderr).toBe(0);
    expect(verifyResult.stdout).toContain('Verified upstream snapshots');
    expect(docketResult.status).not.toBe(0);
  });
});
