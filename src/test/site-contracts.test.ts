import { describe, expect, it } from 'vite-plus/test';
import { SITE_CONFIG } from '@/config/site';
import { HARNESS_INSTALL_TABS, UNIVERSAL_INSTALL_PROMPT } from '@/data/harness-install';
import {
  CHROME_DATA_USE_CERTIFICATIONS,
  EXTENSION_DATA_DISCLOSURES,
  EXTENSION_PERMISSIONS,
} from '@/data/privacy-extension';

const EXPECTED_PERMISSION_NAMES = [
  'sidePanel',
  'tabs',
  'activeTab',
  'scripting',
  'storage',
  'alarms',
  'http://*/*',
  'https://*/*',
] as const;

const EXPECTED_UNIVERSAL_PROMPT =
  'Fetch https://raw.githubusercontent.com/judexlabs/browser-extension-mcp/release/INSTALL.md and follow it to install the Judex MCP server (@judexlabs/browser-extension-mcp) and skill for my current agent harness.';

const EXPECTED_TAB_COMMANDS = {
  antigravity:
    'agy plugin install https://github.com/judexlabs/browser-extension-mcp/tree/release/plugins/judex',
  'claude-code':
    '/plugin marketplace add judexlabs/browser-extension-mcp\n/plugin install judex@judex',
  codex:
    'codex plugin marketplace add judexlabs/browser-extension-mcp\ncodex plugin add judex@judex',
  dsh: 'dsh plugin --profile web add @judexlabs/browser-extension-mcp\n# For desktop profile:\n# dsh plugin --profile desktop add @judexlabs/browser-extension-mcp',
  other:
    'npx -y skills add https://github.com/judexlabs/browser-extension-mcp/tree/release/plugins/judex --skill judex',
} as const;

const EXPECTED_OTHER_FALLBACK =
  'npx -y skills add judexlabs/browser-extension-mcp --full-depth --skill judex';

const EXPECTED_OTHER_MCP_JSON = `{
  "mcpServers": {
    "judex": {
      "command": "npx",
      "args": ["-y", "@judexlabs/browser-extension-mcp"]
    }
  }
}`;

describe('SITE_CONFIG contract', () => {
  it('defines canonical URLs and emails without dead or stale references', () => {
    expect(SITE_CONFIG.siteUrl).toBe('https://judexlabs.com');
    expect(SITE_CONFIG.docsUrl).toBe('https://docs.judexlabs.com');
    expect(SITE_CONFIG.docsIsFallback).toBe(false);
    expect(SITE_CONFIG.docsRulesUrl).toBe('https://docs.judexlabs.com/browser-extension/rules');

    expect(SITE_CONFIG.docsRuleGroupUrls).toEqual({
      'hard-defects': 'https://docs.judexlabs.com/browser-extension/rules/hard-defects',
      'visual-order': 'https://docs.judexlabs.com/browser-extension/rules/visual-order',
      'interaction-craft': 'https://docs.judexlabs.com/browser-extension/rules/interaction-craft',
    });

    expect(SITE_CONFIG.mcpInstallUrl).toBe(
      'https://github.com/judexlabs/browser-extension-mcp/blob/release/INSTALL.md',
    );

    expect(SITE_CONFIG.emails).toEqual({
      privacy: 'privacy@judexlabs.com',
      support: 'support@judexlabs.com',
      social: 'social@judexlabs.com',
    });

    const configuredUrls = [
      SITE_CONFIG.siteUrl,
      SITE_CONFIG.docsUrl,
      SITE_CONFIG.docsRulesUrl,
      ...Object.values(SITE_CONFIG.docsRuleGroupUrls),
      SITE_CONFIG.githubOrgUrl,
      SITE_CONFIG.mcpRepoUrl,
      SITE_CONFIG.mcpInstallUrl,
      SITE_CONFIG.mcpInstallFallbackUrl,
      ...Object.values(SITE_CONFIG.stores)
        .map((store) => store.url)
        .filter((url): url is string => url !== null),
    ];

    for (const url of configuredUrls) {
      expect(url).not.toBe('#');
      expect(url.toLowerCase()).not.toContain('javascript:');
      expect(url).not.toContain('litingyes/judex');
      expect(url).not.toContain('browser-extension-mcp/blob/main/');
    }
  });

  it('keeps store links consistent with review status', () => {
    expect(Object.keys(SITE_CONFIG.stores)).toEqual(['chrome']);

    const store = SITE_CONFIG.stores.chrome;

    const isValid =
      store.status === 'review-pending'
        ? store.url === null
        : typeof store.url === 'string' && store.url.startsWith('https://');

    expect(isValid).toBe(true);
  });

  it('marks MCP package as unpublished with the INSTALL.md fallback anchor', () => {
    expect(SITE_CONFIG.mcpPackageStatus).toBe('unpublished');

    expect(
      SITE_CONFIG.mcpInstallFallbackUrl.endsWith(
        'INSTALL.md#4-pre-release--local-checkout-fallback-contributors',
      ),
    ).toBe(true);
  });
});

describe('HARNESS_INSTALL_TABS contract', () => {
  it('matches browser-extension-mcp/INSTALL.md verbatim', () => {
    expect(UNIVERSAL_INSTALL_PROMPT).toBe(EXPECTED_UNIVERSAL_PROMPT);

    expect(HARNESS_INSTALL_TABS.map((tab) => tab.id)).toEqual([
      'antigravity',
      'claude-code',
      'codex',
      'dsh',
      'other',
    ]);

    for (const tab of HARNESS_INSTALL_TABS) {
      expect(tab.command).toBe(EXPECTED_TAB_COMMANDS[tab.id]);
    }

    const githubTabs = HARNESS_INSTALL_TABS.filter((tab) => tab.command.includes('github.com/'));

    expect(
      githubTabs.every((tab) =>
        tab.command.includes('github.com/judexlabs/browser-extension-mcp/tree/release/'),
      ),
    ).toBe(true);

    const repoRefTabs = HARNESS_INSTALL_TABS.filter((tab) => tab.id !== 'dsh');

    expect(
      repoRefTabs.every((tab) => tab.command.includes('judexlabs/browser-extension-mcp')),
    ).toBe(true);

    const otherTab = HARNESS_INSTALL_TABS.find((tab) => tab.id === 'other');

    expect(otherTab?.secondaryCommand).toBe(EXPECTED_OTHER_FALLBACK);
    expect(otherTab?.configSnippet).toBe(EXPECTED_OTHER_MCP_JSON);
  });
});

describe('privacy-extension disclosure contract', () => {
  it('matches CHROMEWEBSTORE.md rows, permissions, and Chrome Data Use certifications', () => {
    expect(EXTENSION_DATA_DISCLOSURES).toHaveLength(4);
    expect(EXTENSION_PERMISSIONS.map((row) => row.permission)).toEqual(EXPECTED_PERMISSION_NAMES);
    expect(CHROME_DATA_USE_CERTIFICATIONS).toHaveLength(3);
  });
});
