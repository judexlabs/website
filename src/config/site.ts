import inquestLegal from '../data/inquest-legal.json' with { type: 'json' };

const SITE_URL = 'https://judexlabs.com';
const DOCS_URL = `${SITE_URL}/docs`;
const REMAND_URL = 'https://remand.judexlabs.com';
const INQUEST_URL = 'https://inquest.judexlabs.com';
const RUBRIC_URL = 'https://rubric.judexlabs.com';
const MITER_URL = 'https://miter.judexlabs.com';
const ROSTRA_URL = 'https://rostra.judexlabs.com';
const MCP_REPO_URL = 'https://github.com/judexlabs/inquest';

export const SITE_CONFIG = {
  siteUrl: SITE_URL,
  websiteRepoUrl: 'https://github.com/judexlabs/website',
  docketUrl: 'https://docket.judexlabs.com',
  docketRepoUrl: 'https://github.com/judexlabs/docket',
  remandUrl: REMAND_URL,
  remandRepoUrl: 'https://github.com/judexlabs/remand',
  remandDocsUrl: `${REMAND_URL}/docs`,
  inquestUrl: INQUEST_URL,
  inquestDocsUrl: `${INQUEST_URL}/docs`,
  rubricUrl: RUBRIC_URL,
  rubricRepoUrl: 'https://github.com/judexlabs/rubric',
  miterUrl: MITER_URL,
  miterDocsUrl: `${MITER_URL}/docs`,
  miterRepoUrl: 'https://github.com/judexlabs/miter',
  assizeRepoUrl: 'https://github.com/judexlabs/assize',
  rostraUrl: ROSTRA_URL,
  rostraDocsUrl: `${ROSTRA_URL}/docs`,
  rostraRepoUrl: 'https://github.com/judexlabs/rostra',
  docsUrl: DOCS_URL,
  docsLlmsUrl: `${SITE_URL}/llms.txt`,
  privacyUrl: `${SITE_URL}/privacy`,
  privacyExtensionUrl: `${SITE_URL}/privacy/inquest`,
  privacyDocketUrl: `${SITE_URL}/privacy/docket`,
  charterUrl: 'https://github.com/judexlabs/.github/blob/release/CHARTER.md',
  charterZhUrl: 'https://github.com/judexlabs/.github/blob/release/CHARTER.zh-CN.md',
  githubOrgUrl: 'https://github.com/judexlabs',
  mcpRepoUrl: MCP_REPO_URL,
  mcpInstallUrl: `${MCP_REPO_URL}/blob/release/INSTALL.md`,
  effectiveDate: inquestLegal.effectiveDate,
  emails: {
    privacy: 'privacy@judexlabs.com',
    support: 'support@judexlabs.com',
    social: 'social@judexlabs.com',
  },
} as const;
