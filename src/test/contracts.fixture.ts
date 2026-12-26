import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UPSTREAM_INQUEST_EXTENSION, UPSTREAM_INQUEST_MCP, UPSTREAM_REMAND } from '@/data/upstream';
import { toDocsPath } from '@/i18n/urls';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const distDir = path.join(repoRoot, 'dist/client');

const MCP_SLUGS = [
  'inquest/mcp',
  'inquest/mcp/installation',
  'inquest/mcp/pairing',
  'inquest/mcp/tools',
  'inquest/mcp/workflows',
  'inquest/mcp/troubleshooting',
] as const;

const EXTENSION_DOC_SLUGS = [
  'inquest',
  'inquest/installation',
  'inquest/quick-start',
  'inquest/workflows/audit',
  'inquest/workflows/element-probe',
  'inquest/workflows/theme-sandbox',
  'inquest/workflows/ai-critique',
  'inquest/workflows/seo-geo',
  'inquest/rules',
  'inquest/rules/hard-defects',
  'inquest/rules/visual-order',
  'inquest/rules/interaction-craft',
  'inquest/rules/design-drift',
  'inquest/rules/slop',
  ...MCP_SLUGS,
  'inquest/security-and-permissions',
] as const;

const REMAND_DOC_SLUGS = [
  'remand',
  'remand/installation',
  'remand/quick-start',
  'remand/cli-and-modes',
  'remand/configuration',
  'remand/receipts-and-ratchets',
  'remand/stacks-and-adapters',
  'remand/rules',
  'remand/rules/built-in',
  'remand/rules/remand-lint',
  'remand/mcp',
  'remand/ci-and-troubleshooting',
] as const;

const ALL_DOC_PAGE_SLUGS = [...REMAND_DOC_SLUGS, ...EXTENSION_DOC_SLUGS] as const;

const REMAND_BUILT_IN_RULE_IDS = UPSTREAM_REMAND.rules
  .filter((rule) => rule.engine !== 'remand-lint')
  .map((rule) => rule.id);

const REMAND_LINT_RULE_IDS = UPSTREAM_REMAND.rules
  .filter((rule) => rule.engine === 'remand-lint')
  .map((rule) => rule.id);

const REMAND_LINT_RULE_NAMES = UPSTREAM_REMAND.rules.flatMap((rule) =>
  rule.lintRule === null ? [] : [rule.lintRule],
);

const RULE_PAGES = UPSTREAM_INQUEST_MCP.ruleGroups.map((group) => {
  const groupRules = UPSTREAM_INQUEST_MCP.rules.filter((rule) => rule.group === group);
  const rawSeverity = groupRules[0]?.defaultSeverity ?? 'warn';

  return {
    slug: `inquest/rules/${group}`,
    severity: rawSeverity === 'veto' ? 'Veto' : 'Warn',
    rules: groupRules.map((rule) => ({
      id: rule.id,
      urls: rule.standards.map((std) => std.url),
    })),
  };
});

export const CONTRACTS = {
  repoRoot,
  distDir,
  selfFile: path.resolve(fileURLToPath(import.meta.url)),
  upstream: {
    inquestMcp: UPSTREAM_INQUEST_MCP,
    inquestExtension: UPSTREAM_INQUEST_EXTENSION,
    remand: UPSTREAM_REMAND,
  },
  locales: [
    { id: 'en', prefix: '', htmlLang: 'en', docsHubTitle: 'Judex Labs Docs' },
    { id: 'zh-cn', prefix: 'zh-cn', htmlLang: 'zh-CN', docsHubTitle: 'Judex Labs 文档' },
  ] as const,
  mcpSlugs: MCP_SLUGS,
  remandDocSlugs: REMAND_DOC_SLUGS,
  extensionDocSlugs: EXTENSION_DOC_SLUGS,
  allDocPageSlugs: ALL_DOC_PAGE_SLUGS,
  remandBuiltInRuleIds: REMAND_BUILT_IN_RULE_IDS,
  remandLintRuleIds: REMAND_LINT_RULE_IDS,
  remandRuleIds: [...REMAND_BUILT_IN_RULE_IDS, ...REMAND_LINT_RULE_IDS],
  remandLintRuleNames: REMAND_LINT_RULE_NAMES,
  remandCliSubcommands: UPSTREAM_REMAND.cliSubcommands,
  remandMcpTools: UPSTREAM_REMAND.mcpTools.map((tool) => tool.name),
  rulePages: RULE_PAGES,
  allRuleIds: RULE_PAGES.flatMap((group) => group.rules.map((rule) => rule.id)),
  themePresets: UPSTREAM_INQUEST_EXTENSION.themePresets,
  requiredPermissions: UPSTREAM_INQUEST_EXTENSION.permissions.map((entry) => entry.permission),
  mcpTools: UPSTREAM_INQUEST_MCP.mcpTools.map((tool) => tool.name),
  mcpErrorCodes: UPSTREAM_INQUEST_MCP.protocol.errorCodes,
  protocolExports: [
    'Verdict',
    'ElementProbe',
    'ElementDistance',
    'PageDossier',
    'ThemePatch',
    'AiCritiqueResult',
    'PageJudgeState',
    'KNOWN_RULE_IDS',
    'RULE_CATALOG',
    'getRuleCatalogEntry',
    'ALL_RULE_GROUPS',
    'MCP_BRIDGE_PROTOCOL_VERSION',
    'DEFAULT_MCP_BRIDGE_PORT',
    'McpWireFrame',
    'McpRpcMethod',
    'McpErrorCode',
    'serializeThemePatchCss',
    'formatDossierForAgent',
    'formatAiCritiqueForAgent',
    'formatProbeForAgent',
  ],
  universalInstallUrl: UPSTREAM_INQUEST_MCP.install.universalInstallUrl,
  fallbackInstallUrl: UPSTREAM_INQUEST_MCP.install.fallbackInstallUrl,
  sharedRootEndpoints: new Set([
    '/llms.txt',
    '/llms-full.txt',
    '/docs/inquest/llms-full.txt',
    '/docs/remand/llms-full.txt',
  ]),
  forbiddenPatterns: [
    'href="#"',
    'javascript:void(0)',
    'docs.judexlabs.com',
    'github.com/judexlabs/docs',
    'litingyes/judex',
    'judexlabs/inquest-private',
    'inquest-private',
    'github.com/judexlabs/inquest-mcp',
    'raw.githubusercontent.com/judexlabs/inquest-mcp',
    'browser-extension-mcp/blob/main/',
    'inquest-mcp/blob/main/',
    'inquest/blob/main/',
    '/Users/',
    '/home/',
    'file:../',
    'apps/extension',
    'packages/core',
    '@judexlabs/core',
    '@judexlabs/inquest-core',
    '@judexlabs/inquest-extension',
    'normalizeThemePatch',
    'wcag-guard',
    'animate-pulse',
    'optical-crosshair',
    'docs/superpowers/',
    '@hamur/',
  ],
  prunedPagefindPatterns: [
    /^pagefind-ui\./,
    /^pagefind-modular-ui\./,
    /^pagefind-component-ui\./,
    /^pagefind-highlight\.js$/,
  ],
  textExtensions: new Set([
    '.html',
    '.mdx',
    '.md',
    '.txt',
    '.xml',
    '.js',
    '.mjs',
    '.ts',
    '.tsx',
    '.jsx',
    '.css',
    '.svg',
    '.json',
    '.jsonc',
  ]),
} as const;

export function readRepoFile(relativePath: string) {
  return fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');
}

export function readDistFile(relativePath: string) {
  return fs.readFileSync(path.join(distDir, relativePath), 'utf8');
}

export function readRouteHtml(route: string) {
  const clean = route.replace(/^\/+|\/+$/g, '');

  if (clean === '') {
    return readDistFile('index.html');
  }

  if (clean === '404') {
    return readDistFile('404.html');
  }

  return readDistFile(path.join(clean, 'index.html'));
}

export function toLocalizedRoute(slug: string, locale: 'en' | 'zh-cn') {
  return toDocsPath(slug, locale);
}

export function walkFiles(dir: string, excludedFiles?: Set<string>): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }

  const results: string[] = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (
        entry.name === '.superpowers' ||
        entry.name === '.worktrees' ||
        entry.name === 'node_modules'
      ) {
        continue;
      }

      results.push(...walkFiles(fullPath, excludedFiles));
      continue;
    }

    if (excludedFiles?.has(path.resolve(fullPath))) {
      continue;
    }

    results.push(fullPath);
  }

  return results;
}
