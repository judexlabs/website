export type SourceId = 'inquest-mcp' | 'inquest-extension' | 'remand';

interface RuleStandardRef {
  readonly source: string;
  readonly code?: string;
  readonly title: string;
  readonly url: string;
}

interface McpToolEntry {
  readonly name: string;
  readonly description: string;
  readonly inputKeys?: readonly string[];
}

export interface UpstreamManifestMap {
  readonly 'inquest-mcp': {
    readonly schemaVersion: 1;
    readonly sourceId: 'inquest-mcp';
    readonly productId: 'inquest';
    readonly repo: 'judexlabs/inquest-mcp';
    readonly tag: string;
    readonly releaseUrl: string;
    readonly changelogUrl: string;
    readonly artifacts: {
      readonly mcp: {
        name: string;
        registry: 'npm';
        status: 'published' | 'unpublished';
        version: string;
      };
      readonly protocol: { name: string; registry: 'npm'; version: string };
    };
    readonly install: {
      pluginPath: string;
      universalInstallUrl: string;
      fallbackInstallUrl: string;
    };
    readonly mcpTools: readonly McpToolEntry[];
    readonly ruleGroups: readonly string[];
    readonly rules: readonly {
      id: string;
      category: string;
      defaultSeverity: 'veto' | 'warn';
      group: string;
      scope: 'inquest-and-probe' | 'inquest-only' | 'probe-only';
      standards: readonly RuleStandardRef[];
    }[];
    readonly seoGeoChecks: readonly {
      id: string;
      dimension: string;
      requiresNetwork: boolean;
      targets: readonly string[];
      standards: readonly RuleStandardRef[];
    }[];
    readonly protocol: Record<string, unknown>;
  };
  readonly 'inquest-extension': {
    readonly schemaVersion: 1;
    readonly sourceId: 'inquest-extension';
    readonly productId: 'inquest';
    readonly version: string;
    readonly releasedAt: string;
    readonly stores: {
      readonly chrome: {
        extensionId: string;
        status: 'live' | 'review-pending';
        url: string | null;
        liveVersion: string | null;
      };
    };
    readonly themePresets: readonly string[];
    readonly dataDisclosures: readonly {
      featureMode: string;
      dataProcessed: string;
      transmittedOffDevice: string;
      destination: string;
    }[];
    readonly permissions: readonly {
      permission: string;
      type: 'permissions' | 'host_permissions';
      justification: string;
    }[];
    readonly chromeDataUseCertifications: readonly string[];
  };
  readonly remand: {
    readonly schemaVersion: 1;
    readonly sourceId: 'remand';
    readonly productId: 'remand';
    readonly repo: 'judexlabs/remand';
    readonly tag: string;
    readonly releaseUrl: string;
    readonly changelogUrl: string;
    readonly artifacts: {
      readonly cli: {
        binary: string;
        installScriptUrl: string;
        name: string;
        registry: 'crates.io';
        version: string;
      };
      readonly lint: { name: string; registry: 'npm'; version: string };
    };
    readonly cliSubcommands: readonly string[];
    readonly mcpTools: readonly McpToolEntry[];
    readonly rules: readonly {
      id: string;
      domain: string;
      engine: string;
      defaultAction: string;
      languages: readonly string[];
      lintRule: string | null;
      summary: string;
      waivable: boolean;
    }[];
    readonly supportedStacks: readonly string[];
  };
}

export interface SyncStateFile {
  readonly schemaVersion: 1;
  readonly sources: {
    readonly [K in SourceId]: {
      readonly file: `${K}.json`;
      readonly sha256: string;
      readonly syncedAt: string;
      readonly syncedMajorMinor: string;
      readonly syncedVersion: string;
      readonly secondaryVersions: Readonly<Record<string, string | null>>;
    };
  };
}
