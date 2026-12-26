import { describe, expect, it } from 'vite-plus/test';
import { SITE_CONFIG } from '@/config/site';
import { HARNESS_INSTALL_TABS, UNIVERSAL_INSTALL_PROMPT } from '@/data/harness-install';
import {
  CHROME_DATA_USE_CERTIFICATIONS,
  EXTENSION_DATA_DISCLOSURES,
  EXTENSION_PERMISSIONS,
} from '@/data/privacy-extension';
import { getProductForPath, PRODUCTS } from '@/data/products';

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
  'Fetch https://raw.githubusercontent.com/judexlabs/inquest/release/INSTALL.md and follow it to install the Inquest MCP server (@judexlabs/inquest-mcp) and skill for my current agent harness.';

const EXPECTED_TAB_COMMANDS = {
  antigravity:
    'agy plugin install https://github.com/judexlabs/inquest/tree/release/plugins/inquest',
  'claude-code': '/plugin marketplace add judexlabs/inquest\n/plugin install inquest@inquest',
  codex: 'codex plugin marketplace add judexlabs/inquest\ncodex plugin add inquest@inquest',
  dsh: 'dsh plugin --profile web add @judexlabs/inquest-mcp\n# For desktop profile:\n# dsh plugin --profile desktop add @judexlabs/inquest-mcp',
  other:
    'npx -y skills add https://github.com/judexlabs/inquest/tree/release/plugins/inquest --skill inquest',
} as const;

const EXPECTED_OTHER_FALLBACK = 'npx -y skills add judexlabs/inquest --full-depth --skill inquest';

const EXPECTED_OTHER_MCP_JSON = `{
  "mcpServers": {
    "inquest": {
      "command": "npx",
      "args": ["-y", "@judexlabs/inquest-mcp"]
    }
  }
}`;

describe('SITE_CONFIG contract', () => {
  it('defines canonical URLs and emails without dead or stale references', () => {
    expect(SITE_CONFIG.siteUrl).toBe('https://judexlabs.com');
    expect(SITE_CONFIG.docketUrl).toBe('https://docket.judexlabs.com');
    expect(SITE_CONFIG.docketRepoUrl).toBe('https://github.com/judexlabs/docket');
    expect(SITE_CONFIG.assizeUrl).toBe('https://assize.judexlabs.com');
    expect(SITE_CONFIG.assizeRepoUrl).toBe('https://github.com/judexlabs/assize');
    expect(SITE_CONFIG.remandUrl).toBe('https://judexlabs.com/remand');
    expect(SITE_CONFIG.remandRepoUrl).toBe('https://github.com/judexlabs/remand');
    expect(SITE_CONFIG.remandDocsUrl).toBe('https://judexlabs.com/docs/remand');
    expect(SITE_CONFIG.inquestUrl).toBe('https://judexlabs.com/inquest');
    expect(SITE_CONFIG.inquestDocsUrl).toBe('https://judexlabs.com/docs/inquest');
    expect(SITE_CONFIG.docsUrl).toBe('https://judexlabs.com/docs');
    expect(SITE_CONFIG.docsIsFallback).toBe(false);
    expect(SITE_CONFIG.docsRulesUrl).toBe('https://judexlabs.com/docs/inquest/rules');

    expect(SITE_CONFIG.docsRuleGroupUrls).toEqual({
      'hard-defects': 'https://judexlabs.com/docs/inquest/rules/hard-defects',
      'visual-order': 'https://judexlabs.com/docs/inquest/rules/visual-order',
      'interaction-craft': 'https://judexlabs.com/docs/inquest/rules/interaction-craft',
      'design-drift': 'https://judexlabs.com/docs/inquest/rules/design-drift',
      slop: 'https://judexlabs.com/docs/inquest/rules/slop',
    });

    expect(SITE_CONFIG.mcpInstallUrl).toBe(
      'https://github.com/judexlabs/inquest/blob/release/INSTALL.md',
    );

    expect(SITE_CONFIG.emails).toEqual({
      privacy: 'privacy@judexlabs.com',
      support: 'support@judexlabs.com',
      social: 'social@judexlabs.com',
    });

    const configuredUrls = [
      SITE_CONFIG.siteUrl,
      SITE_CONFIG.docketUrl,
      SITE_CONFIG.docketRepoUrl,
      SITE_CONFIG.assizeUrl,
      SITE_CONFIG.assizeRepoUrl,
      SITE_CONFIG.remandUrl,
      SITE_CONFIG.remandRepoUrl,
      SITE_CONFIG.remandDocsUrl,
      SITE_CONFIG.remandDocsRuleUrl,
      SITE_CONFIG.remandDocsConfigUrl,
      SITE_CONFIG.remandDocsMcpUrl,
      SITE_CONFIG.remandInstallScriptUrl,
      SITE_CONFIG.inquestUrl,
      SITE_CONFIG.inquestDocsUrl,
      SITE_CONFIG.docsUrl,
      SITE_CONFIG.docsLlmsUrl,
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
      expect(url).not.toContain('inquest-mcp/blob/main/');
      expect(url).not.toContain('inquest/blob/main/');
    }
  });

  it('keeps store links consistent with live Chrome Web Store release status', () => {
    expect(Object.keys(SITE_CONFIG.stores)).toEqual(['chrome']);

    const store = SITE_CONFIG.stores.chrome;

    expect(SITE_CONFIG.version).toBe('0.4.0');
    expect(store.status).toBe('live');
    expect(store.liveVersion).toBe('0.4.0');

    expect(store.url).toBe(
      'https://chromewebstore.google.com/detail/inquest/copoohfadmcdadhdghbckfnhaocpniid',
    );
  });

  it('registers Docket, Remand, Inquest, and Assize in pipeline order', () => {
    expect(PRODUCTS.map((product) => product.id)).toEqual([
      'docket',
      'remand',
      'inquest',
      'assize',
    ]);
    expect(getProductForPath('/remand')?.id).toBe('remand');
    expect(getProductForPath('/inquest')?.id).toBe('inquest');
    expect(getProductForPath('/')).toBeNull();
    expect(getProductForPath('/privacy')).toBeNull();
  });

  it('marks MCP package as published while retaining the INSTALL.md fallback anchor', () => {
    expect(SITE_CONFIG.mcpPackageStatus).toBe('published');

    expect(
      SITE_CONFIG.mcpInstallFallbackUrl.endsWith(
        'INSTALL.md#4-pre-release--local-checkout-fallback-contributors',
      ),
    ).toBe(true);
  });
});

describe('HARNESS_INSTALL_TABS contract', () => {
  it('matches inquest/INSTALL.md verbatim', () => {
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
      githubTabs.every((tab) => tab.command.includes('github.com/judexlabs/inquest/tree/release/')),
    ).toBe(true);

    const repoRefTabs = HARNESS_INSTALL_TABS.filter((tab) => tab.id !== 'dsh');

    expect(repoRefTabs.every((tab) => tab.command.includes('judexlabs/inquest'))).toBe(true);

    const otherTab = HARNESS_INSTALL_TABS.find((tab) => tab.id === 'other');

    expect(otherTab?.secondaryCommand).toBe(EXPECTED_OTHER_FALLBACK);
    expect(otherTab?.configSnippet).toBe(EXPECTED_OTHER_MCP_JSON);
  });
});

describe('privacy-extension disclosure contract', () => {
  it('matches CHROMEWEBSTORE.md rows, permissions, and Chrome Data Use certifications', () => {
    expect(EXTENSION_DATA_DISCLOSURES).toHaveLength(7);

    expect(EXTENSION_DATA_DISCLOSURES).toContainEqual({
      featureMode: 'Optional Judex Labs Account & Pro License',
      dataProcessed:
        'OAuth account identifier, email, subscription/license/trial status, and signed entitlement ticket (zero webpage DOM, screenshots, SEO probes, or BYOK keys)',
      transmittedOffDevice: 'Yes — only when user signs in to start a trial or activate Pro',
      destination: 'https://id.judexlabs.com (Judex Labs)',
    });

    expect(EXTENSION_PERMISSIONS.map((row) => row.permission)).toEqual(EXPECTED_PERMISSION_NAMES);
    expect(CHROME_DATA_USE_CERTIFICATIONS).toHaveLength(3);
  });
});
