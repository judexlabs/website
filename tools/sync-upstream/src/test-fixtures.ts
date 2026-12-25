export function makeMcpManifest(version = '0.3.0', protocolVersion = version) {
  return {
    schemaVersion: 1,
    sourceId: 'inquest-mcp',
    productId: 'inquest',
    repo: ['judexlabs', 'inquest-mcp'].join('/'),
    tag: `@judexlabs/inquest-mcp@${version}`,
    releaseUrl: `https://github.com/judexlabs/inquest-mcp/releases/tag/@judexlabs/inquest-mcp@${version}`,
    changelogUrl: 'https://github.com/judexlabs/inquest-mcp/blob/release/packages/mcp/CHANGELOG.md',
    artifacts: {
      mcp: {
        name: '@judexlabs/inquest-mcp',
        registry: 'npm',
        status: 'published',
        version,
      },
      protocol: {
        name: '@judexlabs/inquest-protocol',
        registry: 'npm',
        version: protocolVersion,
      },
    },
    install: {
      pluginPath: 'plugins/inquest',
      universalInstallUrl:
        'https://raw.githubusercontent.com/judexlabs/inquest-mcp/release/INSTALL.md',
      fallbackInstallUrl:
        'https://github.com/judexlabs/inquest-mcp/blob/release/INSTALL.md#4-pre-release--local-checkout-fallback-contributors',
    },
    mcpTools: [
      {
        name: 'inquest_preview_theme',
        description: 'Preview a presetId or partial WCAG-guarded theme patch on a tab.',
        inputKeys: ['presetId', 'tabId'],
      },
    ],
    ruleGroups: ['hard-defects'],
    rules: [
      {
        id: 'layout/horizontal-overflow',
        category: 'layout',
        defaultSeverity: 'veto',
        group: 'hard-defects',
        scope: 'inquest-and-probe',
        standards: [
          {
            source: 'W3C',
            code: 'CSS Overflow 3',
            title: 'CSS Overflow Module Level 3',
            url: 'https://www.w3.org/TR/css-overflow-3/',
          },
        ],
      },
    ],
    seoGeoChecks: [
      {
        id: 'meta/title',
        dimension: 'metadata',
        requiresNetwork: false,
        targets: ['seo', 'geo'],
        standards: [
          {
            source: 'MDN',
            title: 'title element',
            url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title',
          },
        ],
      },
    ],
    protocol: {
      bridgeProtocolVersion: 2,
      defaultBridgePort: 17395,
      capabilities: ['design-spec', 'review-notes'],
      errorCodes: ['EXTENSION_NOT_CONNECTED', 'TIMEOUT'],
      runtimeExports: ['RULE_CATALOG'],
      typeExports: ['Verdict'],
      wsCloseCodes: {
        authFailed: 4001,
        pairingLocked: 4002,
      },
    },
  };
}

export function makeExtensionManifest(
  overrides: Partial<{
    version: string;
    status: 'live' | 'review-pending' | 'unlisted';
    url: string | null;
    liveVersion: string | null;
    repo?: string;
  }> = {},
) {
  const base: Record<string, unknown> = {
    schemaVersion: 1,
    sourceId: 'inquest-extension',
    productId: 'inquest',
    version: overrides.version ?? '0.3.0',
    releasedAt: '2026-12-23',
    stores: {
      chrome: {
        extensionId: 'copoohfadmcdadhdghbckfnhaocpniid',
        status: overrides.status ?? 'live',
        url:
          overrides.url !== undefined
            ? overrides.url
            : 'https://chromewebstore.google.com/detail/inquest/copoohfadmcdadhdghbckfnhaocpniid',
        liveVersion: overrides.liveVersion !== undefined ? overrides.liveVersion : '0.1.0',
      },
    },
    themePresets: ['deep-obsidian'],
    dataDisclosures: [
      {
        featureMode: 'Core Audit',
        dataProcessed: 'DOM layout',
        transmittedOffDevice: 'No',
        destination: 'None',
      },
    ],
    permissions: [
      {
        permission: 'sidePanel',
        type: 'permissions',
        justification: 'Hosts the side panel.',
      },
    ],
    chromeDataUseCertifications: ['Data is NOT sold to third parties'],
  };

  if (overrides.repo !== undefined) {
    base.repo = overrides.repo;
  }

  return base;
}

export function makeRemandManifest(version = '0.1.0') {
  return {
    schemaVersion: 1,
    sourceId: 'remand',
    productId: 'remand',
    repo: ['judexlabs', 'remand'].join('/'),
    tag: `remand@${version}`,
    releaseUrl: `https://github.com/judexlabs/remand/releases/tag/remand@${version}`,
    changelogUrl: 'https://github.com/judexlabs/remand/blob/release/CHANGELOG.md',
    artifacts: {
      cli: {
        binary: 'remand',
        installScriptUrl: 'https://github.com/judexlabs/remand/releases/latest/download/install.sh',
        name: 'remand-cli',
        registry: 'crates.io',
        version,
      },
      lint: {
        name: '@judexlabs/remand-lint',
        registry: 'npm',
        version,
      },
    },
    cliSubcommands: ['check'],
    mcpTools: [{ name: 'remand_check', description: 'Run read-only gate.' }],
    rules: [
      {
        id: 'RMD-CFG-001',
        domain: 'integrity',
        engine: 'remand-core',
        defaultAction: 'escalate_to_human',
        languages: ['*'],
        lintRule: null,
        summary: 'Locked configuration file modified in agent mode',
        waivable: false,
      },
    ],
    supportedStacks: ['ts-js'],
  };
}
