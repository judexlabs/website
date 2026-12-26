import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { MDX_COMPONENTS } from '@/components/mdx';
import {
  getRuleIndexHeaders,
  renderRuleIndexMarkdown,
  renderRuleIndexRows,
  resolveProductVersion,
  resolveUpstreamCount,
} from '@/lib/upstream-markdown';
import SampleRules, { frontmatter, toc } from './__fixtures__/sample-rules.mdx';

afterEach(() => {
  cleanup();
});

describe('MDX Vite pipeline', () => {
  it('exports parsed YAML frontmatter and TOC entries matching rehype-slug heading IDs', () => {
    expect(frontmatter).toEqual({
      title: 'Sample Rule Reference',
      description:
        'Test fixture verifying frontmatter, TOC IDs, GFM tables, Shiki dual themes, and code block titles.',
    });

    expect(toc).toEqual([
      {
        depth: 2,
        text: 'layout/horizontal-overflow',
        id: 'layouthorizontal-overflow',
      },
      {
        depth: 3,
        text: 'RMD-ENV-001',
        id: 'rmd-env-001',
      },
    ]);
  });

  it('matches renderRuleIndexRows anchor IDs 1:1 with compiled heading IDs and /docs/ URLs', () => {
    const inquestEnRows = renderRuleIndexRows('inquest-mcp', 'en');
    const inquestZhRows = renderRuleIndexRows('inquest-mcp', 'zh-cn');
    const remandEnRows = renderRuleIndexRows('remand', 'en');
    const remandZhRows = renderRuleIndexRows('remand', 'zh-cn');

    const overflowEn = inquestEnRows.find((row) => row.id === 'layout/horizontal-overflow');
    const overflowZh = inquestZhRows.find((row) => row.id === 'layout/horizontal-overflow');
    const rmdEnvEn = remandEnRows.find((row) => row.id === 'RMD-ENV-001');
    const rmdEnvZh = remandZhRows.find((row) => row.id === 'RMD-ENV-001');

    expect(overflowEn?.href).toBe('/docs/inquest/rules/hard-defects#layouthorizontal-overflow');
    expect(overflowZh?.href).toBe(
      '/zh-cn/docs/inquest/rules/hard-defects#layouthorizontal-overflow',
    );
    expect(rmdEnvEn?.href).toBe('/docs/remand/rules/built-in#rmd-env-001');
    expect(rmdEnvZh?.href).toBe('/zh-cn/docs/remand/rules/built-in#rmd-env-001');

    const tocIds = new Set(toc.map((entry) => entry.id));

    expect(tocIds.has(overflowEn?.href?.split('#')[1] ?? '')).toBe(true);
    expect(tocIds.has(rmdEnvEn?.href?.split('#')[1] ?? '')).toBe(true);
  });

  it('renders Shiki dual-theme code blocks with meta title, copy button, and GFM tables', () => {
    const { container } = render(createElement(SampleRules, { components: MDX_COMPONENTS }));

    const h2 = container.querySelector('h2#layouthorizontal-overflow');
    const h3 = container.querySelector('h3#rmd-env-001');

    expect(h2).not.toBeNull();
    expect(h3).not.toBeNull();
    expect(h2?.querySelector('a.rubric-heading-anchor')?.getAttribute('href')).toBe(
      '#layouthorizontal-overflow',
    );
    expect(h3?.querySelector('a.rubric-heading-anchor')?.getAttribute('href')).toBe('#rmd-env-001');

    const titledPre = container.querySelector('pre[data-title="overflow-fix.css"]');

    expect(titledPre).not.toBeNull();
    expect(titledPre?.classList.contains('shiki')).toBe(true);
    expect(titledPre?.innerHTML).toContain('--shiki-light');
    expect(titledPre?.innerHTML).toContain('--shiki-dark');
    expect(screen.getByText('overflow-fix.css')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Copy code' }).length).toBe(2);

    const tableRegion = screen.getByRole('region', { name: 'Scrollable table' });

    expect(tableRegion.getAttribute('tabindex')).toBe('0');
    expect(tableRegion.querySelector('table')).not.toBeNull();
    expect(screen.getByText('alpha')).toBeInTheDocument();
    expect(screen.getByText('beta')).toBeInTheDocument();
  });

  it('exposes upstream-markdown helpers for versions, counts, headers, and markdown tables', () => {
    expect(resolveProductVersion('inquest', 'mcp')).toMatch(/^\d+\.\d+\.\d+/);
    expect(resolveProductVersion('remand', 'cli')).toMatch(/^\d+\.\d+\.\d+/);
    expect(resolveUpstreamCount('inquest-mcp', 'rules')).toBeGreaterThan(0);
    expect(resolveUpstreamCount('remand', 'rules')).toBeGreaterThan(0);
    expect(getRuleIndexHeaders('inquest-mcp', 'en')).toEqual([
      'Rule ID',
      'Group',
      'Category',
      'Severity',
      'Scope',
    ]);
    expect(getRuleIndexHeaders('remand', 'zh-cn')).toEqual([
      '规则 ID',
      '域',
      '引擎',
      '默认动作',
      '语言',
    ]);

    const markdown = renderRuleIndexMarkdown('inquest-mcp', 'en');

    expect(markdown).toContain(
      '[`layout/horizontal-overflow`](/docs/inquest/rules/hard-defects#layouthorizontal-overflow)',
    );
  });
});
