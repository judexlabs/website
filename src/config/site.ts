import {
  UPSTREAM_INQUEST_EXTENSION,
  UPSTREAM_INQUEST_MCP,
  UPSTREAM_REMAND,
} from '../data/upstream/index.ts';

export type StoreStatus = 'review-pending' | 'live' | 'unlisted';

export interface StoreLinkConfig {
  readonly status: StoreStatus;
  readonly url: string | null;
  readonly liveVersion: string | null;
}

export type McpPackageStatus = 'unpublished' | 'published';

const SITE_URL = 'https://judexlabs.com';
const DOCS_URL = `${SITE_URL}/docs`;
const DOCS_RULES_URL = `${DOCS_URL}/inquest/rules`;
const MCP_REPO_URL = `https://github.com/${UPSTREAM_INQUEST_MCP.repo}`;
const MCP_INSTALL_URL = `${MCP_REPO_URL}/blob/release/INSTALL.md`;
const REMAND_REPO_URL = `https://github.com/${UPSTREAM_REMAND.repo}`;
const REMAND_DOCS_URL = `${DOCS_URL}/remand`;

const chromeStore = UPSTREAM_INQUEST_EXTENSION.stores.chrome;

function resolveStoreStatus(raw: string): StoreStatus {
  if (raw === 'live' || raw === 'review-pending' || raw === 'unlisted') {
    return raw;
  }

  throw new Error(`Unsupported Chrome Web Store status "${raw}".`);
}

function resolveMcpPackageStatus(raw: string | undefined): McpPackageStatus {
  if (raw === 'published' || raw === 'unpublished') {
    return raw;
  }

  return 'unpublished';
}

export const SITE_CONFIG = {
  siteUrl: SITE_URL,
  websiteRepoUrl: 'https://github.com/judexlabs/website',
  docketUrl: 'https://docket.judexlabs.com',
  docketRepoUrl: 'https://github.com/judexlabs/docket',
  assizeUrl: 'https://assize.judexlabs.com',
  assizeRepoUrl: 'https://github.com/judexlabs/assize',
  remandUrl: `${SITE_URL}/remand`,
  remandRepoUrl: REMAND_REPO_URL,
  remandDocsUrl: REMAND_DOCS_URL,
  remandDocsRuleUrl: `${REMAND_DOCS_URL}/rules`,
  remandDocsConfigUrl: `${REMAND_DOCS_URL}/configuration`,
  remandDocsMcpUrl: `${REMAND_DOCS_URL}/mcp`,
  remandInstallScriptUrl: UPSTREAM_REMAND.artifacts.cli.installScriptUrl,
  remandVersion: UPSTREAM_REMAND.artifacts.cli.version,
  remandLintPackageName: UPSTREAM_REMAND.artifacts.lint.name,
  inquestUrl: `${SITE_URL}/inquest`,
  inquestDocsUrl: `${DOCS_URL}/inquest`,
  docsUrl: DOCS_URL,
  docsLlmsUrl: `${SITE_URL}/llms.txt`,
  docsRulesUrl: DOCS_RULES_URL,
  docsRuleGroupUrls: {
    'hard-defects': `${DOCS_RULES_URL}/hard-defects`,
    'visual-order': `${DOCS_RULES_URL}/visual-order`,
    'interaction-craft': `${DOCS_RULES_URL}/interaction-craft`,
    'design-drift': `${DOCS_RULES_URL}/design-drift`,
    slop: `${DOCS_RULES_URL}/slop`,
  },
  docsIsFallback: false,
  privacyUrl: `${SITE_URL}/privacy`,
  privacyExtensionUrl: `${SITE_URL}/privacy/inquest`,
  charterUrl: 'https://github.com/judexlabs/.github/blob/release/CHARTER.md',
  charterZhUrl: 'https://github.com/judexlabs/.github/blob/release/CHARTER.zh-CN.md',
  githubOrgUrl: 'https://github.com/judexlabs',
  mcpRepoUrl: MCP_REPO_URL,
  mcpInstallUrl: MCP_INSTALL_URL,
  mcpInstallFallbackUrl: UPSTREAM_INQUEST_MCP.install.fallbackInstallUrl,
  mcpPackageStatus: resolveMcpPackageStatus(UPSTREAM_INQUEST_MCP.artifacts.mcp.status),
  version: UPSTREAM_INQUEST_EXTENSION.version,
  mcpVersion: UPSTREAM_INQUEST_MCP.artifacts.mcp.version,
  liveChromeVersion: chromeStore.liveVersion,
  effectiveDate: 'December 23, 2026',
  emails: {
    privacy: 'privacy@judexlabs.com',
    support: 'support@judexlabs.com',
    social: 'social@judexlabs.com',
  },
  stores: {
    chrome: {
      status: resolveStoreStatus(chromeStore.status),
      url: chromeStore.url,
      liveVersion: chromeStore.liveVersion,
    } satisfies StoreLinkConfig,
  },
} as const;
