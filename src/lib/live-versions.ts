import { SITE_CONFIG } from '../config/site.ts';
import {
  UPSTREAM_INQUEST_EXTENSION,
  UPSTREAM_INQUEST_MCP,
  UPSTREAM_REMAND,
} from '../data/upstream/index.ts';

export interface LiveVersions {
  readonly remand: {
    readonly cli: string;
    readonly lint: string;
  };
  readonly inquest: {
    readonly mcp: string;
    readonly protocol?: string;
    readonly extension: string;
    readonly liveChrome: string | null;
  };
}

export interface LiveVersionsResponse {
  readonly source: 'live' | 'partial' | 'fallback';
  readonly versions: LiveVersions;
}

const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const MAX_SEMVER_LENGTH = 64;
const TRANSITIONAL_PROTOCOL_VERSION = '0.3.0';

export const STATIC_LIVE_VERSIONS: LiveVersions = {
  remand: {
    cli: UPSTREAM_REMAND.artifacts.cli.version,
    lint: UPSTREAM_REMAND.artifacts.lint.version,
  },
  inquest: {
    mcp: UPSTREAM_INQUEST_MCP.artifacts.mcp.version,
    protocol: TRANSITIONAL_PROTOCOL_VERSION,
    extension: UPSTREAM_INQUEST_EXTENSION.version,
    liveChrome: SITE_CONFIG.stores.chrome.liveVersion,
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isValidSemver(value: unknown): value is string {
  return typeof value === 'string' && value.length <= MAX_SEMVER_LENGTH && SEMVER_RE.test(value);
}

export function parseLiveVersionsResponse(payload: unknown): LiveVersions | null {
  if (!isRecord(payload)) {
    return null;
  }

  const versions = payload['versions'];
  if (!isRecord(versions)) {
    return null;
  }

  const remand = versions['remand'];
  const inquest = versions['inquest'];
  if (!isRecord(remand) || !isRecord(inquest)) {
    return null;
  }

  const remandCli = remand['cli'];
  const remandLint = remand['lint'];
  const inquestMcp = inquest['mcp'];
  const inquestProtocol = inquest['protocol'];
  const inquestExtension = inquest['extension'];
  const inquestLiveChrome = inquest['liveChrome'];

  if (
    !isValidSemver(remandCli) ||
    !isValidSemver(remandLint) ||
    !isValidSemver(inquestMcp) ||
    !(inquestProtocol === undefined || isValidSemver(inquestProtocol)) ||
    !isValidSemver(inquestExtension) ||
    !(inquestLiveChrome === null || isValidSemver(inquestLiveChrome))
  ) {
    return null;
  }

  return {
    remand: {
      cli: remandCli,
      lint: remandLint,
    },
    inquest: {
      mcp: inquestMcp,
      ...(inquestProtocol !== undefined ? { protocol: inquestProtocol } : {}),
      extension: inquestExtension,
      liveChrome: inquestLiveChrome,
    },
  };
}
