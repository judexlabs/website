import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { ECOSYSTEM_CATALOG_URL, STATIC_ECOSYSTEM_CATALOG } from '@/lib/ecosystem/catalog';
import type { EcosystemCatalog } from '@/lib/ecosystem/types';
import { EcosystemSwitcher, isExternalShellHref } from './ecosystem-switcher';
import {
  ECOSYSTEM_CACHE_KEY,
  ECOSYSTEM_CACHE_TTL_MS,
  type EcosystemFetcher,
  type EcosystemStorage,
} from './use-ecosystem-catalog';

function createMemoryStorage(initial: Record<string, string> = {}): EcosystemStorage & {
  readonly data: Map<string, string>;
} {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    getItem(key: string): string | null {
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string): void {
      data.set(key, value);
    },
  };
}

function createThrowingStorage(): EcosystemStorage {
  return {
    getItem(): string | null {
      throw new DOMException('Access is denied for this document.', 'SecurityError');
    },
    setItem(): void {
      throw new DOMException('Access is denied for this document.', 'SecurityError');
    },
  };
}

function createLiveCatalogWithAssizeLive(): EcosystemCatalog {
  return {
    ...STATIC_ECOSYSTEM_CATALOG,
    items: STATIC_ECOSYSTEM_CATALOG.items.map((item) =>
      item.id === 'assize'
        ? {
            ...item,
            status: 'live',
            href: 'https://assize.judexlabs.com',
            supportsLocalePrefix: true,
          }
        : item,
    ),
  };
}

afterEach(() => {
  cleanup();
});

describe('EcosystemSwitcher', () => {
  it('renders cleanly during SSR with zero network calls', () => {
    let fetchCalls = 0;
    const fetcher: EcosystemFetcher = async () => {
      fetchCalls += 1;
      return new Response(JSON.stringify(STATIC_ECOSYSTEM_CATALOG), { status: 200 });
    };

    const html = renderToString(
      <EcosystemSwitcher
        currentProductId="inquest"
        locale="en"
        fetcher={fetcher}
        storage={createMemoryStorage()}
      />,
    );

    expect(html).toContain('Inquest');
    expect(html).toContain('aria-label="Inquest — Products"');
    expect(fetchCalls).toBe(0);
  });

  it('opens popover with Judex Labs org link, both groups, all 7 products, aria-current, and In Dev badges', async () => {
    render(
      <EcosystemSwitcher
        currentProductId="inquest"
        locale="en"
        catalogUrl={null}
        storage={createMemoryStorage()}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Inquest — Products' });
    fireEvent.click(trigger);

    const orgLink = await screen.findByRole('link', { name: /Judex Labs/i });
    expect(orgLink).toHaveAttribute('href', 'https://judexlabs.com');
    expect(orgLink).toHaveAttribute('target', '_blank');
    expect(orgLink).toHaveAttribute('rel', 'noopener noreferrer');

    expect(screen.getByText('Core Pipeline')).toBeInTheDocument();
    expect(screen.getByText('Craft & Foundation')).toBeInTheDocument();

    const docketLink = screen.getByRole('link', { name: /Docket/i });
    const remandLink = screen.getByRole('link', { name: /Remand/i });
    const inquestLink = screen.getByRole('link', { name: /Inquest/i });
    const rubricLink = screen.getByRole('link', { name: /Rubric/i });
    const miterLink = screen.getByRole('link', { name: /Miter/i });
    const assizeLink = screen.getByRole('link', { name: /Assize/i });
    const rostraLink = screen.getByRole('link', { name: /Rostra/i });

    expect(docketLink).toHaveAttribute('href', 'https://docket.judexlabs.com');
    expect(remandLink).toHaveAttribute('href', 'https://remand.judexlabs.com');
    expect(inquestLink).toHaveAttribute('href', 'https://inquest.judexlabs.com');
    expect(inquestLink).toHaveAttribute('aria-current', 'page');
    expect(inquestLink.getAttribute('target')).toBeNull();
    expect(rubricLink).toHaveAttribute('href', 'https://rubric.judexlabs.com');
    expect(miterLink).toHaveAttribute('href', 'https://miter.judexlabs.com');
    expect(miterLink).toHaveAttribute('target', '_blank');
    expect(miterLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(assizeLink).toHaveAttribute('href', 'https://github.com/judexlabs/assize');
    expect(rostraLink).toHaveAttribute('href', 'https://rostra.judexlabs.com');

    expect(screen.getAllByText('In Dev')).toHaveLength(1);
    expect(miterLink).not.toHaveTextContent('In Dev');
    expect(assizeLink).toHaveTextContent('In Dev');
    expect(rostraLink).not.toHaveTextContent('In Dev');
  });

  it('marks top Judex Labs link with aria-current="page" when currentProductId is portal and supports zh-cn badges', async () => {
    render(
      <EcosystemSwitcher
        currentProductId="portal"
        locale="zh-cn"
        catalogUrl={null}
        storage={createMemoryStorage()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '产品' }));

    const orgLink = await screen.findByRole('link', { name: /Judex Labs/i });
    expect(orgLink).toHaveAttribute('href', 'https://judexlabs.com/zh-cn');
    expect(orgLink).toHaveAttribute('aria-current', 'page');
    expect(orgLink.getAttribute('target')).toBeNull();

    expect(screen.getByText('核心闭环')).toBeInTheDocument();
    expect(screen.getByText('工艺与基础设施')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Docket/i })).toHaveAttribute(
      'href',
      'https://docket.judexlabs.com',
    );
    expect(screen.getByRole('link', { name: /Remand/i })).toHaveAttribute(
      'href',
      'https://remand.judexlabs.com/zh-cn',
    );
    expect(screen.getByRole('link', { name: /Inquest/i })).toHaveAttribute(
      'href',
      'https://inquest.judexlabs.com/zh-cn',
    );
    expect(screen.getByRole('link', { name: /Miter/i })).toHaveAttribute(
      'href',
      'https://miter.judexlabs.com/zh-cn',
    );
    expect(screen.getAllByText('开发中')).toHaveLength(1);
  });

  it('fetches live catalog with credentials omit, updates status, and keeps hrefOverrides winning', async () => {
    const requests: Array<{ url: string; credentials: RequestCredentials | undefined }> = [];
    const storage = createMemoryStorage();
    const liveCatalog = createLiveCatalogWithAssizeLive();

    const fetcher: EcosystemFetcher = async (url, init) => {
      requests.push({ url, credentials: init?.credentials });
      return new Response(JSON.stringify(liveCatalog), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    };

    render(
      <EcosystemSwitcher
        currentProductId="portal"
        locale="zh-cn"
        hrefOverrides={{
          inquest: '/zh-cn/inquest',
          remand: '/zh-cn/remand',
        }}
        fetcher={fetcher}
        storage={storage}
      />,
    );

    await waitFor(() => {
      expect(requests).toEqual([
        { url: 'https://judexlabs.com/ecosystem.json', credentials: 'omit' },
      ]);
    });

    fireEvent.click(screen.getByRole('button', { name: '产品' }));

    const assizeLink = await screen.findByRole('link', { name: /Assize/i });
    await waitFor(() => {
      expect(assizeLink).toHaveAttribute('href', 'https://assize.judexlabs.com/zh-cn');
    });

    expect(screen.queryAllByText('开发中')).toHaveLength(0);
    expect(assizeLink).not.toHaveTextContent('开发中');

    const inquestLink = screen.getByRole('link', { name: /Inquest/i });
    const remandLink = screen.getByRole('link', { name: /Remand/i });
    expect(inquestLink).toHaveAttribute('href', '/zh-cn/inquest');
    expect(inquestLink.getAttribute('target')).toBeNull();
    expect(remandLink).toHaveAttribute('href', '/zh-cn/remand');
    expect(remandLink.getAttribute('target')).toBeNull();

    expect(storage.data.has(ECOSYSTEM_CACHE_KEY)).toBe(true);
  });

  it('uses fresh sessionStorage cache without refetching and ignores expired cache', async () => {
    const liveCatalog = createLiveCatalogWithAssizeLive();
    let fetchCalls = 0;
    const fetcher: EcosystemFetcher = async () => {
      fetchCalls += 1;
      return new Response(JSON.stringify(liveCatalog), { status: 200 });
    };

    const freshStorage = createMemoryStorage({
      [ECOSYSTEM_CACHE_KEY]: JSON.stringify({
        url: ECOSYSTEM_CATALOG_URL,
        fetchedAt: Date.now() - 1000,
        catalog: liveCatalog,
      }),
    });

    const { unmount } = render(
      <EcosystemSwitcher
        currentProductId="portal"
        locale="en"
        fetcher={fetcher}
        storage={freshStorage}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Products' }));
    const cachedAssize = await screen.findByRole('link', { name: /Assize/i });
    expect(cachedAssize).toHaveAttribute('href', 'https://assize.judexlabs.com');
    expect(fetchCalls).toBe(0);
    unmount();

    const expiredStorage = createMemoryStorage({
      [ECOSYSTEM_CACHE_KEY]: JSON.stringify({
        url: ECOSYSTEM_CATALOG_URL,
        fetchedAt: Date.now() - ECOSYSTEM_CACHE_TTL_MS - 1000,
        catalog: STATIC_ECOSYSTEM_CATALOG,
      }),
    });

    render(
      <EcosystemSwitcher
        currentProductId="portal"
        locale="en"
        fetcher={fetcher}
        storage={expiredStorage}
      />,
    );

    await waitFor(() => {
      expect(fetchCalls).toBe(1);
    });
  });

  it('ignores cached entries missing url or with non-string url and refetches', async () => {
    const liveCatalog = createLiveCatalogWithAssizeLive();
    let fetchCalls = 0;
    const fetcher: EcosystemFetcher = async () => {
      fetchCalls += 1;
      return new Response(JSON.stringify(liveCatalog), { status: 200 });
    };

    const missingUrlStorage = createMemoryStorage({
      [ECOSYSTEM_CACHE_KEY]: JSON.stringify({
        fetchedAt: Date.now() - 1000,
        catalog: liveCatalog,
      }),
    });

    const { unmount } = render(
      <EcosystemSwitcher
        currentProductId="portal"
        locale="en"
        fetcher={fetcher}
        storage={missingUrlStorage}
      />,
    );

    await waitFor(() => {
      expect(fetchCalls).toBe(1);
    });
    unmount();

    const numericUrlStorage = createMemoryStorage({
      [ECOSYSTEM_CACHE_KEY]: JSON.stringify({
        url: 12345,
        fetchedAt: Date.now() - 1000,
        catalog: liveCatalog,
      }),
    });

    render(
      <EcosystemSwitcher
        currentProductId="portal"
        locale="en"
        fetcher={fetcher}
        storage={numericUrlStorage}
      />,
    );

    await waitFor(() => {
      expect(fetchCalls).toBe(2);
    });
  });

  it('treats protocol-relative URLs as external with noopener noreferrer and spaced sr-only hint', async () => {
    expect(isExternalShellHref('//example.com')).toBe(true);
    expect(isExternalShellHref('//')).toBe(false);
    expect(isExternalShellHref('/docs')).toBe(false);

    render(
      <EcosystemSwitcher
        currentProductId="inquest"
        locale="en"
        catalogUrl={null}
        hrefOverrides={{
          portal: '//example.com/portal',
          docket: '//example.com/docket',
        }}
        storage={createMemoryStorage()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Inquest — Products' }));
    const orgLink = await screen.findByRole('link', { name: /Judex Labs/i });
    const docketLink = screen.getByRole('link', { name: /Docket/i });

    for (const link of [orgLink, docketLink]) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(link.querySelector('.sr-only')?.textContent).toBe(' (opens in a new tab)');
    }
  });

  it('ignores invalid live catalog payloads and stays on static fallback', async () => {
    let fetched = false;
    const fetcher: EcosystemFetcher = async () => {
      fetched = true;
      return new Response(
        JSON.stringify({
          ...STATIC_ECOSYSTEM_CATALOG,
          items: [
            {
              ...STATIC_ECOSYSTEM_CATALOG.items[0],
              href: 'javascript:alert(1)',
            },
          ],
        }),
        { status: 200 },
      );
    };

    render(
      <EcosystemSwitcher
        currentProductId="portal"
        locale="en"
        fetcher={fetcher}
        storage={createMemoryStorage()}
      />,
    );

    await waitFor(() => {
      expect(fetched).toBe(true);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Products' }));
    expect(await screen.findByRole('link', { name: /Docket/i })).toHaveAttribute(
      'href',
      'https://docket.judexlabs.com',
    );
    expect(screen.getAllByText('In Dev')).toHaveLength(1);
  });

  it('survives throwing SecurityError storage and rejected fetch without crashing', async () => {
    let attempts = 0;
    const fetcher: EcosystemFetcher = async () => {
      attempts += 1;
      throw new TypeError('Failed to fetch');
    };

    render(
      <EcosystemSwitcher
        currentProductId="remand"
        locale="en"
        fetcher={fetcher}
        storage={createThrowingStorage()}
      />,
    );

    await waitFor(() => {
      expect(attempts).toBe(1);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Remand — Products' }));
    expect(await screen.findByRole('link', { name: /Remand/i })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: /Inquest/i })).toHaveAttribute(
      'href',
      'https://inquest.judexlabs.com',
    );
    expect(screen.getAllByText('In Dev')).toHaveLength(1);
  });

  it('invokes default globalThis.fetch with globalThis as receiver when fetcher prop is omitted', async () => {
    const originalFetch = globalThis.fetch;
    const receivers: unknown[] = [];
    const liveCatalog = createLiveCatalogWithAssizeLive();

    const receiverCheckingFetch = function (
      this: unknown,
      _input: string | URL | Request,
      _init?: RequestInit,
    ): Promise<Response> {
      receivers.push(this);
      if (this !== globalThis) {
        return Promise.reject(
          new TypeError("Failed to execute 'fetch' on 'Window': Illegal invocation"),
        );
      }
      return Promise.resolve(new Response(JSON.stringify(liveCatalog), { status: 200 }));
    };

    globalThis.fetch = receiverCheckingFetch as typeof globalThis.fetch;

    try {
      render(
        <EcosystemSwitcher currentProductId="portal" locale="en" storage={createMemoryStorage()} />,
      );

      await waitFor(() => {
        expect(receivers).toHaveLength(1);
      });
      expect(receivers[0]).toBe(globalThis);

      fireEvent.click(screen.getByRole('button', { name: 'Products' }));
      expect(await screen.findByRole('link', { name: /Assize/i })).toHaveAttribute(
        'href',
        'https://assize.judexlabs.com',
      );
      expect(screen.queryAllByText('In Dev')).toHaveLength(0);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
