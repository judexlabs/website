import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { canonicalizeJson, sha256Hex, verifySha256Hex } from './canonical.ts';
import type { SourceId, SyncState, UpstreamManifest } from './schema-types.ts';
import {
  getManifestVersion,
  PUBLIC_REPO_ALLOWLIST,
  SOURCE_IDS,
  validateManifest,
  validateSyncState,
} from './schema.ts';
import { compareSemver } from './semver.ts';

type ActivePublicSourceId = 'inquest-mcp' | 'remand';

type JsonFetcher = (
  url: string,
  init?: { headers?: Record<string, string> },
) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;

const ALLOWED_FETCH_REPOS = new Set<string>(Object.values(PUBLIC_REPO_ALLOWLIST));
const ACTIVE_PUBLIC_SOURCES: readonly ActivePublicSourceId[] = ['inquest-mcp', 'remand'];
const DEFAULT_ASSET_NAME = 'docs-manifest.json';

const SCOPED_OR_PLAIN_TAG_RE =
  /^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+@[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/i;

const SIMPLE_RELEASE_TAG_RE = /^v?[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const SAFE_ASSET_NAME_RE = /^[A-Za-z0-9._-]+$/;

function isActivePublicSourceId(value: unknown): value is ActivePublicSourceId {
  return value === 'inquest-mcp' || value === 'remand';
}

function isSafeReleaseTag(tag: string) {
  if (
    !tag ||
    tag.includes('..') ||
    tag.includes('//') ||
    tag.startsWith('/') ||
    tag.endsWith('/')
  ) {
    return false;
  }

  for (let i = 0; i < tag.length; i += 1) {
    const code = tag.charCodeAt(i);

    if (code <= 0x20 || code === 0x7f) {
      return false;
    }
  }

  return SCOPED_OR_PLAIN_TAG_RE.test(tag) || SIMPLE_RELEASE_TAG_RE.test(tag);
}

export function resolveGithubManifestUrl(repo: string, tag: string, assetName: string) {
  if (!ALLOWED_FETCH_REPOS.has(repo)) {
    throw new Error(`SSRF guard: repository "${repo}" is not allowlisted`);
  }

  if (!isSafeReleaseTag(tag) || !SAFE_ASSET_NAME_RE.test(assetName) || assetName.includes('..')) {
    throw new Error('SSRF guard: invalid release tag or asset name');
  }

  return `https://github.com/${repo}/releases/download/${encodeURIComponent(tag)}/${encodeURIComponent(assetName)}`;
}

export interface SyncSourceOptions<K extends SourceId = SourceId> {
  readonly dataDir: string;
  readonly sourceId: K;
  readonly rawManifest: string;
  readonly expectedSha256?: string;
  readonly allowDowngrade?: boolean;
  readonly checkOnly?: boolean;
}

function writeSnapshotIfChanged<K extends SourceId>(
  dataDir: string,
  sourceId: K,
  manifest: UpstreamManifest,
  allowDowngrade: boolean,
  checkOnly: boolean,
) {
  const canonical = canonicalizeJson(manifest);
  const digest = sha256Hex(canonical);
  const version = getManifestVersion(manifest);
  const targetPath = path.join(dataDir, `${sourceId}.json`);

  if (existsSync(targetPath)) {
    const existingBytes = readFileSync(targetPath, 'utf8');

    if (existingBytes === canonical) {
      return { sourceId, sha256: digest, version, changed: false };
    }

    const existingManifest = validateManifest(sourceId, JSON.parse(existingBytes));
    const previousVersion = getManifestVersion(existingManifest);

    if (!allowDowngrade && compareSemver(version, previousVersion) < 0) {
      throw new Error(
        `Refusing SemVer downgrade for ${sourceId}: ${previousVersion} -> ${version} (pass --allow-downgrade to override)`,
      );
    }
  }

  if (checkOnly) {
    if (!existsSync(targetPath)) {
      throw new Error(`Missing snapshot file: ${targetPath}`);
    }

    throw new Error(`Canonical snapshot drift detected in ${sourceId}.json`);
  }

  mkdirSync(dataDir, { recursive: true });

  const tempPath = path.join(dataDir, `.${sourceId}.${process.pid}.${Date.now()}.tmp`);

  writeFileSync(tempPath, canonical, 'utf8');
  renameSync(tempPath, targetPath);

  return { sourceId, sha256: digest, version, changed: true };
}

export function syncSourceFromData<K extends SourceId>(options: SyncSourceOptions<K>) {
  const parsed: unknown = JSON.parse(options.rawManifest);
  const manifest = validateManifest(options.sourceId, parsed);
  const canonical = canonicalizeJson(manifest);
  const digest = sha256Hex(canonical);

  if (options.expectedSha256 !== undefined && !verifySha256Hex(digest, options.expectedSha256)) {
    throw new Error(
      `SHA-256 mismatch for ${options.sourceId}: expected ${options.expectedSha256}, got ${digest}`,
    );
  }

  return writeSnapshotIfChanged(
    options.dataDir,
    options.sourceId,
    manifest,
    options.allowDowngrade ?? false,
    options.checkOnly ?? false,
  );
}

async function fetchJsonAsset(fetcher: JsonFetcher, repo: string, tag: string, assetName: string) {
  const url = resolveGithubManifestUrl(repo, tag, assetName);

  const response = await fetcher(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'judexlabs-website-sync',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${response.status}`);
  }

  return response.json();
}

export async function syncFromEvent(options: {
  readonly dataDir: string;
  readonly payload: unknown;
  readonly allowDowngrade?: boolean;
  readonly fetcher?: JsonFetcher;
}) {
  if (
    typeof options.payload !== 'object' ||
    options.payload === null ||
    Array.isArray(options.payload)
  ) {
    throw new Error('Event payload must be a JSON object');
  }

  const payload = options.payload as Record<string, unknown>;
  const allowDowngrade = options.allowDowngrade ?? false;

  if (payload.sourceId === 'inquest-extension') {
    if (typeof payload.sha256 !== 'string') {
      throw new Error('inquest-extension event requires sha256');
    }

    if (
      typeof payload.manifest !== 'object' ||
      payload.manifest === null ||
      Array.isArray(payload.manifest)
    ) {
      throw new Error('inquest-extension event requires manifest object');
    }

    const digest = sha256Hex(canonicalizeJson(payload.manifest));

    if (!verifySha256Hex(digest, payload.sha256)) {
      throw new Error(
        `SHA-256 mismatch for inquest-extension: expected ${payload.sha256}, got ${digest}`,
      );
    }

    const manifest = validateManifest('inquest-extension', payload.manifest);

    return writeSnapshotIfChanged(
      options.dataDir,
      'inquest-extension',
      manifest,
      allowDowngrade,
      false,
    );
  }

  if (!isActivePublicSourceId(payload.sourceId)) {
    throw new Error(`Unsupported event sourceId: ${String(payload.sourceId)}`);
  }

  const allowedRepo = PUBLIC_REPO_ALLOWLIST[payload.sourceId];

  if (payload.repo !== undefined && payload.repo !== allowedRepo) {
    throw new Error(`Disallowed repo ${JSON.stringify(payload.repo)} for ${payload.sourceId}`);
  }

  if (typeof payload.tag !== 'string' || payload.tag.trim().length === 0) {
    throw new Error(`Event for ${payload.sourceId} requires non-empty tag`);
  }

  if (payload.assetName !== undefined && typeof payload.assetName !== 'string') {
    throw new Error(`Event assetName for ${payload.sourceId} must be a string`);
  }

  const assetName = payload.assetName ?? DEFAULT_ASSET_NAME;
  const fetcher: JsonFetcher = options.fetcher ?? globalThis.fetch;
  const rawManifest = await fetchJsonAsset(fetcher, allowedRepo, payload.tag, assetName);
  const manifest = validateManifest(payload.sourceId, rawManifest);

  return writeSnapshotIfChanged(options.dataDir, payload.sourceId, manifest, allowDowngrade, false);
}

interface GitHubRelease {
  tag_name?: unknown;
  draft?: unknown;
  prerelease?: unknown;
  published_at?: unknown;
  assets?: unknown;
}

function findManifestRelease(releases: unknown) {
  if (!Array.isArray(releases)) {
    throw new Error('GitHub releases response must be an array');
  }

  const candidates = releases
    .filter((item): item is GitHubRelease => typeof item === 'object' && item !== null)
    .filter((rel) => rel.draft !== true && rel.prerelease !== true)
    .map((rel, index) => {
      const published = typeof rel.published_at === 'string' ? Date.parse(rel.published_at) : NaN;

      return { rel, index, timestamp: Number.isNaN(published) ? -Infinity : published };
    })
    .sort((a, b) => (a.timestamp === b.timestamp ? a.index - b.index : b.timestamp - a.timestamp));

  for (const { rel } of candidates) {
    if (typeof rel.tag_name !== 'string' || !Array.isArray(rel.assets)) {
      continue;
    }

    const hasAsset = rel.assets.some(
      (entry) =>
        typeof entry === 'object' &&
        entry !== null &&
        (entry as Record<string, unknown>).name === DEFAULT_ASSET_NAME,
    );

    if (hasAsset) {
      return { tag: rel.tag_name, assetName: DEFAULT_ASSET_NAME };
    }
  }

  return null;
}

export async function pollPublicReleases(options: {
  readonly dataDir: string;
  readonly sourceFilter?: 'all' | ActivePublicSourceId;
  readonly allowDowngrade?: boolean;
  readonly fetcher?: JsonFetcher;
}) {
  const filter = options.sourceFilter ?? 'all';
  const sources: readonly ActivePublicSourceId[] =
    filter === 'all' ? ACTIVE_PUBLIC_SOURCES : [filter];
  const allowDowngrade = options.allowDowngrade ?? false;
  const fetcher: JsonFetcher = options.fetcher ?? globalThis.fetch;

  const results: Array<{
    sourceId: ActivePublicSourceId;
    status: 'synced' | 'skipped';
    changed: boolean;
    version?: string;
    sha256?: string;
    reason?: string;
  }> = [];

  for (const sourceId of sources) {
    const repo = PUBLIC_REPO_ALLOWLIST[sourceId];

    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'judexlabs-website-sync',
    };

    const token = process.env.GITHUB_TOKEN;

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetcher(`https://api.github.com/repos/${repo}/releases?per_page=20`, {
      headers,
    });

    if (response.status === 404) {
      results.push({
        sourceId,
        status: 'skipped',
        changed: false,
        reason: 'releases endpoint returned 404',
      });

      continue;
    }

    if (!response.ok) {
      throw new Error(`Failed to list releases for ${repo}: HTTP ${response.status}`);
    }

    const match = findManifestRelease(await response.json());

    if (!match) {
      results.push({
        sourceId,
        status: 'skipped',
        changed: false,
        reason: `no stable release contains ${DEFAULT_ASSET_NAME}`,
      });

      continue;
    }

    const rawManifest = await fetchJsonAsset(fetcher, repo, match.tag, match.assetName);
    const manifest = validateManifest(sourceId, rawManifest);
    const syncResult = writeSnapshotIfChanged(
      options.dataDir,
      sourceId,
      manifest,
      allowDowngrade,
      false,
    );

    results.push({
      sourceId,
      status: 'synced',
      changed: syncResult.changed,
      version: syncResult.version,
      sha256: syncResult.sha256,
    });
  }

  return { results };
}

export function verifyDataDir(dataDir: string) {
  const statePath = path.join(dataDir, 'sync-state.json');

  if (!existsSync(statePath)) {
    throw new Error(`Missing sync state: ${statePath}`);
  }

  const rawState = readFileSync(statePath, 'utf8');
  const state = validateSyncState(JSON.parse(rawState));

  for (const sourceId of SOURCE_IDS) {
    const snapshotPath = path.join(dataDir, `${sourceId}.json`);

    if (!existsSync(snapshotPath)) {
      throw new Error(`Missing snapshot file: ${snapshotPath}`);
    }

    const rawSnapshot = readFileSync(snapshotPath, 'utf8');
    const manifest = validateManifest(sourceId, JSON.parse(rawSnapshot));
    const canonical = canonicalizeJson(manifest);

    if (rawSnapshot !== canonical) {
      throw new Error(`Snapshot ${sourceId}.json is not in canonical JSON format`);
    }
  }

  return state satisfies SyncState;
}
