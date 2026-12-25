import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  parseLiveVersionsResponse,
  STATIC_LIVE_VERSIONS,
  type LiveVersions,
} from '@/lib/live-versions';

const VersionsContext = createContext<LiveVersions>(STATIC_LIVE_VERSIONS);

export interface VersionsProviderProps {
  readonly children: ReactNode;
  readonly fetcher?: typeof fetch;
  readonly endpoint?: string;
}

function isTestMode(): boolean {
  const meta = import.meta as ImportMeta & { readonly env?: { readonly MODE?: string } };
  return meta.env?.MODE === 'test';
}

function shouldSkipAutoFetch(): boolean {
  return (
    isTestMode() || typeof window === 'undefined' || !/^https?:$/.test(window.location.protocol)
  );
}

async function fetchClientVersions(
  fetcher: typeof fetch,
  endpoint: string,
  signal: AbortSignal,
): Promise<LiveVersions | null> {
  try {
    const response = await fetcher(endpoint, {
      method: 'GET',
      headers: { accept: 'application/json' },
      signal,
    });
    if (!response.ok) {
      return null;
    }

    const payload: unknown = await response.json();
    return parseLiveVersionsResponse(payload);
  } catch {
    return null;
  }
}

export function VersionsProvider({
  children,
  fetcher,
  endpoint = '/api/versions',
}: VersionsProviderProps) {
  const [versions, setVersions] = useState<LiveVersions>(STATIC_LIVE_VERSIONS);

  useEffect(() => {
    if (fetcher === undefined && shouldSkipAutoFetch()) {
      return;
    }

    const activeFetcher = fetcher ?? globalThis.fetch;
    const controller = new AbortController();
    let active = true;

    const load = async () => {
      const nextVersions = await fetchClientVersions(activeFetcher, endpoint, controller.signal);
      if (nextVersions !== null && active) {
        setVersions(nextVersions);
      }
    };

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [endpoint, fetcher]);

  return <VersionsContext.Provider value={versions}>{children}</VersionsContext.Provider>;
}

export function useLiveVersions(): LiveVersions {
  return useContext(VersionsContext);
}
