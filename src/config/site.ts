export type StoreStatus = 'review-pending' | 'live';

export interface StoreLinkConfig {
  readonly status: StoreStatus;
  readonly url: string | null;
  readonly version: string;
}

export type McpPackageStatus = 'unpublished' | 'published';

const MCP_REPO_URL = 'https://github.com/judexlabs/browser-extension-mcp';
const MCP_INSTALL_URL = `${MCP_REPO_URL}/blob/main/INSTALL.md`;

export const SITE_CONFIG = {
  siteUrl: 'https://judexlabs.com',
  docsUrl: 'https://docs.judexlabs.com',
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
    edge: { status: 'review-pending', url: null, version: '0.1.0' } as StoreLinkConfig,
    firefox: { status: 'review-pending', url: null, version: '0.1.0' } as StoreLinkConfig,
  },
} as const;
