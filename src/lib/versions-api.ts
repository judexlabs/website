import { isValidSemver, STATIC_LIVE_VERSIONS, type LiveVersionsResponse } from './live-versions.ts';

const VERSIONS_CACHE_KEY_URL = 'https://judexlabs.com/api/versions';
const FETCH_TIMEOUT_MS = 3000;
const MAX_JSON_BYTES = 262_144;
const CRATES_USER_AGENT = 'judexlabs-website (https://judexlabs.com)';
const LIVE_CACHE_CONTROL = 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400';
const FALLBACK_CACHE_CONTROL = 'public, max-age=60, s-maxage=120';

const NPM_ENDPOINTS = {
  inquestMcp: 'https://registry.npmjs.org/%40judexlabs%2Finquest-mcp/latest',
  inquestProtocol: 'https://registry.npmjs.org/%40judexlabs%2Finquest-protocol/latest',
  remandLint: 'https://registry.npmjs.org/%40judexlabs%2Fremand-lint/latest',
} as const;

const CRATES_REMAND_CLI_ENDPOINT = 'https://crates.io/api/v1/crates/remand-cli';

interface VersionsRequestDeps {
  readonly fetcher?: typeof fetch;
  readonly cache?: Cache | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function fetchBoundedJson(
  url: string,
  headers: Readonly<Record<string, string>>,
  fetcher: typeof fetch,
): Promise<unknown> {
  const response = await fetcher(url, {
    method: 'GET',
    headers,
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    return null;
  }

  const contentLength = response.headers.get('content-length');
  if (contentLength !== null) {
    const parsedLength = Number(contentLength);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_JSON_BYTES) {
      return null;
    }
  }

  const text = await response.text();
  if (text.length > MAX_JSON_BYTES) {
    return null;
  }

  return JSON.parse(text) as unknown;
}

async function fetchNpmLatestVersion(url: string, fetcher: typeof fetch): Promise<string | null> {
  try {
    const payload = await fetchBoundedJson(url, { accept: 'application/json' }, fetcher);
    if (!isRecord(payload)) {
      return null;
    }

    const version = payload['version'];
    return isValidSemver(version) ? version : null;
  } catch {
    return null;
  }
}

async function fetchCratesLatestVersion(fetcher: typeof fetch): Promise<string | null> {
  try {
    const payload = await fetchBoundedJson(
      CRATES_REMAND_CLI_ENDPOINT,
      {
        accept: 'application/json',
        'user-agent': CRATES_USER_AGENT,
      },
      fetcher,
    );
    if (!isRecord(payload)) {
      return null;
    }

    const crate = payload['crate'];
    if (!isRecord(crate)) {
      return null;
    }

    const maxStable = crate['max_stable_version'];
    if (isValidSemver(maxStable)) {
      return maxStable;
    }

    const newest = crate['newest_version'];
    return isValidSemver(newest) ? newest : null;
  } catch {
    return null;
  }
}

function resolveEdgeCache(deps?: VersionsRequestDeps): Cache | null {
  if (deps?.cache !== undefined) {
    return deps.cache;
  }

  if (typeof caches !== 'undefined' && 'default' in caches) {
    return caches.default as Cache;
  }

  return null;
}

function toHeadResponse(response: Response): Response {
  return new Response(null, {
    status: response.status,
    statusText: response.statusText,
    headers: new Headers(response.headers),
  });
}

export async function fetchLiveVersions(
  fetcher: typeof fetch = globalThis.fetch,
): Promise<LiveVersionsResponse> {
  const [inquestMcp, inquestProtocol, remandLint, remandCli] = await Promise.all([
    fetchNpmLatestVersion(NPM_ENDPOINTS.inquestMcp, fetcher),
    fetchNpmLatestVersion(NPM_ENDPOINTS.inquestProtocol, fetcher),
    fetchNpmLatestVersion(NPM_ENDPOINTS.remandLint, fetcher),
    fetchCratesLatestVersion(fetcher),
  ]);

  const fetchedCount = [inquestMcp, inquestProtocol, remandLint, remandCli].filter(
    (entry) => entry !== null,
  ).length;

  let source: LiveVersionsResponse['source'];
  if (fetchedCount === 4) {
    source = 'live';
  } else if (fetchedCount > 0) {
    source = 'partial';
  } else {
    source = 'fallback';
  }

  return {
    source,
    versions: {
      remand: {
        cli: remandCli ?? STATIC_LIVE_VERSIONS.remand.cli,
        lint: remandLint ?? STATIC_LIVE_VERSIONS.remand.lint,
      },
      inquest: {
        mcp: inquestMcp ?? STATIC_LIVE_VERSIONS.inquest.mcp,
        protocol: inquestProtocol ?? STATIC_LIVE_VERSIONS.inquest.protocol,
        extension: STATIC_LIVE_VERSIONS.inquest.extension,
        liveChrome: STATIC_LIVE_VERSIONS.inquest.liveChrome,
      },
    },
  };
}

export async function handleVersionsRequest(
  request: Request,
  ctx?: Pick<ExecutionContext, 'waitUntil'>,
  deps?: VersionsRequestDeps,
): Promise<Response> {
  const method = request.method.toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
      status: 405,
      headers: {
        allow: 'GET, HEAD',
        'cache-control': 'no-store',
        'content-type': 'application/json; charset=utf-8',
      },
    });
  }

  const cache = resolveEdgeCache(deps);
  const cacheKey = new Request(VERSIONS_CACHE_KEY_URL, { method: 'GET' });

  if (cache !== null) {
    const cached = await cache.match(cacheKey);
    if (cached !== undefined) {
      return method === 'HEAD' ? toHeadResponse(cached) : cached;
    }
  }

  const payload = await fetchLiveVersions(deps?.fetcher);
  const cacheControl = payload.source === 'live' ? LIVE_CACHE_CONTROL : FALLBACK_CACHE_CONTROL;

  const response = new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'cache-control': cacheControl,
      'content-type': 'application/json; charset=utf-8',
    },
  });

  if (cache !== null) {
    const putPromise = cache.put(cacheKey, response.clone());
    if (ctx !== undefined) {
      ctx.waitUntil(putPromise);
    } else {
      await putPromise;
    }
  }

  return method === 'HEAD' ? toHeadResponse(response) : response;
}
