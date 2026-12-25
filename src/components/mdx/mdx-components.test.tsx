import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { MDX_COMPONENTS } from '@/components/mdx';
import { Aside } from '@/components/mdx/aside';
import { Badge } from '@/components/mdx/badge';
import { Card } from '@/components/mdx/card';
import { CardGrid } from '@/components/mdx/card-grid';
import { CodeBlock } from '@/components/mdx/code-block';
import { ProductVersion } from '@/components/mdx/product-version';
import { RuleIndexTable } from '@/components/mdx/rule-index-table';
import { Steps } from '@/components/mdx/steps';
import { TabItem, Tabs } from '@/components/mdx/tabs';
import { UpstreamCount } from '@/components/mdx/upstream-count';
import { UPSTREAM_INQUEST_MCP, UPSTREAM_REMAND } from '@/data/upstream';

afterEach(() => {
  cleanup();
});

describe('MDX components', () => {
  it('renders Aside variants with default and custom titles using note role', () => {
    render(
      <>
        <Aside>Default note body</Aside>
        <Aside type="tip" title="Pro tip">
          Tip body
        </Aside>
        <Aside type="caution">Caution body</Aside>
        <Aside type="danger" title="Stop">
          Danger body
        </Aside>
      </>,
    );

    const note = screen.getByRole('note', { name: 'Note' });
    const tip = screen.getByRole('note', { name: 'Pro tip' });
    const caution = screen.getByRole('note', { name: 'Caution' });
    const danger = screen.getByRole('note', { name: 'Stop' });

    expect(note.getAttribute('data-aside-type')).toBe('note');
    expect(tip.getAttribute('data-aside-type')).toBe('tip');
    expect(caution.getAttribute('data-aside-type')).toBe('caution');
    expect(danger.getAttribute('data-aside-type')).toBe('danger');
  });

  it('renders Badge variants with text and data attribute', () => {
    const { container } = render(
      <>
        <Badge text="Default" />
        <Badge text="Veto" variant="danger" />
        <Badge text="Warn" variant="caution" />
        <Badge text="Chrome Web Store" variant="tip" />
        <Badge text="remand-core" variant="note" />
      </>,
    );

    expect(screen.getByText('Default')).toBeInTheDocument();
    expect(container.querySelector('[data-badge-variant="danger"]')?.textContent).toBe('Veto');
    expect(container.querySelector('[data-badge-variant="caution"]')?.textContent).toBe('Warn');
    expect(container.querySelector('[data-badge-variant="tip"]')?.textContent).toBe(
      'Chrome Web Store',
    );
    expect(container.querySelector('[data-badge-variant="note"]')?.textContent).toBe('remand-core');
  });

  it('renders CardGrid and Card with valid lucide icons and ignores unknown icons', () => {
    const { container } = render(
      <CardGrid>
        <Card title="Quick Start" icon="rocket">
          Start here.
        </Card>
        <Card title="No Icon">Plain card.</Card>
        <Card title="Invalid Icon" icon={'not-an-icon' as 'rocket'}>
          Still renders cleanly.
        </Card>
      </CardGrid>,
    );

    expect(screen.getByRole('heading', { level: 3, name: 'Quick Start' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'No Icon' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Invalid Icon' })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-card-icon]').length).toBe(1);
  });

  it('renders Steps wrapper around an ordered list', () => {
    const { container } = render(
      <Steps>
        <ol>
          <li>First step</li>
          <li>Second step</li>
        </ol>
      </Steps>,
    );

    const steps = container.querySelector('.judex-steps');

    expect(steps).not.toBeNull();
    expect(steps?.querySelectorAll('ol > li').length).toBe(2);
  });

  it('renders interactive Base UI Tabs and TabItem panels with mobile-safe wrapping', () => {
    render(
      <Tabs
        items={[
          { value: 'antigravity', label: 'Antigravity' },
          { value: 'claude-code', label: 'Claude Code' },
        ]}
      >
        <TabItem value="antigravity">Install with agy</TabItem>
        <TabItem value="claude-code">Install with Claude</TabItem>
      </Tabs>,
    );

    const tabList = screen.getByRole('tablist');

    expect(tabList.className).toContain('flex-wrap');
    expect(screen.getByText('Install with agy')).toBeVisible();
    expect(screen.getByText('Install with Claude')).not.toBeVisible();

    fireEvent.click(screen.getByRole('tab', { name: 'Claude Code' }));

    expect(screen.getByRole('tab', { name: 'Claude Code' }).getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(screen.getByText('Install with Claude')).toBeVisible();
    expect(screen.getByText('Install with agy')).not.toBeVisible();
  });

  it('renders ProductVersion and UpstreamCount from upstream manifests', () => {
    const { container } = render(
      <>
        <ProductVersion product="inquest" artifact="mcp" />
        <ProductVersion product="remand" artifact="cli" />
        <UpstreamCount source="inquest-mcp" metric="rules" />
        <UpstreamCount source="remand" metric="remandBuiltInRules" />
      </>,
    );

    expect(container.textContent).toContain(UPSTREAM_INQUEST_MCP.artifacts.mcp.version);
    expect(container.textContent).toContain(UPSTREAM_REMAND.artifacts.cli.version);
    expect(container.textContent).toContain(String(UPSTREAM_INQUEST_MCP.rules.length));
    expect(container.textContent).toContain(
      String(UPSTREAM_REMAND.rules.filter((rule) => rule.engine !== 'remand-lint').length),
    );
  });

  it('renders RuleIndexTable with localized /docs/ and /zh-cn/docs/ anchor links', () => {
    const { container } = render(
      <>
        <RuleIndexTable source="inquest-mcp" locale="en" />
        <RuleIndexTable source="remand" locale="zh-cn" />
      </>,
    );

    const overflowLink = container.querySelector(
      'a[href="/docs/inquest/rules/hard-defects#layouthorizontal-overflow"]',
    );
    const rmdEnvLink = container.querySelector(
      'a[href="/zh-cn/docs/remand/rules/built-in#rmd-env-001"]',
    );

    expect(overflowLink).not.toBeNull();
    expect(rmdEnvLink).not.toBeNull();
    expect(screen.getByText('Rule ID')).toBeInTheDocument();
    expect(screen.getByText('规则 ID')).toBeInTheDocument();
    expect(container.querySelectorAll('[role="region"][tabindex="0"]').length).toBe(2);
  });

  it('renders CodeBlock with title, language label, copy button, and focusable pre', () => {
    render(
      <CodeBlock data-title="example.ts" data-lang="ts" className="shiki">
        <code>
          <span>const x = 1;</span>
        </code>
      </CodeBlock>,
    );

    expect(screen.getByText('example.ts')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'example.ts' }).getAttribute('tabindex')).toBe('0');
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
  });

  it('exports all 10 MDX components and pre override in MDX_COMPONENTS', () => {
    expect(Object.keys(MDX_COMPONENTS).sort()).toEqual([
      'Aside',
      'Badge',
      'Card',
      'CardGrid',
      'ProductVersion',
      'RuleIndexTable',
      'Steps',
      'TabItem',
      'Tabs',
      'UpstreamCount',
      'pre',
      'table',
    ]);
  });
});
