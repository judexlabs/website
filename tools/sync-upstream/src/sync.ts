import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { canonicalizeJson, sha256Hex, verifySha256Hex } from './canonical.ts';
import type { SourceId, SyncStateFile, UpstreamManifestMap } from './manifest-types.ts';
import { validateManifest, validateSyncState } from './schema.ts';
import { compareSemver, majorMinorOf } from './semver.ts';

const ALLOWED_FETCH_REPOS = new Set([
  ['judexlabs', 'inquest-mcp'].join('/'),
  ['judexlabs', 'remand'].join('/'),
  ['judexlabs', 'docket'].join('/'),
]);

const SOURCE_IDS: readonly SourceId[] = ['inquest-mcp', 'inquest-extension', 'remand'];

function extractVersions<K extends SourceId>(sourceId: K, manifest: UpstreamManifestMap[K]) {
  if (sourceId === 'inquest-mcp') {
    const typed = manifest as UpstreamManifestMap['inquest-mcp'];

    return {
      primary: typed.artifacts.mcp.version,
      secondary: { protocol: typed.artifacts.protocol.version } as Record<string, string | null>,
    };
  }

  if (sourceId === 'inquest-extension') {
    const typed = manifest as UpstreamManifestMap['inquest-extension'];

    return {
      primary: typed.version,
      secondary: { chromeLive: typed.stores.chrome.liveVersion } as Record<string, string | null>,
    };
  }

  const typed = manifest as UpstreamManifestMap['remand'];

  return {
    primary: typed.artifacts.cli.version,
    secondary: { lint: typed.artifacts.lint.version } as Record<string, string | null>,
  };
}

function readExistingSyncState(dataDir: string) {
  const statePath = path.join(dataDir, 'sync-state.json');

  if (!existsSync(statePath)) {
    return null;
  }

  return validateSyncState(JSON.parse(readFileSync(statePath, 'utf8')), { allowPartial: true });
}

export function resolveGithubManifestUrl(repo: string, tag: string, assetName: string) {
  if (!ALLOWED_FETCH_REPOS.has(repo)) {
    throw new Error(`SSRF guard: repository "${repo}" is not allowlisted`);
  }

  if (
    !tag.trim() ||
    !assetName.trim() ||
    tag.includes('/') ||
    tag.includes('..') ||
    assetName.includes('/') ||
    assetName.includes('..')
  ) {
    throw new Error('SSRF guard: invalid release tag or asset name');
  }

  return `https://github.com/${repo}/releases/download/${encodeURIComponent(tag)}/${encodeURIComponent(assetName)}`;
}

export interface SyncSourceOptions<K extends SourceId = SourceId> {
  readonly dataDir: string;
  readonly sourceId: K;
  readonly rawManifest: string;
  readonly syncedAt: string;
  readonly expectedSha256?: string;
  readonly allowDowngrade?: boolean;
  readonly checkOnly?: boolean;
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

  const versions = extractVersions(options.sourceId, manifest);
  const existingState = readExistingSyncState(options.dataDir);
  const previousEntry = existingState?.sources[options.sourceId];

  if (previousEntry && !options.allowDowngrade) {
    if (compareSemver(versions.primary, previousEntry.syncedVersion) < 0) {
      throw new Error(
        `Refusing SemVer downgrade for ${options.sourceId}: ${previousEntry.syncedVersion} -> ${versions.primary} (pass --allow-downgrade to override)`,
      );
    }
  }

  const targetPath = path.join(options.dataDir, `${options.sourceId}.json`);

  if (options.checkOnly) {
    if (!existsSync(targetPath)) {
      throw new Error(`Missing snapshot file: ${targetPath}`);
    }

    const currentBytes = readFileSync(targetPath, 'utf8');

    if (currentBytes !== canonical) {
      throw new Error(`Canonical snapshot drift detected in ${options.sourceId}.json`);
    }

    if (!previousEntry || !verifySha256Hex(digest, previousEntry.sha256)) {
      throw new Error(`sync-state.json SHA-256 mismatch for ${options.sourceId}`);
    }

    return { sourceId: options.sourceId, sha256: digest, version: versions.primary };
  }

  mkdirSync(options.dataDir, { recursive: true });

  writeFileSync(targetPath, canonical, 'utf8');

  const baseSources = existingState?.sources ?? ({} as Record<SourceId, unknown>);

  const nextEntry = {
    file: `${options.sourceId}.json`,
    secondaryVersions: versions.secondary,
    sha256: digest,
    syncedAt: options.syncedAt,
    syncedMajorMinor: majorMinorOf(versions.primary),
    syncedVersion: versions.primary,
  };

  const nextState = {
    schemaVersion: 1,
    sources: {
      ...baseSources,
      [options.sourceId]: nextEntry,
    },
  };

  const statePath = path.join(options.dataDir, 'sync-state.json');

  writeFileSync(statePath, canonicalizeJson(nextState), 'utf8');

  return { sourceId: options.sourceId, sha256: digest, version: versions.primary };
}

export function verifyDataDir(dataDir: string) {
  const statePath = path.join(dataDir, 'sync-state.json');

  if (!existsSync(statePath)) {
    throw new Error(`Missing sync state: ${statePath}`);
  }

  const rawState = readFileSync(statePath, 'utf8');
  const state = validateSyncState(JSON.parse(rawState));

  for (const sourceId of SOURCE_IDS) {
    const entry = state.sources[sourceId];
    const snapshotPath = path.join(dataDir, entry.file);

    if (!existsSync(snapshotPath)) {
      throw new Error(`Missing snapshot file: ${snapshotPath}`);
    }

    const rawSnapshot = readFileSync(snapshotPath, 'utf8');
    const manifest = validateManifest(sourceId, JSON.parse(rawSnapshot));
    const canonical = canonicalizeJson(manifest);

    if (rawSnapshot !== canonical) {
      throw new Error(`Snapshot ${entry.file} is not in canonical JSON format`);
    }

    const actualSha = sha256Hex(rawSnapshot);

    if (!verifySha256Hex(actualSha, entry.sha256)) {
      throw new Error(`SHA-256 mismatch for ${entry.file}`);
    }

    const versions = extractVersions(sourceId, manifest);

    if (versions.primary !== entry.syncedVersion) {
      throw new Error(
        `Version mismatch for ${sourceId}: state=${entry.syncedVersion}, manifest=${versions.primary}`,
      );
    }

    if (majorMinorOf(versions.primary) !== entry.syncedMajorMinor) {
      throw new Error(`Major.minor mismatch for ${sourceId}`);
    }

    const expectedKeys = Object.keys(versions.secondary).sort();
    const actualKeys = Object.keys(entry.secondaryVersions).sort();

    if (expectedKeys.join(',') !== actualKeys.join(',')) {
      throw new Error(`Secondary artifact keys mismatch for ${sourceId}`);
    }

    for (const key of expectedKeys) {
      if (versions.secondary[key] !== entry.secondaryVersions[key]) {
        throw new Error(
          `Secondary artifact "${key}" mismatch for ${sourceId}: state=${String(entry.secondaryVersions[key])}, manifest=${String(versions.secondary[key])}`,
        );
      }
    }
  }

  return state satisfies SyncStateFile;
}
