import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { SearchDialog, type PagefindModule } from './search-dialog';
import { normalizeSafeDocsUrl } from '@/components/rubric/docs/search-helpers';

afterEach(() => {
  cleanup();
});

function createFakePagefind(
  items: ReadonlyArray<{
    readonly id: string;
    readonly url: string;
    readonly title: string;
    readonly product?: string;
    readonly excerpt?: string;
  }>,
  calls?: { init: number; queries: string[] },
): PagefindModule {
  return {
    init: () => {
      if (calls) {
        calls.init += 1;
      }
    },
    search: async (query: string) => {
      if (calls) {
        calls.queries.push(query);
      }

      return {
        results: items.map((item) => ({
          id: item.id,
          data: async () => ({
            url: item.url,
            excerpt: item.excerpt,
            meta: {
              title: item.title,
              product: item.product,
            },
          }),
        })),
      };
    },
  };
}

describe('SearchDialog', () => {
  it('does not load Pagefind while closed', () => {
    let loads = 0;

    render(
      <SearchDialog
        open={false}
        onOpenChange={() => {}}
        locale="en"
        loadPagefind={async () => {
          loads += 1;
          return createFakePagefind([]);
        }}
      />,
    );

    expect(loads).toBe(0);
  });

  it('filters results to active locale, highlights marks safely, and supports keyboard navigation', async () => {
    const calls = { init: 0, queries: [] as string[] };
    const navigated: string[] = [];
    const openStates: boolean[] = [];

    const fakePagefind = createFakePagefind(
      [
        {
          id: 'zh-1',
          url: '/zh-cn/docs/remand/index.html',
          title: 'Remand 概览',
          product: 'Remand',
          excerpt: '验证门禁 <mark>remand</mark> 文档',
        },
        {
          id: 'en-1',
          url: '/docs/remand/index.html',
          title: 'Remand Overview',
          product: 'Remand',
          excerpt: 'Run <mark>remand</mark> check before <img src=x onerror=alert(1)> merge.',
        },
        {
          id: 'en-2',
          url: '/docs/inquest/rules/hard-defects/',
          title: 'Hard Defects',
          product: 'Inquest',
          excerpt: 'Deterministic <mark>layout</mark> checks.',
        },
      ],
      calls,
    );

    render(
      <SearchDialog
        open={true}
        onOpenChange={(next) => {
          openStates.push(next);
        }}
        locale="en"
        loadPagefind={async () => fakePagefind}
        onNavigate={(url) => {
          navigated.push(url);
        }}
      />,
    );

    const input = await screen.findByRole('combobox', { name: 'Search documentation' });

    expect(input.getAttribute('aria-controls')).toBeNull();

    await waitFor(() => {
      expect(calls.init).toBe(1);
    });

    fireEvent.change(input, { target: { value: 'remand' } });

    const firstOption = await screen.findByRole('option', { name: /Remand Overview/i });
    const secondOption = await screen.findByRole('option', { name: /Hard Defects/i });
    const listbox = screen.getByRole('listbox', { name: 'Search documentation' });

    expect(input.getAttribute('aria-controls')).toBe(listbox.id);

    expect(screen.queryByRole('option', { name: /Remand 概览/i })).toBeNull();
    expect(firstOption.getAttribute('aria-selected')).toBe('true');
    expect(secondOption.getAttribute('aria-selected')).toBe('false');
    expect(firstOption.querySelector('mark')?.textContent).toBe('remand');
    expect(firstOption.querySelector('img')).toBeNull();

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(secondOption.getAttribute('aria-selected')).toBe('true');

    fireEvent.keyDown(input, { key: 'Enter' });

    expect(navigated).toEqual(['/docs/inquest/rules/hard-defects']);
    expect(openStates).toEqual([false]);
  });

  it('shows localized unavailable message without retrying after close/reopen when loadPagefind rejects', async () => {
    let attempts = 0;
    const failingLoader = async () => {
      attempts += 1;
      throw new Error('404 /pagefind/pagefind.js');
    };

    const { rerender } = render(
      <SearchDialog
        open={true}
        onOpenChange={() => {}}
        locale="zh-cn"
        loadPagefind={failingLoader}
      />,
    );

    expect(await screen.findByRole('status')).toHaveTextContent('当前环境暂无可用搜索索引。');

    const input = screen.getByRole('combobox', { name: '搜索文档' });

    fireEvent.change(input, { target: { value: 'remand' } });
    expect(await screen.findByRole('status')).toHaveTextContent('当前环境暂无可用搜索索引。');
    expect(attempts).toBe(1);

    rerender(
      <SearchDialog
        open={false}
        onOpenChange={() => {}}
        locale="zh-cn"
        loadPagefind={failingLoader}
      />,
    );
    rerender(
      <SearchDialog
        open={true}
        onOpenChange={() => {}}
        locale="zh-cn"
        loadPagefind={failingLoader}
      />,
    );

    expect(await screen.findByRole('status')).toHaveTextContent('当前环境暂无可用搜索索引。');
    expect(attempts).toBe(1);
  });

  it('collapses protocol-relative leading slashes in normalizeSafeDocsUrl', () => {
    expect(normalizeSafeDocsUrl('//evil.example/foo')).toBe('/evil.example/foo');
    expect(normalizeSafeDocsUrl('///docs/remand/index.html#intro')).toBe('/docs/remand#intro');
  });

  it('shows localized empty-results status when no documents match the active locale', async () => {
    const fakePagefind = createFakePagefind([
      {
        id: 'en-only',
        url: '/docs/remand/',
        title: 'Remand Overview',
      },
    ]);

    render(
      <SearchDialog
        open={true}
        onOpenChange={() => {}}
        locale="zh-cn"
        loadPagefind={async () => fakePagefind}
      />,
    );

    const input = await screen.findByRole('combobox', { name: '搜索文档' });

    fireEvent.change(input, { target: { value: 'remand' } });

    expect(await screen.findByRole('status')).toHaveTextContent('未找到匹配的文档页面。');
  });

  it('scans past more than 40 other-locale results to surface matching active-locale pages', async () => {
    const enItems = Array.from({ length: 45 }, (_, index) => ({
      id: `en-${index}`,
      url: `/docs/remand/page-${index}`,
      title: `English Result ${index}`,
    }));
    const zhItems = [
      {
        id: 'zh-1',
        url: '/zh-cn/docs/remand/quick-start',
        title: 'Remand 快速开始',
        product: 'Remand',
        excerpt: '运行 <mark>remand</mark> 检查',
      },
      {
        id: 'zh-2',
        url: '/zh-cn/docs/inquest/quick-start',
        title: 'Inquest 快速开始',
        product: 'Inquest',
        excerpt: '启动 <mark>remand</mark> 与审查',
      },
    ];

    render(
      <SearchDialog
        open={true}
        onOpenChange={() => {}}
        locale="zh-cn"
        loadPagefind={async () => createFakePagefind([...enItems, ...zhItems])}
      />,
    );

    const input = await screen.findByRole('combobox', { name: '搜索文档' });

    fireEvent.change(input, { target: { value: 'remand' } });

    expect(await screen.findByRole('option', { name: /Remand 快速开始/i })).toBeInTheDocument();
    expect(await screen.findByRole('option', { name: /Inquest 快速开始/i })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /English Result/i })).toBeNull();
  });

  it('ignores stale loader rejection and resolution after loadPagefind swaps', async () => {
    function createDeferred<T>() {
      let resolve!: (value: T) => void;
      let reject!: (reason?: unknown) => void;
      const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    }

    const firstRejectDeferred = createDeferred<PagefindModule>();
    const secondLoaderDeferred = createDeferred<PagefindModule>();
    let staleACalls = 0;
    let replacementBCalls = 0;
    const staleLoaderA = () => {
      staleACalls += 1;
      return firstRejectDeferred.promise;
    };
    const replacementLoaderB = () => {
      replacementBCalls += 1;
      return secondLoaderDeferred.promise;
    };

    const { rerender } = render(
      <SearchDialog open={true} onOpenChange={() => {}} locale="en" loadPagefind={staleLoaderA} />,
    );
    expect(staleACalls).toBe(1);

    rerender(
      <SearchDialog
        open={true}
        onOpenChange={() => {}}
        locale="en"
        loadPagefind={replacementLoaderB}
      />,
    );

    const input = await screen.findByRole('combobox', { name: 'Search documentation' });
    fireEvent.change(input, { target: { value: 'fresh' } });
    await waitFor(() => {
      expect(replacementBCalls).toBe(1);
    });

    await act(async () => {
      firstRejectDeferred.reject(new Error('stale failure'));
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.queryByText('Search index is unavailable in this environment.')).toBeNull();

    secondLoaderDeferred.resolve(
      createFakePagefind([
        {
          id: 'en-fresh',
          url: '/docs/remand/quick-start',
          title: 'Fresh Index Result',
          product: 'Remand',
          excerpt: 'Loaded from <mark>fresh</mark> loader.',
        },
      ]),
    );

    expect(await screen.findByRole('option', { name: /Fresh Index Result/i })).toBeInTheDocument();
    expect(screen.queryByText('Search index is unavailable in this environment.')).toBeNull();

    cleanup();

    const lateResolveDeferred = createDeferred<PagefindModule>();
    let staleCCalls = 0;
    let freshDCalls = 0;
    const staleLoaderC = () => {
      staleCCalls += 1;
      return lateResolveDeferred.promise;
    };
    const freshLoaderD = async () => {
      freshDCalls += 1;
      return createFakePagefind([
        {
          id: 'en-d',
          url: '/docs/inquest',
          title: 'Replacement D Result',
          product: 'Inquest',
        },
      ]);
    };

    const secondRender = render(
      <SearchDialog open={true} onOpenChange={() => {}} locale="en" loadPagefind={staleLoaderC} />,
    );
    expect(staleCCalls).toBe(1);

    secondRender.rerender(
      <SearchDialog open={true} onOpenChange={() => {}} locale="en" loadPagefind={freshLoaderD} />,
    );

    await act(async () => {
      lateResolveDeferred.resolve(
        createFakePagefind([
          {
            id: 'en-stale',
            url: '/docs/remand/stale',
            title: 'Stale C Result',
            product: 'Remand',
          },
        ]),
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    const secondInput = await screen.findByRole('combobox', { name: 'Search documentation' });
    fireEvent.change(secondInput, { target: { value: 'replacement' } });

    expect(
      await screen.findByRole('option', { name: /Replacement D Result/i }),
    ).toBeInTheDocument();
    expect(freshDCalls).toBe(1);
    expect(screen.queryByRole('option', { name: /Stale C Result/i })).toBeNull();
  });
});
