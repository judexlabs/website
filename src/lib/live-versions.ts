export interface LiveVersions {
  readonly remand: {
    readonly cli: string;
    readonly lint: string;
  };
  readonly inquest: {
    readonly mcp: string;
  };
}

export interface LiveVersionsResponse {
  readonly source: 'live' | 'partial' | 'fallback';
  readonly versions: LiveVersions;
}

const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const MAX_SEMVER_LENGTH = 64;

export const STATIC_LIVE_VERSIONS: LiveVersions = {
  remand: {
    cli: '0.3.0',
    lint: '0.1.2',
  },
  inquest: {
    mcp: '0.3.0',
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

  if (!isValidSemver(remandCli) || !isValidSemver(remandLint) || !isValidSemver(inquestMcp)) {
    return null;
  }

  return {
    remand: {
      cli: remandCli,
      lint: remandLint,
    },
    inquest: {
      mcp: inquestMcp,
    },
  };
}
