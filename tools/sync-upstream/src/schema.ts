import type { SourceId, SyncStateFile, UpstreamManifestMap } from './manifest-types.ts';
import { compareSemver, majorMinorOf, parseSemver } from './semver.ts';

const ALLOWED_REPOS: readonly string[] = [
  ['judexlabs', 'inquest-mcp'].join('/'),
  ['judexlabs', 'remand'].join('/'),
  ['judexlabs', 'docket'].join('/'),
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SHA256_RE = /^[0-9a-f]{64}$/;
const MAJOR_MINOR_RE = /^\d+\.\d+$/;
const SEVERITIES = new Set(['veto', 'warn']);
const SCOPES = new Set(['inquest-and-probe', 'inquest-only', 'probe-only']);
const PERMISSION_TYPES = new Set(['permissions', 'host_permissions']);
const SOURCE_IDS: readonly SourceId[] = ['inquest-mcp', 'inquest-extension', 'remand'];

function buildForbiddenRules() {
  const esc = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const org = 'judexlabs';
  const inquestRepo = [org, 'inquest'].join('/');
  const lit = (label: string, needle: string) => ({ label, pattern: new RegExp(esc(needle), 'i') });

  return [
    {
      label: 'private-inquest-repo',
      pattern: new RegExp(`(?<!@)${esc(inquestRepo)}(?!-mcp(?![a-z0-9-]))`, 'i'),
    },
    {
      label: 'private-inquest-package',
      pattern: new RegExp(`@${esc(inquestRepo)}(?!-(?:mcp|protocol)(?![a-z0-9-]))`, 'i'),
    },
    lit('extension-package', [`@${org}`, 'inquest-extension'].join('/')),
    lit('inquest-core-package', [`@${org}`, 'inquest-core'].join('/')),
    lit('base-core-package', [`@${org}`, 'core'].join('/')),
    lit('apps-extension-path', ['apps', 'extension'].join('/')),
    lit('packages-core-path', ['packages', 'core'].join('/')),
    lit('internal-theme-fn', ['normalize', 'Theme', 'Patch'].join('')),
    {
      label: 'internal-wcag-guard',
      pattern: new RegExp(`${esc(['wcag', 'guard'].join('-'))}(?![a-z])`, 'i'),
    },
    lit('internal-docs-dir', ['docs', 'superpowers', ''].join('/')),
    lit('local-macos-path', ['', 'Users', ''].join('/')),
    lit('local-linux-path', ['', 'home', ''].join('/')),
    lit('relative-parent-file-dep', ['file:', '..', ''].join('')),
  ] satisfies readonly { label: string; pattern: RegExp }[];
}

const FORBIDDEN_RULES = buildForbiddenRules();

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function assertRecord(value: unknown, loc: string) {
  if (!isRecord(value)) {
    throw new Error(`${loc}: expected object`);
  }

  return value;
}

function assertNonEmptyString(value: unknown, loc: string) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${loc}: expected non-empty string`);
  }

  return value;
}

function assertStrings(rec: Record<string, unknown>, keys: readonly string[], loc: string) {
  for (const key of keys) {
    assertNonEmptyString(rec[key], `${loc}.${key}`);
  }
}

function assertHttpsUrl(value: unknown, loc: string) {
  const raw = assertNonEmptyString(value, loc);
  let parsed: URL;

  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`${loc}: invalid URL "${raw}"`);
  }

  if (parsed.protocol !== 'https:') {
    throw new Error(`${loc}: expected https:// URL, got "${parsed.protocol}"`);
  }

  return raw;
}

function assertStringArray(value: unknown, loc: string) {
  if (!Array.isArray(value)) {
    throw new Error(`${loc}: expected array`);
  }

  return value.map((item, i) => assertNonEmptyString(item, `${loc}[${i}]`));
}

function assertNonEmptyArray(value: unknown, loc: string) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`${loc}: expected non-empty array`);
  }

  return value as readonly unknown[];
}

function assertStandards(value: unknown, loc: string) {
  assertNonEmptyArray(value, loc).forEach((item, i) => {
    const entry = assertRecord(item, `${loc}[${i}]`);

    assertStrings(entry, ['source', 'title'], `${loc}[${i}]`);

    assertHttpsUrl(entry.url, `${loc}[${i}].url`);

    if (entry.code !== undefined) {
      assertNonEmptyString(entry.code, `${loc}[${i}].code`);
    }
  });
}

function assertMcpTools(value: unknown, loc: string) {
  const seen = new Set<string>();

  assertNonEmptyArray(value, loc).forEach((item, i) => {
    const tool = assertRecord(item, `${loc}[${i}]`);
    const name = assertNonEmptyString(tool.name, `${loc}[${i}].name`);

    assertNonEmptyString(tool.description, `${loc}[${i}].description`);

    if (seen.has(name)) {
      throw new Error(`${loc}: duplicate MCP tool "${name}"`);
    }

    seen.add(name);

    if (tool.inputKeys !== undefined) {
      assertStringArray(tool.inputKeys, `${loc}[${i}].inputKeys`);
    }
  });
}

function checkTextForbidden(text: string, loc: string, isKey: boolean) {
  for (const rule of FORBIDDEN_RULES) {
    if (rule.pattern.test(text)) {
      throw new Error(`${loc}: forbidden token detected${isKey ? ' in key' : ''} (${rule.label})`);
    }
  }
}

export function assertNoForbiddenTokens(value: unknown, label = 'manifest') {
  const walk = (node: unknown, loc: string) => {
    if (typeof node === 'string') {
      checkTextForbidden(node, loc, false);
    } else if (Array.isArray(node)) {
      node.forEach((item, i) => walk(item, `${loc}[${i}]`));
    } else if (isRecord(node)) {
      for (const key of Object.keys(node)) {
        checkTextForbidden(key, `${loc}.${key}`, true);

        walk(node[key], `${loc}.${key}`);
      }
    }
  };

  walk(value, label);
}

function assertAllowedRepo(repo: unknown, expected: string, loc: string) {
  const value = assertNonEmptyString(repo, loc);

  if (!ALLOWED_REPOS.includes(value) || value !== expected) {
    throw new Error(`${loc}: repository "${value}" is not permitted (expected "${expected}")`);
  }
}

function validateInquestMcp(root: Record<string, unknown>) {
  const loc = 'inquest-mcp';

  assertAllowedRepo(root.repo, ['judexlabs', 'inquest-mcp'].join('/'), `${loc}.repo`);

  if (root.productId !== 'inquest') {
    throw new Error(`${loc}.productId: expected "inquest"`);
  }

  assertNonEmptyString(root.tag, `${loc}.tag`);

  assertHttpsUrl(root.releaseUrl, `${loc}.releaseUrl`);

  assertHttpsUrl(root.changelogUrl, `${loc}.changelogUrl`);

  const artifacts = assertRecord(root.artifacts, `${loc}.artifacts`);
  const mcp = assertRecord(artifacts.mcp, `${loc}.artifacts.mcp`);
  const protocol = assertRecord(artifacts.protocol, `${loc}.artifacts.protocol`);

  assertNonEmptyString(mcp.name, `${loc}.artifacts.mcp.name`);

  parseSemver(assertNonEmptyString(mcp.version, `${loc}.artifacts.mcp.version`));

  if (mcp.registry !== 'npm' || (mcp.status !== 'published' && mcp.status !== 'unpublished')) {
    throw new Error(`${loc}.artifacts.mcp: invalid registry or status`);
  }

  assertNonEmptyString(protocol.name, `${loc}.artifacts.protocol.name`);

  parseSemver(assertNonEmptyString(protocol.version, `${loc}.artifacts.protocol.version`));

  if (protocol.registry !== 'npm') {
    throw new Error(`${loc}.artifacts.protocol.registry: expected "npm"`);
  }

  const install = assertRecord(root.install, `${loc}.install`);

  assertNonEmptyString(install.pluginPath, `${loc}.install.pluginPath`);

  assertHttpsUrl(install.universalInstallUrl, `${loc}.install.universalInstallUrl`);

  assertHttpsUrl(install.fallbackInstallUrl, `${loc}.install.fallbackInstallUrl`);

  assertMcpTools(root.mcpTools, `${loc}.mcpTools`);

  const ruleGroups = assertStringArray(root.ruleGroups, `${loc}.ruleGroups`);
  const groupSet = new Set(ruleGroups);

  if (groupSet.size !== ruleGroups.length || ruleGroups.length === 0) {
    throw new Error(`${loc}.ruleGroups: expected unique non-empty group IDs`);
  }

  const seenRules = new Set<string>();

  assertNonEmptyArray(root.rules, `${loc}.rules`).forEach((item, i) => {
    const rLoc = `${loc}.rules[${i}]`;
    const rule = assertRecord(item, rLoc);
    const id = assertNonEmptyString(rule.id, `${rLoc}.id`);

    if (seenRules.has(id)) {
      throw new Error(`${loc}.rules: duplicate rule "${id}"`);
    }

    seenRules.add(id);

    if (!groupSet.has(assertNonEmptyString(rule.group, `${rLoc}.group`))) {
      throw new Error(`${rLoc}.group: unknown group "${String(rule.group)}"`);
    }

    if (!SEVERITIES.has(assertNonEmptyString(rule.defaultSeverity, `${rLoc}.defaultSeverity`))) {
      throw new Error(`${rLoc}.defaultSeverity: invalid "${String(rule.defaultSeverity)}"`);
    }

    if (!SCOPES.has(assertNonEmptyString(rule.scope, `${rLoc}.scope`))) {
      throw new Error(`${rLoc}.scope: invalid "${String(rule.scope)}"`);
    }

    assertStandards(rule.standards, `${rLoc}.standards`);
  });

  assertNonEmptyArray(root.seoGeoChecks, `${loc}.seoGeoChecks`).forEach((item, i) => {
    const cLoc = `${loc}.seoGeoChecks[${i}]`;
    const check = assertRecord(item, cLoc);

    assertStrings(check, ['id', 'dimension'], cLoc);

    assertStandards(check.standards, `${cLoc}.standards`);
  });

  assertRecord(root.protocol, `${loc}.protocol`);

  return root as unknown as UpstreamManifestMap['inquest-mcp'];
}

function validateInquestExtension(root: Record<string, unknown>) {
  const loc = 'inquest-extension';

  if (Object.hasOwn(root, 'repo')) {
    throw new Error(`${loc}.repo: must not be present on private extension manifest`);
  }

  if (root.productId !== 'inquest') {
    throw new Error(`${loc}.productId: expected "inquest"`);
  }

  const version = assertNonEmptyString(root.version, `${loc}.version`);

  parseSemver(version);

  const releasedAt = assertNonEmptyString(root.releasedAt, `${loc}.releasedAt`);

  if (!ISO_DATE_RE.test(releasedAt)) {
    throw new Error(`${loc}.releasedAt: expected YYYY-MM-DD, got "${releasedAt}"`);
  }

  const stores = assertRecord(root.stores, `${loc}.stores`);
  const chrome = assertRecord(stores.chrome, `${loc}.stores.chrome`);

  assertNonEmptyString(chrome.extensionId, `${loc}.stores.chrome.extensionId`);

  if (chrome.status !== 'live' && chrome.status !== 'review-pending') {
    throw new Error(`${loc}.stores.chrome.status: expected "live" or "review-pending"`);
  }

  if (chrome.status === 'live') {
    assertHttpsUrl(chrome.url, `${loc}.stores.chrome.url`);

    const liveVersion = assertNonEmptyString(
      chrome.liveVersion,
      `${loc}.stores.chrome.liveVersion`,
    );

    parseSemver(liveVersion);

    if (compareSemver(liveVersion, version) > 0) {
      throw new Error(
        `${loc}.stores.chrome.liveVersion ("${liveVersion}") exceeds version ("${version}")`,
      );
    }
  } else if (chrome.url !== null || chrome.liveVersion !== null) {
    throw new Error(
      `${loc}.stores.chrome: non-live status requires url === null and liveVersion === null`,
    );
  }

  assertStringArray(root.themePresets, `${loc}.themePresets`);

  assertNonEmptyArray(root.dataDisclosures, `${loc}.dataDisclosures`).forEach((item, i) => {
    const dLoc = `${loc}.dataDisclosures[${i}]`;

    assertStrings(
      assertRecord(item, dLoc),
      ['featureMode', 'dataProcessed', 'transmittedOffDevice', 'destination'],
      dLoc,
    );
  });

  assertNonEmptyArray(root.permissions, `${loc}.permissions`).forEach((item, i) => {
    const pLoc = `${loc}.permissions[${i}]`;
    const row = assertRecord(item, pLoc);

    assertStrings(row, ['permission', 'type', 'justification'], pLoc);

    if (!PERMISSION_TYPES.has(String(row.type))) {
      throw new Error(`${pLoc}.type: invalid "${String(row.type)}"`);
    }
  });

  assertStringArray(root.chromeDataUseCertifications, `${loc}.chromeDataUseCertifications`);

  return root as unknown as UpstreamManifestMap['inquest-extension'];
}

function validateRemand(root: Record<string, unknown>) {
  const loc = 'remand';

  assertAllowedRepo(root.repo, ['judexlabs', 'remand'].join('/'), `${loc}.repo`);

  if (root.productId !== 'remand') {
    throw new Error(`${loc}.productId: expected "remand"`);
  }

  assertNonEmptyString(root.tag, `${loc}.tag`);

  assertHttpsUrl(root.releaseUrl, `${loc}.releaseUrl`);

  assertHttpsUrl(root.changelogUrl, `${loc}.changelogUrl`);

  const artifacts = assertRecord(root.artifacts, `${loc}.artifacts`);
  const cli = assertRecord(artifacts.cli, `${loc}.artifacts.cli`);
  const lint = assertRecord(artifacts.lint, `${loc}.artifacts.lint`);

  assertStrings(cli, ['binary', 'name', 'version'], `${loc}.artifacts.cli`);

  assertHttpsUrl(cli.installScriptUrl, `${loc}.artifacts.cli.installScriptUrl`);

  parseSemver(String(cli.version));

  if (cli.registry !== 'crates.io') {
    throw new Error(`${loc}.artifacts.cli.registry: expected "crates.io"`);
  }

  assertStrings(lint, ['name', 'version'], `${loc}.artifacts.lint`);

  parseSemver(String(lint.version));

  if (lint.registry !== 'npm') {
    throw new Error(`${loc}.artifacts.lint.registry: expected "npm"`);
  }

  assertStringArray(root.cliSubcommands, `${loc}.cliSubcommands`);

  assertMcpTools(root.mcpTools, `${loc}.mcpTools`);

  assertStringArray(root.supportedStacks, `${loc}.supportedStacks`);

  const seenRules = new Set<string>();

  assertNonEmptyArray(root.rules, `${loc}.rules`).forEach((item, i) => {
    const rLoc = `${loc}.rules[${i}]`;
    const rule = assertRecord(item, rLoc);
    const id = assertNonEmptyString(rule.id, `${rLoc}.id`);

    if (seenRules.has(id)) {
      throw new Error(`${loc}.rules: duplicate rule "${id}"`);
    }

    seenRules.add(id);

    assertNonEmptyString(rule.summary, `${rLoc}.summary`);
  });

  return root as unknown as UpstreamManifestMap['remand'];
}

export function validateManifest<K extends SourceId>(sourceId: K, input: unknown) {
  const root = assertRecord(input, sourceId);

  if (root.schemaVersion !== 1) {
    throw new Error(`${sourceId}.schemaVersion: expected 1`);
  }

  if (root.sourceId !== sourceId) {
    throw new Error(`${sourceId}.sourceId: expected "${sourceId}", got "${String(root.sourceId)}"`);
  }

  assertNoForbiddenTokens(root, sourceId);

  if (sourceId === 'inquest-mcp') {
    return validateInquestMcp(root) as UpstreamManifestMap[K];
  }

  if (sourceId === 'inquest-extension') {
    return validateInquestExtension(root) as UpstreamManifestMap[K];
  }

  return validateRemand(root) as UpstreamManifestMap[K];
}

export function validateSyncState(input: unknown, options: { allowPartial?: boolean } = {}) {
  const root = assertRecord(input, 'sync-state');

  if (root.schemaVersion !== 1) {
    throw new Error('sync-state.schemaVersion: expected 1');
  }

  const sources = assertRecord(root.sources, 'sync-state.sources');

  for (const id of SOURCE_IDS) {
    if (options.allowPartial && !Object.hasOwn(sources, id)) {
      continue;
    }

    const loc = `sync-state.sources.${id}`;
    const entry = assertRecord(sources[id], loc);

    if (entry.file !== `${id}.json`) {
      throw new Error(`${loc}.file: expected "${id}.json"`);
    }

    if (!SHA256_RE.test(assertNonEmptyString(entry.sha256, `${loc}.sha256`))) {
      throw new Error(`${loc}.sha256: expected 64 lowercase hex chars`);
    }

    if (!ISO_DATE_RE.test(assertNonEmptyString(entry.syncedAt, `${loc}.syncedAt`))) {
      throw new Error(`${loc}.syncedAt: expected YYYY-MM-DD`);
    }

    const syncedVersion = assertNonEmptyString(entry.syncedVersion, `${loc}.syncedVersion`);

    const syncedMajorMinor = assertNonEmptyString(
      entry.syncedMajorMinor,
      `${loc}.syncedMajorMinor`,
    );

    if (
      !MAJOR_MINOR_RE.test(syncedMajorMinor) ||
      majorMinorOf(syncedVersion) !== syncedMajorMinor
    ) {
      throw new Error(
        `${loc}.syncedMajorMinor ("${syncedMajorMinor}") does not match syncedVersion ("${syncedVersion}")`,
      );
    }

    const secondary = assertRecord(entry.secondaryVersions, `${loc}.secondaryVersions`);

    for (const [key, val] of Object.entries(secondary)) {
      if (val !== null) {
        parseSemver(assertNonEmptyString(val, `${loc}.secondaryVersions.${key}`));
      }
    }
  }

  return root as unknown as SyncStateFile;
}
