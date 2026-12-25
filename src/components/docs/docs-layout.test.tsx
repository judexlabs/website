import '@testing-library/jest-dom/vitest';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { cleanup, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { DocsArticlePage } from '@/components/pages/docs-article-page';
import { DocsHubPage } from '@/components/pages/docs-hub-page';
import SampleRules, { frontmatter, toc } from '@/lib/__fixtures__/sample-rules.mdx';
import { getDocEntry, loadDocEntry, normalizeDocSplat, type DocModule } from '@/lib/docs-registry';
import { getRouter } from '@/router';
import { routeTree } from '@/routeTree.gen';

afterEach(() => {
  cleanup();
});

const SAMPLE_MODULES: Readonly<Record<string, DocModule>> = {
  '/src/content/docs/en/remand/rules/built-in.mdx': {
    default: SampleRules,
    frontmatter,
    toc,
  },
  '/src/content/docs/en/remand/index.mdx': {
    default: SampleRules,
    frontmatter,
    toc,
  },
  '/src/content/docs/en/../privacy.mdx': {
    default: SampleRules,
    frontmatter,
    toc,
  },
};

describe('docs-registry traversal guard', () => {
  it('rejects traversal, encoded slashes, leading/trailing slashes, backslashes, and unknown slugs', () => {
    expect(getDocEntry('en', '../privacy', SAMPLE_MODULES)).toBeNull();
    expect(getDocEntry('en', '..%2Fprivacy', SAMPLE_MODULES)).toBeNull();
    expect(getDocEntry('en', '/remand', SAMPLE_MODULES)).toBeNull();
    expect(getDocEntry('en', 'remand/', SAMPLE_MODULES)).toBeNull();
    expect(getDocEntry('en', 'remand\\rules\\built-in', SAMPLE_MODULES)).toBeNull();
    expect(getDocEntry('en', 'unknown/page', SAMPLE_MODULES)).toBeNull();
    expect(getDocEntry('en', '', SAMPLE_MODULES)).toBeNull();

    expect(normalizeDocSplat(undefined)).toBeNull();
    expect(normalizeDocSplat('')).toBeNull();
    expect(normalizeDocSplat('../privacy')).toBeNull();
    expect(normalizeDocSplat('..%2Fprivacy')).toBeNull();
    expect(normalizeDocSplat('remand/')).toBe('remand');
    expect(normalizeDocSplat('remand/rules/built-in/')).toBe('remand/rules/built-in');
  });

  it('resolves both index.mdx and leaf .mdx entries for allowlisted slugs', () => {
    const indexEntry = getDocEntry('en', 'remand', SAMPLE_MODULES);
    const leafEntry = getDocEntry('en', 'remand/rules/built-in', SAMPLE_MODULES);

    expect(indexEntry?.filePath).toBe('src/content/docs/en/remand/index.mdx');
    expect(indexEntry?.frontmatter.title).toBe('Sample Rule Reference');
    expect(leafEntry?.filePath).toBe('src/content/docs/en/remand/rules/built-in.mdx');
    expect(leafEntry?.toc).toHaveLength(2);
  });

  it('rejects traversal in loadDocEntry, caches resolved entries, and deduplicates inflight loads', async () => {
    let loaderCalls = 0;
    let resolveLoad: ((mod: DocModule) => void) | undefined;

    const fakeLoaders: Readonly<Record<string, () => Promise<DocModule>>> = {
      '/src/content/docs/en/remand/rules/built-in.mdx': () => {
        loaderCalls += 1;
        return new Promise<DocModule>((resolve) => {
          resolveLoad = resolve;
        });
      },
    };

    expect(await loadDocEntry('en', '../privacy', fakeLoaders)).toBeNull();
    expect(await loadDocEntry('en', '..%2Fprivacy', fakeLoaders)).toBeNull();
    expect(await loadDocEntry('en', 'unknown/page', fakeLoaders)).toBeNull();
    expect(loaderCalls).toBe(0);

    const firstPromise = loadDocEntry('en', 'remand/rules/built-in', fakeLoaders);
    const secondPromise = loadDocEntry('en', 'remand/rules/built-in', fakeLoaders);

    expect(loaderCalls).toBe(1);

    resolveLoad?.({ default: SampleRules, frontmatter, toc });

    const [firstEntry, secondEntry] = await Promise.all([firstPromise, secondPromise]);
    const cachedEntry = await loadDocEntry('en', 'remand/rules/built-in', fakeLoaders);

    expect(loaderCalls).toBe(1);
    expect(firstEntry?.filePath).toBe('src/content/docs/en/remand/rules/built-in.mdx');
    expect(secondEntry).toBe(firstEntry);
    expect(cachedEntry).toBe(firstEntry);
  });
});

describe('DocsHubPage', () => {
  it('renders localized product links, /docs/*/llms-full.txt endpoints, and data-pagefind-body without nested <main>', () => {
    const { container, rerender } = render(<DocsHubPage locale="en" />);

    expect(container.querySelector('main')).toBeNull();
    expect(container.querySelector('[data-pagefind-body]')).not.toBeNull();
    expect(
      screen.getByRole('link', { name: /Open Remand Documentation/i }).getAttribute('href'),
    ).toBe('/docs/remand');
    expect(
      screen.getByRole('link', { name: /\/docs\/remand\/llms-full\.txt/i }).getAttribute('href'),
    ).toBe('/docs/remand/llms-full.txt');
    expect(
      screen.getByRole('link', { name: /\/docs\/inquest\/llms-full\.txt/i }).getAttribute('href'),
    ).toBe('/docs/inquest/llms-full.txt');

    rerender(<DocsHubPage locale="zh-cn" />);
    expect(screen.getByRole('link', { name: /进入 Remand 文档/i }).getAttribute('href')).toBe(
      '/zh-cn/docs/remand',
    );
    expect(screen.getByRole('link', { name: /进入 Inquest 文档/i }).getAttribute('href')).toBe(
      '/zh-cn/docs/inquest',
    );
  });
});

describe('DocsArticlePage', () => {
  it('renders <article data-pagefind-body>, marks chrome data-pagefind-ignore, and avoids nested <main>', () => {
    const { container } = render(
      <DocsArticlePage locale="en" slug="remand/rules/built-in" modules={SAMPLE_MODULES} />,
    );

    expect(container.querySelector('main')).toBeNull();

    const article = container.querySelector('article[data-pagefind-body]');

    expect(article).not.toBeNull();
    expect(article?.getAttribute('data-pagefind-meta')).toBe('product:Remand');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Sample Rule Reference' }),
    ).toBeInTheDocument();
    const mobileNavButton = screen.getByRole('button', { name: 'Open navigation: Remand' });
    expect(mobileNavButton.getAttribute('aria-label')).toContain('Open navigation');
    expect(mobileNavButton.getAttribute('aria-label')).toContain('Remand');

    const sidebarNav = screen.getByRole('navigation', { name: 'Documentation navigation' });
    const breadcrumbsNav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    const paginationNav = screen.getByRole('navigation', { name: 'Pagination' });

    expect(sidebarNav.closest('[data-pagefind-ignore]')).not.toBeNull();
    expect(breadcrumbsNav.closest('[data-pagefind-ignore]')).not.toBeNull();
    expect(paginationNav.closest('[data-pagefind-ignore]')).not.toBeNull();

    const tocNavs = screen.getAllByRole('navigation', { name: 'On this page' });

    expect(tocNavs.length).toBeGreaterThanOrEqual(1);
    for (const nav of tocNavs) {
      expect(nav.closest('[data-pagefind-ignore]')).not.toBeNull();
    }

    const editLink = screen.getByRole('link', { name: /Edit this page on GitHub/i });

    expect(editLink.getAttribute('href')).toBe(
      'https://github.com/judexlabs/website/edit/release/src/content/docs/en/remand/rules/built-in.mdx',
    );
    expect(editLink.getAttribute('href')).not.toContain('judexlabs/docs');
  });
});

describe('docs dynamic routes', () => {
  it('triggers notFound with noindex and no canonical for traversal and unknown doc URLs', async () => {
    for (const path of ['/docs/unknown-page', '/docs/../privacy', '/zh-cn/docs/unknown-page']) {
      const router = createRouter({
        routeTree,
        history: createMemoryHistory({ initialEntries: [path] }),
      });

      await router.load();

      const html = renderToString(<RouterProvider router={router} />);
      const head = html.match(/<head>[\s\S]*?<\/head>/)?.[0] ?? '';

      expect(head.match(/<title[^>]*>/g)).toHaveLength(1);
      expect(head).toContain('<meta name="robots" content="noindex"/>');
      expect(head).not.toContain('rel="canonical"');
      expect(head).not.toContain('rel="alternate"');
    }
  });

  it('populates default doc cache via router.options.hydrate for /docs/* routes', async () => {
    const router = getRouter();
    const originalPath = window.location.pathname;

    try {
      window.history.replaceState(null, '', '/docs/inquest');
      await router.options.hydrate?.({});
      expect(getDocEntry('en', 'inquest')?.slug).toBe('inquest');

      window.history.replaceState(null, '', '/zh-cn/docs/remand/rules/built-in');
      await router.options.hydrate?.({});
      expect(getDocEntry('zh-cn', 'remand/rules/built-in')?.slug).toBe('remand/rules/built-in');
    } finally {
      window.history.replaceState(null, '', originalPath);
    }
  });
});
