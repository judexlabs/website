import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { canonicalizeJson, sha256Hex, verifySha256Hex } from './canonical.ts';
import type { SourceId, SyncStateFile, UpstreamManifestMap } from './manifest-types.ts';
import { validateManifest, validateSyncState } from './schema.ts';
import { compareSemver } from './semver.ts';

const ALLOWED_FETCH_REPOS = new Set([
  ['judexlabs', 'inquest-mcp'].join('/'),
  ['judexlabs', 'remand'].join('/'),
  ['judexlabs', 'docket'].join('/'),
]);

const SOURCE_IDS: readonly SourceId[] = ['inquest-mcp', 'inquest-extension', 'remand'];

const SCOPED_OR_PLAIN_TAG_RE =
  /^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+@[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/i;

const SIMPLE_RELEASE_TAG_RE = /^v?[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const SAFE_ASSET_NAME_RE = /^[A-Za-z0-9._-]+$/;

function extractPrimaryVersion<K extends SourceId>(sourceId: K, manifest: UpstreamManifestMap[K]) {
  if (sourceId === 'inquest-mcp') {
    return (manifest as UpstreamManifestMap['inquest-mcp']).artifacts.mcp.version;
  }

  if (sourceId === 'inquest-extension') {
    return (manifest as UpstreamManifestMap['inquest-extension']).version;
  }

  return (manifest as UpstreamManifestMap['remand']).artifacts.cli.version;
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
  readonly syncedAt?: string;
}

export function syncSourceFromData<K extends SourceId>(options: SyncSourceOptions<K>) {
  const parsed: unknown = JSON.parse(options.rawManifest);
  const manifest = validateManifest(options.sourceId, parsed);
  const canonical = canonicalizeJson(manifest);
  const digest = sha256Hex(canonical);

  if (options.expectedSha256 && !verifySha256Hex(digest, options.expectedSha256)) {
    throw new Error(
      `SHA-256 mismatch for ${options.sourceId}: expected ${options.expectedSha256}, got ${digest}`,
    );
  }

  const version = extractPrimaryVersion(options.sourceId, manifest);
  const targetPath = path.join(options.dataDir, `${options.sourceId}.json`);

  if (existsSync(targetPath)) {
    const existingBytes = readFileSync(targetPath, 'utf8');

    if (existingBytes === canonical) {
      return { sourceId: options.sourceId, sha256: digest, version, changed: false };
    }

    const existingManifest = validateManifest(options.sourceId, JSON.parse(existingBytes));
    const previousVersion = extractPrimaryVersion(options.sourceId, existingManifest);

    if (!options.allowDowngrade && compareSemver(version, previousVersion) < 0) {
      throw new Error(
        `Refusing SemVer downgrade for ${options.sourceId}: ${previousVersion} -> ${version} (pass --allow-downgrade to override)`,
      );
    }
  }

  if (options.checkOnly) {
    if (!existsSync(targetPath)) {
      throw new Error(`Missing snapshot file: ${targetPath}`);
    }

    throw new Error(`Canonical snapshot drift detected in ${options.sourceId}.json`);
  }

  mkdirSync(options.dataDir, { recursive: true });

  writeFileSync(targetPath, canonical, 'utf8');

  return { sourceId: options.sourceId, sha256: digest, version, changed: true };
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

  return state satisfies SyncStateFile;
}
