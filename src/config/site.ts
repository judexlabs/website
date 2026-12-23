export type StoreStatus = 'review-pending' | 'live';

export interface StoreLinkConfig {
  readonly status: StoreStatus;
  readonly url: string | null;
  readonly version: string;
}

export type McpPackageStatus = 'unpublished' | 'published';

const DOCS_URL = 'https://docs.judexlabs.com';
const DOCS_RULES_URL = `${DOCS_URL}/inquest/rules`;
const MCP_REPO_URL = 'https://github.com/judexlabs/inquest-mcp';
const MCP_INSTALL_URL = `${MCP_REPO_URL}/blob/release/INSTALL.md`;
const REMAND_REPO_URL = 'https://github.com/judexlabs/remand';
const REMAND_DOCS_URL = `${DOCS_URL}/remand`;

const CHROME_STORE_URL =
  'https://chromewebstore.google.com/detail/inquest/copoohfadmcdadhdghbckfnhaocpniid';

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
  remandInstallScriptUrl: `${REMAND_REPO_URL}/releases/latest/download/install.sh`,
  remandVersion: '0.1.0',
  inquestUrl: 'https://judexlabs.com/inquest',
  inquestDocsUrl: `${DOCS_URL}/inquest`,
  docsUrl: DOCS_URL,
  docsLlmsUrl: `${DOCS_URL}/llms.txt`,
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
  mcpPackageStatus: 'published' as McpPackageStatus,
  version: '0.1.0',
  effectiveDate: 'December 23, 2026',
  emails: {
    privacy: 'privacy@judexlabs.com',
    support: 'support@judexlabs.com',
    social: 'social@judexlabs.com',
  },
  stores: {
    chrome: { status: 'live', url: CHROME_STORE_URL, version: '0.1.0' } as StoreLinkConfig,
  },
} as const;
