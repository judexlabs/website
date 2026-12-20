export type StoreStatus = 'review-pending' | 'live';

export interface StoreLinkConfig {
  readonly status: StoreStatus;
  readonly url: string | null;
  readonly version: string;
}

export type McpPackageStatus = 'unpublished' | 'published';

const DOCS_URL = 'https://docs.judexlabs.com';
const DOCS_RULES_URL = `${DOCS_URL}/browser-extension/rules`;
const MCP_REPO_URL = 'https://github.com/judexlabs/browser-extension-mcp';
const MCP_INSTALL_URL = `${MCP_REPO_URL}/blob/release/INSTALL.md`;

export const SITE_CONFIG = {
  siteUrl: 'https://judexlabs.com',
  docsUrl: DOCS_URL,
  docsRulesUrl: DOCS_RULES_URL,
  docsRuleGroupUrls: {
    'hard-defects': `${DOCS_RULES_URL}/hard-defects`,
    'visual-order': `${DOCS_RULES_URL}/visual-order`,
    'interaction-craft': `${DOCS_RULES_URL}/interaction-craft`,
  },
  docsIsFallback: false,
  githubOrgUrl: 'https://github.com/judexlabs',
  mcpRepoUrl: MCP_REPO_URL,
  mcpInstallUrl: MCP_INSTALL_URL,
  mcpInstallFallbackUrl: `${MCP_INSTALL_URL}#4-pre-release--local-checkout-fallback-contributors`,
  mcpPackageStatus: 'unpublished' as McpPackageStatus,
  version: '0.1.0',
  effectiveDate: 'December 20, 2026',
  emails: {
    privacy: 'privacy@judexlabs.com',
    support: 'support@judexlabs.com',
    social: 'social@judexlabs.com',
  },
  stores: {
    chrome: { status: 'review-pending', url: null, version: '0.1.0' } as StoreLinkConfig,
  },
} as const;
