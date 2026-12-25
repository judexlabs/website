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

export interface InquestMcpManifest {
  readonly schemaVersion: 1;
  readonly sourceId: 'inquest-mcp';
  readonly productId: 'inquest';
  readonly repo: 'judexlabs/inquest-mcp';
  readonly tag: string;
  readonly releaseUrl: string;
  readonly changelogUrl: string;
  readonly artifacts: {
    readonly mcp: {
      readonly name: string;
      readonly registry: 'npm';
      readonly status: 'published' | 'unpublished';
      readonly version: string;
    };
    readonly protocol: {
      readonly name: string;
      readonly registry: 'npm';
      readonly version: string;
    };
  };
  readonly install: {
    readonly pluginPath: string;
    readonly universalInstallUrl: string;
    readonly fallbackInstallUrl: string;
  };
  readonly mcpTools: readonly McpToolEntry[];
  readonly protocol: {
    readonly bridgeProtocolVersion: number;
    readonly defaultBridgePort: number;
    readonly capabilities: readonly string[];
    readonly errorCodes: readonly string[];
    readonly runtimeExports: readonly string[];
    readonly typeExports: readonly string[];
    readonly wsCloseCodes: {
      readonly authFailed: number;
      readonly pairingLocked: number;
    };
  };
  readonly ruleGroups: readonly string[];
  readonly rules: readonly {
    readonly id: string;
    readonly category: string;
    readonly defaultSeverity: 'veto' | 'warn';
    readonly group: string;
    readonly scope: 'inquest-and-probe' | 'inquest-only' | 'probe-only';
    readonly standards: readonly RuleStandardRef[];
  }[];
  readonly seoGeoChecks: readonly {
    readonly id: string;
    readonly dimension: string;
    readonly requiresNetwork: boolean;
    readonly targets: readonly string[];
    readonly standards: readonly RuleStandardRef[];
  }[];
}

export interface InquestExtensionManifest {
  readonly schemaVersion: 1;
  readonly sourceId: 'inquest-extension';
  readonly productId: 'inquest';
  readonly version: string;
  readonly releasedAt: string;
  readonly stores: {
    readonly chrome: {
      readonly extensionId: string;
      readonly status: 'live' | 'review-pending' | 'unlisted';
      readonly url: string | null;
      readonly liveVersion: string | null;
    };
  };
  readonly themePresets: readonly string[];
  readonly dataDisclosures: readonly {
    readonly featureMode: string;
    readonly dataProcessed: string;
    readonly transmittedOffDevice: string;
    readonly destination: string;
  }[];
  readonly permissions: readonly {
    readonly permission: string;
    readonly type: 'permissions' | 'host_permissions';
    readonly justification: string;
  }[];
  readonly chromeDataUseCertifications: readonly string[];
}

export interface RemandManifest {
  readonly schemaVersion: 1;
  readonly sourceId: 'remand';
  readonly productId: 'remand';
  readonly repo: 'judexlabs/remand';
  readonly tag: string;
  readonly releaseUrl: string;
  readonly changelogUrl: string;
  readonly artifacts: {
    readonly cli: {
      readonly binary: string;
      readonly installScriptUrl: string;
      readonly name: string;
      readonly registry: 'crates.io';
      readonly version: string;
    };
    readonly lint: {
      readonly name: string;
      readonly registry: 'npm';
      readonly version: string;
    };
  };
  readonly cliSubcommands: readonly string[];
  readonly mcpTools: readonly McpToolEntry[];
  readonly rules: readonly {
    readonly id: string;
    readonly domain: string;
    readonly engine: string;
    readonly defaultAction: string;
    readonly languages: readonly string[];
    readonly lintRule: string | null;
    readonly summary: string;
    readonly waivable: boolean;
  }[];
  readonly supportedStacks: readonly string[];
}

export type UpstreamManifest = InquestMcpManifest | InquestExtensionManifest | RemandManifest;

export interface SyncState {
  readonly schemaVersion: 1;
  readonly sources: {
    readonly [K in SourceId]: {
      readonly syncedMajorMinor: string;
      readonly lastReviewedVersion: string;
      readonly lastReviewedAt: string;
    };
  };
}
