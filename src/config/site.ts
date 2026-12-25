import { UPSTREAM_INQUEST_EXTENSION, UPSTREAM_INQUEST_MCP, UPSTREAM_REMAND } from '@/data/upstream';

export type StoreStatus = 'review-pending' | 'live' | 'unlisted';

export interface StoreLinkConfig {
  readonly status: StoreStatus;
  readonly url: string | null;
  readonly liveVersion: string | null;
}

export type McpPackageStatus = 'unpublished' | 'published';

const DOCS_URL = 'https://docs.judexlabs.com';
const DOCS_RULES_URL = `${DOCS_URL}/inquest/rules`;
const MCP_REPO_URL = `https://github.com/${UPSTREAM_INQUEST_MCP.repo}`;
const MCP_INSTALL_URL = `${MCP_REPO_URL}/blob/release/INSTALL.md`;
const REMAND_REPO_URL = `https://github.com/${UPSTREAM_REMAND.repo}`;
const REMAND_DOCS_URL = `${DOCS_URL}/remand`;

const chromeStore = UPSTREAM_INQUEST_EXTENSION.stores.chrome;

export const SITE_CONFIG = {
  siteUrl: 'https://judexlabs.com',
  docketUrl: 'https://docket.judexlabs.com',
  docketRepoUrl: 'https://github.com/judexlabs/docket',
  remandUrl: 'https://judexlabs.com/remand',
  remandRepoUrl: REMAND_REPO_URL,
  remandDocsUrl: REMAND_DOCS_URL,
  remandDocsRuleUrl: `${REMAND_DOCS_URL}/rules`,
  remandDocsConfigUrl: `${REMAND_DOCS_URL}/configuration`,
  remandDocsMcpUrl: `${REMAND_DOCS_URL}/mcp`,
  remandInstallScriptUrl: UPSTREAM_REMAND.artifacts.cli.installScriptUrl,
  remandVersion: UPSTREAM_REMAND.artifacts.cli.version,
  inquestUrl: 'https://judexlabs.com/inquest',
  inquestDocsUrl: `${DOCS_URL}/inquest`,
  docsUrl: DOCS_URL,
  docsLlmsUrl: `${DOCS_URL}/llms.txt`,
  docsRulesUrl: DOCS_RULES_URL,
  docsRuleGroupUrls: {
    'hard-defects': `${DOCS_RULES_URL}/hard-defects`,
    'visual-order': `${DOCS_RULES_URL}/visual-order`,
    'interaction-craft': `${DOCS_RULES_URL}/interaction-craft`,
    'design-drift': `${DOCS_RULES_URL}/design-drift`,
    slop: `${DOCS_RULES_URL}/slop`,
  },
  docsIsFallback: false,
  githubOrgUrl: 'https://github.com/judexlabs',
  mcpRepoUrl: MCP_REPO_URL,
  mcpInstallUrl: MCP_INSTALL_URL,
  mcpInstallFallbackUrl: UPSTREAM_INQUEST_MCP.install.fallbackInstallUrl,
  mcpPackageStatus: UPSTREAM_INQUEST_MCP.artifacts.mcp.status as McpPackageStatus,
  version: UPSTREAM_INQUEST_EXTENSION.version,
  effectiveDate: 'December 23, 2026',
  emails: {
    privacy: 'privacy@judexlabs.com',
    support: 'support@judexlabs.com',
    social: 'social@judexlabs.com',
  },
  stores: {
    chrome: {
      status: chromeStore.status as StoreStatus,
      url: chromeStore.url,
      liveVersion: chromeStore.liveVersion,
    } as StoreLinkConfig,
  },
} as const;
