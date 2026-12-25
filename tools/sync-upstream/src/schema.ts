import type {
  InquestExtensionManifest,
  InquestMcpManifest,
  RemandManifest,
  SourceId,
  SyncState,
  UpstreamManifest,
} from './schema-types.ts';
import { compareSemver, majorMinorOf, parseSemver } from './semver.ts';

export const SOURCE_IDS: readonly SourceId[] = ['inquest-mcp', 'inquest-extension', 'remand'];

export const PUBLIC_REPO_ALLOWLIST = {
  'inquest-mcp': ['judexlabs', 'inquest-mcp'].join('/'),
  remand: ['judexlabs', 'remand'].join('/'),
  docket: ['judexlabs', 'docket'].join('/'),
} as const;

const ALLOWED_REPOS: readonly string[] = Object.values(PUBLIC_REPO_ALLOWLIST);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAJOR_MINOR_RE = /^\d+\.\d+$/;
const SEVERITIES = new Set(['veto', 'warn']);
const SCOPES = new Set(['inquest-and-probe', 'inquest-only', 'probe-only']);
const PERMISSION_TYPES = new Set(['permissions', 'host_permissions']);

const esc = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const lit = (label: string, needle: string) => ({ label, pattern: new RegExp(esc(needle), 'i') });
const ORG = 'judexlabs';
const INQUEST_REPO = [ORG, 'inquest'].join('/');

const FORBIDDEN_RULES: readonly { label: string; pattern: RegExp }[] = [
  {
    label: 'private-inquest-repo',
    pattern: new RegExp(`(?<!@)${esc(INQUEST_REPO)}(?!-mcp(?![a-z0-9-]))`, 'i'),
  },
  {
    label: 'private-inquest-package',
    pattern: new RegExp(`@${esc(INQUEST_REPO)}(?!-(?:mcp|protocol)(?![a-z0-9-]))`, 'i'),
  },
  lit('extension-package', [`@${ORG}`, 'inquest-extension'].join('/')),
  lit('inquest-core-package', [`@${ORG}`, 'inquest-core'].join('/')),
  lit('base-core-package', [`@${ORG}`, 'core'].join('/')),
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
  lit('relative-parent-file-dep', ['file:', '..'].join('')),
  lit('legacy-owner-repo', ['litingyes', 'judex'].join('/')),
  lit('stale-mcp-branch-link', ['browser-extension-mcp', 'blob', 'main', ''].join('/')),
  lit('stale-inquest-mcp-branch-link', ['inquest-mcp', 'blob', 'main', ''].join('/')),
  lit('dead-hash-href', ['href=', '"#"'].join('')),
  lit('javascript-void-link', ['javascript:', 'void(0)'].join('')),
  lit('fake-telemetry-class', ['animate', 'pulse'].join('-')),
];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function fail(message: string): never {
  throw new Error(message);
}

function assertRecord(value: unknown, loc: string) {
  return isRecord(value) ? value : fail(`${loc}: expected object`);
}

function assertNonEmptyString(value: unknown, loc: string) {
  return typeof value === 'string' && value.trim().length > 0
    ? value
    : fail(`${loc}: expected non-empty string`);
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
    fail(`${loc}: invalid URL "${raw}"`);
  }

  return parsed.protocol === 'https:'
    ? raw
    : fail(`${loc}: expected https:// URL, got "${parsed.protocol}"`);
}

function assertInteger(value: unknown, loc: string, min: number, max?: number) {
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < min ||
    (max !== undefined && value > max)
  ) {
    fail(`${loc}: expected integer in [${min}, ${max ?? '∞'}]`);
  }
}

function assertBoolean(value: unknown, loc: string) {
  if (typeof value !== 'boolean') {
    fail(`${loc}: expected boolean`);
  }
}

function assertStringArray(value: unknown, loc: string) {
  if (!Array.isArray(value)) {
    fail(`${loc}: expected array`);
  }

  return value.map((item, i) => assertNonEmptyString(item, `${loc}[${i}]`));
}

function assertNonEmptyArray(value: unknown, loc: string) {
  return Array.isArray(value) && value.length > 0
    ? (value as readonly unknown[])
    : fail(`${loc}: expected non-empty array`);
}

function assertStandards(value: unknown, loc: string) {
  assertNonEmptyArray(value, loc).forEach((item, i) => {
    const entry = assertRecord(item, `${loc}[${i}]`);
    assertStrings(entry, ['source', 'title'], `${loc}[${i}]`);
    assertHttpsUrl(entry.url, `${loc}[${i}].url`);
    if (entry.code !== undefined) assertNonEmptyString(entry.code, `${loc}[${i}].code`);
  });
}

function assertMcpTools(value: unknown, loc: string) {
  const seen = new Set<string>();
  assertNonEmptyArray(value, loc).forEach((item, i) => {
    const tool = assertRecord(item, `${loc}[${i}]`);
    const name = assertNonEmptyString(tool.name, `${loc}[${i}].name`);
    assertNonEmptyString(tool.description, `${loc}[${i}].description`);
    if (seen.has(name)) fail(`${loc}: duplicate MCP tool "${name}"`);
    seen.add(name);
    if (tool.inputKeys !== undefined) assertStringArray(tool.inputKeys, `${loc}[${i}].inputKeys`);
  });
}

function checkTextForbidden(text: string, loc: string, isKey: boolean) {
  for (const rule of FORBIDDEN_RULES) {
    if (rule.pattern.test(text)) {
      fail(`${loc}: forbidden token detected${isKey ? ' in key' : ''} (${rule.label})`);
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
    fail(`${loc}: repository "${value}" is not permitted (expected "${expected}")`);
  }
}

function assertUniqueId(
  seen: Set<string>,
  item: Record<string, unknown>,
  listLoc: string,
  i: number,
) {
  const id = assertNonEmptyString(item.id, `${listLoc}[${i}].id`);
  if (seen.has(id)) fail(`${listLoc}: duplicate entry "${id}"`);
  seen.add(id);
}

function validateInquestMcp(root: Record<string, unknown>) {
  const loc = 'inquest-mcp';
  assertAllowedRepo(root.repo, PUBLIC_REPO_ALLOWLIST['inquest-mcp'], `${loc}.repo`);
  if (root.productId !== 'inquest') fail(`${loc}.productId: expected "inquest"`);
  assertNonEmptyString(root.tag, `${loc}.tag`);
  assertHttpsUrl(root.releaseUrl, `${loc}.releaseUrl`);
  assertHttpsUrl(root.changelogUrl, `${loc}.changelogUrl`);

  const artifacts = assertRecord(root.artifacts, `${loc}.artifacts`);
  const mcp = assertRecord(artifacts.mcp, `${loc}.artifacts.mcp`);
  const protocolArt = assertRecord(artifacts.protocol, `${loc}.artifacts.protocol`);
  assertNonEmptyString(mcp.name, `${loc}.artifacts.mcp.name`);
  parseSemver(assertNonEmptyString(mcp.version, `${loc}.artifacts.mcp.version`));
  if (mcp.registry !== 'npm' || (mcp.status !== 'published' && mcp.status !== 'unpublished')) {
    fail(`${loc}.artifacts.mcp: invalid registry or status`);
  }
  assertNonEmptyString(protocolArt.name, `${loc}.artifacts.protocol.name`);
  parseSemver(assertNonEmptyString(protocolArt.version, `${loc}.artifacts.protocol.version`));
  if (protocolArt.registry !== 'npm') fail(`${loc}.artifacts.protocol.registry: expected "npm"`);

  const install = assertRecord(root.install, `${loc}.install`);
  assertNonEmptyString(install.pluginPath, `${loc}.install.pluginPath`);
  assertHttpsUrl(install.universalInstallUrl, `${loc}.install.universalInstallUrl`);
  assertHttpsUrl(install.fallbackInstallUrl, `${loc}.install.fallbackInstallUrl`);
  assertMcpTools(root.mcpTools, `${loc}.mcpTools`);

  const protocol = assertRecord(root.protocol, `${loc}.protocol`);
  assertInteger(protocol.bridgeProtocolVersion, `${loc}.protocol.bridgeProtocolVersion`, 1);
  assertInteger(protocol.defaultBridgePort, `${loc}.protocol.defaultBridgePort`, 1, 65_535);
  assertStringArray(protocol.capabilities, `${loc}.protocol.capabilities`);
  assertStringArray(protocol.errorCodes, `${loc}.protocol.errorCodes`);
  assertStringArray(protocol.runtimeExports, `${loc}.protocol.runtimeExports`);
  assertStringArray(protocol.typeExports, `${loc}.protocol.typeExports`);
  const wsCloseCodes = assertRecord(protocol.wsCloseCodes, `${loc}.protocol.wsCloseCodes`);
  assertInteger(wsCloseCodes.authFailed, `${loc}.protocol.wsCloseCodes.authFailed`, 1000, 4999);
  assertInteger(
    wsCloseCodes.pairingLocked,
    `${loc}.protocol.wsCloseCodes.pairingLocked`,
    1000,
    4999,
  );

  const ruleGroups = assertStringArray(root.ruleGroups, `${loc}.ruleGroups`);
  const groupSet = new Set(ruleGroups);
  if (groupSet.size !== ruleGroups.length || ruleGroups.length === 0) {
    fail(`${loc}.ruleGroups: expected unique non-empty group IDs`);
  }

  const seenRules = new Set<string>();
  assertNonEmptyArray(root.rules, `${loc}.rules`).forEach((item, i) => {
    const rLoc = `${loc}.rules[${i}]`;
    const rule = assertRecord(item, rLoc);
    assertUniqueId(seenRules, rule, `${loc}.rules`, i);
    assertNonEmptyString(rule.category, `${rLoc}.category`);
    if (!groupSet.has(assertNonEmptyString(rule.group, `${rLoc}.group`))) {
      fail(`${rLoc}.group: unknown group "${String(rule.group)}"`);
    }
    if (!SEVERITIES.has(assertNonEmptyString(rule.defaultSeverity, `${rLoc}.defaultSeverity`))) {
      fail(`${rLoc}.defaultSeverity: invalid "${String(rule.defaultSeverity)}"`);
    }
    if (!SCOPES.has(assertNonEmptyString(rule.scope, `${rLoc}.scope`))) {
      fail(`${rLoc}.scope: invalid "${String(rule.scope)}"`);
    }
    assertStandards(rule.standards, `${rLoc}.standards`);
  });

  const seenChecks = new Set<string>();
  assertNonEmptyArray(root.seoGeoChecks, `${loc}.seoGeoChecks`).forEach((item, i) => {
    const cLoc = `${loc}.seoGeoChecks[${i}]`;
    const check = assertRecord(item, cLoc);
    assertUniqueId(seenChecks, check, `${loc}.seoGeoChecks`, i);
    assertNonEmptyString(check.dimension, `${cLoc}.dimension`);
    assertBoolean(check.requiresNetwork, `${cLoc}.requiresNetwork`);
    assertStringArray(check.targets, `${cLoc}.targets`);
    assertStandards(check.standards, `${cLoc}.standards`);
  });
}

function validateInquestExtension(root: Record<string, unknown>) {
  const loc = 'inquest-extension';
  if (Object.hasOwn(root, 'repo')) {
    fail(`${loc}.repo: must not be present on private extension manifest`);
  }
  if (root.productId !== 'inquest') fail(`${loc}.productId: expected "inquest"`);

  const version = assertNonEmptyString(root.version, `${loc}.version`);
  parseSemver(version);
  const releasedAt = assertNonEmptyString(root.releasedAt, `${loc}.releasedAt`);
  if (!ISO_DATE_RE.test(releasedAt)) {
    fail(`${loc}.releasedAt: expected YYYY-MM-DD, got "${releasedAt}"`);
  }

  const chrome = assertRecord(
    assertRecord(root.stores, `${loc}.stores`).chrome,
    `${loc}.stores.chrome`,
  );
  assertNonEmptyString(chrome.extensionId, `${loc}.stores.chrome.extensionId`);
  if (
    chrome.status !== 'live' &&
    chrome.status !== 'review-pending' &&
    chrome.status !== 'unlisted'
  ) {
    fail(`${loc}.stores.chrome.status: expected "live", "review-pending", or "unlisted"`);
  }
  if (chrome.status === 'live') {
    assertHttpsUrl(chrome.url, `${loc}.stores.chrome.url`);
    const liveVersion = assertNonEmptyString(
      chrome.liveVersion,
      `${loc}.stores.chrome.liveVersion`,
    );
    parseSemver(liveVersion);
    if (compareSemver(liveVersion, version) > 0) {
      fail(`${loc}.stores.chrome.liveVersion ("${liveVersion}") exceeds version ("${version}")`);
    }
  } else if (chrome.url !== null || chrome.liveVersion !== null) {
    fail(`${loc}.stores.chrome: non-live status requires url === null and liveVersion === null`);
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
    if (!PERMISSION_TYPES.has(String(row.type)))
      fail(`${pLoc}.type: invalid "${String(row.type)}"`);
  });
  assertStringArray(root.chromeDataUseCertifications, `${loc}.chromeDataUseCertifications`);
}

function validateRemand(root: Record<string, unknown>) {
  const loc = 'remand';
  assertAllowedRepo(root.repo, PUBLIC_REPO_ALLOWLIST.remand, `${loc}.repo`);
  if (root.productId !== 'remand') fail(`${loc}.productId: expected "remand"`);
  assertNonEmptyString(root.tag, `${loc}.tag`);
  assertHttpsUrl(root.releaseUrl, `${loc}.releaseUrl`);
  assertHttpsUrl(root.changelogUrl, `${loc}.changelogUrl`);

  const artifacts = assertRecord(root.artifacts, `${loc}.artifacts`);
  const cli = assertRecord(artifacts.cli, `${loc}.artifacts.cli`);
  const lint = assertRecord(artifacts.lint, `${loc}.artifacts.lint`);
  assertStrings(cli, ['binary', 'name', 'version'], `${loc}.artifacts.cli`);
  assertHttpsUrl(cli.installScriptUrl, `${loc}.artifacts.cli.installScriptUrl`);
  parseSemver(String(cli.version));
  if (cli.registry !== 'crates.io') fail(`${loc}.artifacts.cli.registry: expected "crates.io"`);
  assertStrings(lint, ['name', 'version'], `${loc}.artifacts.lint`);
  parseSemver(String(lint.version));
  if (lint.registry !== 'npm') fail(`${loc}.artifacts.lint.registry: expected "npm"`);

  assertStringArray(root.cliSubcommands, `${loc}.cliSubcommands`);
  assertMcpTools(root.mcpTools, `${loc}.mcpTools`);
  assertStringArray(root.supportedStacks, `${loc}.supportedStacks`);

  const seenRules = new Set<string>();
  assertNonEmptyArray(root.rules, `${loc}.rules`).forEach((item, i) => {
    const rLoc = `${loc}.rules[${i}]`;
    const rule = assertRecord(item, rLoc);
    assertUniqueId(seenRules, rule, `${loc}.rules`, i);
    assertStrings(rule, ['domain', 'engine', 'defaultAction', 'summary'], rLoc);
    assertStringArray(rule.languages, `${rLoc}.languages`);
    if (rule.lintRule !== null) assertNonEmptyString(rule.lintRule, `${rLoc}.lintRule`);
    assertBoolean(rule.waivable, `${rLoc}.waivable`);
  });
}

type ManifestBySource = {
  'inquest-mcp': InquestMcpManifest;
  'inquest-extension': InquestExtensionManifest;
  remand: RemandManifest;
};

export function validateManifest<K extends SourceId>(sourceId: K, input: unknown) {
  const root = assertRecord(input, sourceId);
  if (root.schemaVersion !== 1) fail(`${sourceId}.schemaVersion: expected 1`);
  if (root.sourceId !== sourceId) {
    fail(`${sourceId}.sourceId: expected "${sourceId}", got "${String(root.sourceId)}"`);
  }
  assertNoForbiddenTokens(root, sourceId);
  if (sourceId === 'inquest-mcp') validateInquestMcp(root);
  else if (sourceId === 'inquest-extension') validateInquestExtension(root);
  else validateRemand(root);

  return input as ManifestBySource[K];
}

export function validateSyncState(
  input: unknown,
  options: { allowPartial?: boolean } = {},
): SyncState {
  const root = assertRecord(input, 'sync-state');
  if (root.schemaVersion !== 1) fail('sync-state.schemaVersion: expected 1');
  const sources = assertRecord(root.sources, 'sync-state.sources');

  for (const id of SOURCE_IDS) {
    if (options.allowPartial && !Object.hasOwn(sources, id)) continue;
    const loc = `sync-state.sources.${id}`;
    const entry = assertRecord(sources[id], loc);
    if (!ISO_DATE_RE.test(assertNonEmptyString(entry.lastReviewedAt, `${loc}.lastReviewedAt`))) {
      fail(`${loc}.lastReviewedAt: expected YYYY-MM-DD`);
    }
    const lastReviewedVersion = assertNonEmptyString(
      entry.lastReviewedVersion,
      `${loc}.lastReviewedVersion`,
    );
    parseSemver(lastReviewedVersion);
    const syncedMajorMinor = assertNonEmptyString(
      entry.syncedMajorMinor,
      `${loc}.syncedMajorMinor`,
    );
    if (
      !MAJOR_MINOR_RE.test(syncedMajorMinor) ||
      majorMinorOf(lastReviewedVersion) !== syncedMajorMinor
    ) {
      fail(
        `${loc}.syncedMajorMinor ("${syncedMajorMinor}") does not match lastReviewedVersion ("${lastReviewedVersion}")`,
      );
    }
  }

  return input as SyncState;
}

export function getManifestVersion(manifest: UpstreamManifest) {
  if (manifest.sourceId === 'inquest-mcp') return manifest.artifacts.mcp.version;
  if (manifest.sourceId === 'inquest-extension') return manifest.version;
  return manifest.artifacts.cli.version;
}
