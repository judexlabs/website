import { describe, expect, it } from 'vite-plus/test';
import { STATIC_LIVE_VERSIONS, type LiveVersionsResponse } from './live-versions';
import { fetchLiveVersions, handleVersionsRequest } from './versions-api';

function createFakeCache() {
  const store = new Map<string, Response>();

  const cache: Cache = {
    async match(request: RequestInfo | URL) {
      const key =
        typeof request === 'string' ? request : request instanceof URL ? request.href : request.url;
      const hit = store.get(key);
      return hit === undefined ? undefined : hit.clone();
    },
    async matchAll() {
      return [...store.values()].map((res) => res.clone());
    },
    async add() {
      throw new Error('not implemented');
    },
    async addAll() {
      throw new Error('not implemented');
    },
    async put(request: RequestInfo | URL, response: Response) {
      const key =
        typeof request === 'string' ? request : request instanceof URL ? request.href : request.url;
      store.set(key, response.clone());
    },
    async delete(request: RequestInfo | URL) {
      const key =
        typeof request === 'string' ? request : request instanceof URL ? request.href : request.url;
      return store.delete(key);
    },
    async keys() {
      return [...store.keys()].map((key) => new Request(key));
    },
  };

  return { cache, store };
}

function createFakeFetcher(
  handler: (url: string, init?: RequestInit) => Response | Promise<Response>,
) {
  const calls: Array<{ url: string; headers: Headers }> = [];

  const fetcher: typeof fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const headers = new Headers(init?.headers);
    calls.push({ url, headers });
    return handler(url, init);
  };

  return { fetcher, calls };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

describe('fetchLiveVersions', () => {
  it('fetches npm and crates.io versions in parallel while keeping extension fallbacks', async () => {
    const { fetcher, calls } = createFakeFetcher((url) => {
      if (url.includes('inquest-mcp')) {
        return jsonResponse({ version: '1.2.3' });
      }
      if (url.includes('inquest-protocol')) {
        return jsonResponse({ version: '1.2.0' });
      }
      if (url.includes('remand-lint')) {
        return jsonResponse({ version: '0.4.1' });
      }
      if (url.includes('crates.io/api/v1/crates/remand-cli')) {
        return jsonResponse({
          crate: { max_stable_version: '0.5.0', newest_version: '0.6.0-rc.1' },
        });
      }
      return jsonResponse({}, 404);
    });

    const result = await fetchLiveVersions(fetcher);

    expect(calls).toHaveLength(4);
    const cratesCall = calls.find((call) => call.url.includes('crates.io'));
    expect(cratesCall?.headers.get('user-agent')).toBe('judexlabs-website (https://judexlabs.com)');

    expect(result).toEqual({
      source: 'live',
      versions: {
        remand: { cli: '0.5.0', lint: '0.4.1' },
        inquest: {
          mcp: '1.2.3',
          protocol: '1.2.0',
          extension: STATIC_LIVE_VERSIONS.inquest.extension,
          liveChrome: STATIC_LIVE_VERSIONS.inquest.liveChrome,
        },
      },
    } satisfies LiveVersionsResponse);
  });

  it('falls back per artifact on non-200, thrown errors, and invalid SemVer', async () => {
    const { fetcher } = createFakeFetcher((url) => {
      if (url.includes('inquest-mcp')) {
        return jsonResponse({ version: '2.0.0' });
      }
      if (url.includes('inquest-protocol')) {
        return jsonResponse({ version: 'not-a-semver' });
      }
      if (url.includes('remand-lint')) {
        return jsonResponse({ error: 'down' }, 503);
      }
      throw new Error('network error');
    });

    const result = await fetchLiveVersions(fetcher);

    expect(result.source).toBe('partial');
    expect(result.versions.inquest.mcp).toBe('2.0.0');
    expect(result.versions.inquest.protocol).toBe(STATIC_LIVE_VERSIONS.inquest.protocol);
    expect(result.versions.remand.lint).toBe(STATIC_LIVE_VERSIONS.remand.lint);
    expect(result.versions.remand.cli).toBe(STATIC_LIVE_VERSIONS.remand.cli);
  });

  it('reports fallback source when all upstream calls fail', async () => {
    const { fetcher } = createFakeFetcher(() => jsonResponse({}, 500));

    const result = await fetchLiveVersions(fetcher);

    expect(result).toEqual({
      source: 'fallback',
      versions: STATIC_LIVE_VERSIONS,
    });
  });

  it('falls back to crates newest_version only when max_stable_version is missing or invalid', async () => {
    const { fetcher } = createFakeFetcher((url) => {
      if (url.includes('crates.io')) {
        return jsonResponse({ crate: { max_stable_version: '', newest_version: '0.2.0-beta.1' } });
      }
      return jsonResponse({ version: '0.9.9' });
    });

    const result = await fetchLiveVersions(fetcher);

    expect(result.source).toBe('live');
    expect(result.versions.remand.cli).toBe('0.2.0-beta.1');
  });
});

describe('handleVersionsRequest', () => {
  it('caches live responses via ctx.waitUntil and reuses canonical cache key', async () => {
    const { cache, store } = createFakeCache();
    const { fetcher, calls } = createFakeFetcher((url) => {
      if (url.includes('crates.io')) {
        return jsonResponse({ crate: { max_stable_version: '0.8.0' } });
      }
      return jsonResponse({ version: '0.9.0' });
    });

    const pending: Array<Promise<unknown>> = [];
    const ctx = {
      waitUntil(promise: Promise<unknown>) {
        pending.push(promise);
      },
    };

    const first = await handleVersionsRequest(
      new Request('https://judexlabs.com/api/versions?bust=1'),
      ctx,
      { fetcher, cache },
    );

    expect(first.status).toBe(200);
    expect(first.headers.get('cache-control')).toBe(
      'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
    );
    expect(pending).toHaveLength(1);
    await Promise.all(pending);
    expect(store.has('https://judexlabs.com/api/versions')).toBe(true);
    expect(calls).toHaveLength(4);

    const second = await handleVersionsRequest(
      new Request('https://judexlabs.com/api/versions?other=2'),
      ctx,
      { fetcher, cache },
    );

    expect(second.status).toBe(200);
    expect(calls).toHaveLength(4);
    const body = (await second.json()) as LiveVersionsResponse;
    expect(body.versions.remand.cli).toBe('0.8.0');
  });

  it('uses shorter cache TTL for fallback and partial responses', async () => {
    const { cache } = createFakeCache();
    const { fetcher } = createFakeFetcher(() => jsonResponse({}, 502));

    const response = await handleVersionsRequest(
      new Request('https://judexlabs.com/api/versions'),
      undefined,
      { fetcher, cache },
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('public, max-age=60, s-maxage=120');
    const body = (await response.json()) as LiveVersionsResponse;
    expect(body.source).toBe('fallback');
  });

  it('supports HEAD with empty body and rejects POST with 405', async () => {
    const { cache } = createFakeCache();
    const { fetcher } = createFakeFetcher((url) =>
      url.includes('crates.io')
        ? jsonResponse({ crate: { max_stable_version: '0.1.5' } })
        : jsonResponse({ version: '0.3.5' }),
    );

    const headResponse = await handleVersionsRequest(
      new Request('https://judexlabs.com/api/versions', { method: 'HEAD' }),
      undefined,
      { fetcher, cache },
    );

    expect(headResponse.status).toBe(200);
    expect(await headResponse.text()).toBe('');

    const postResponse = await handleVersionsRequest(
      new Request('https://judexlabs.com/api/versions', { method: 'POST' }),
      undefined,
      { fetcher, cache },
    );

    expect(postResponse.status).toBe(405);
    expect(postResponse.headers.get('allow')).toBe('GET, HEAD');
    expect(postResponse.headers.get('cache-control')).toBe('no-store');
  });
});
