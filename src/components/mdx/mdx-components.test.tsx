import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { MDX_COMPONENTS, WebsiteDocsCard } from '@/components/mdx';
import { ProductVersion } from '@/components/mdx/product-version';
import { RuleIndexTable } from '@/components/mdx/rule-index-table';
import { UpstreamCount } from '@/components/mdx/upstream-count';
import { Callout } from '@/components/rubric/docs/callout';
import { DocsCardGrid } from '@/components/rubric/docs/card-grid';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import { DocsBadge } from '@/components/rubric/docs/docs-badge';
import { DocsTabItem, DocsTabs } from '@/components/rubric/docs/docs-tabs';
import { Steps } from '@/components/rubric/docs/steps';
import { UPSTREAM_INQUEST_EXTENSION, UPSTREAM_INQUEST_MCP, UPSTREAM_REMAND } from '@/data/upstream';

afterEach(() => {
  cleanup();
});

describe('MDX components', () => {
  it('renders Callout variants with default and custom titles using note role', () => {
    render(
      <>
        <Callout>Default note body</Callout>
        <Callout type="tip" title="Pro tip">
          Tip body
        </Callout>
        <Callout type="caution">Caution body</Callout>
        <Callout type="danger" title="Stop">
          Danger body
        </Callout>
      </>,
    );

    const note = screen.getByRole('note', { name: 'Note' });
    const tip = screen.getByRole('note', { name: 'Pro tip' });
    const caution = screen.getByRole('note', { name: 'Caution' });
    const danger = screen.getByRole('note', { name: 'Stop' });

    expect(note.getAttribute('data-callout-type')).toBe('note');
    expect(tip.getAttribute('data-callout-type')).toBe('tip');
    expect(caution.getAttribute('data-callout-type')).toBe('caution');
    expect(danger.getAttribute('data-callout-type')).toBe('danger');
  });

  it('renders DocsBadge variants with text and data attribute', () => {
    const { container } = render(
      <>
        <DocsBadge text="Default" />
        <DocsBadge text="Veto" variant="danger" />
        <DocsBadge text="Warn" variant="caution" />
        <DocsBadge text="Chrome Web Store" variant="tip" />
        <DocsBadge text="remand-core" variant="note" />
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

  it('renders DocsCardGrid and WebsiteDocsCard with valid lucide icons and ignores unknown icons', () => {
    const { container } = render(
      <DocsCardGrid>
        <WebsiteDocsCard title="Quick Start" icon="rocket">
          Start here.
        </WebsiteDocsCard>
        <WebsiteDocsCard title="No Icon">Plain card.</WebsiteDocsCard>
        <WebsiteDocsCard title="Invalid Icon" icon="not-an-icon">
          Still renders cleanly.
        </WebsiteDocsCard>
      </DocsCardGrid>,
    );

    expect(screen.getByRole('heading', { level: 3, name: 'Quick Start' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'No Icon' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Invalid Icon' })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-card-icon]').length).toBe(1);
    expect(container.querySelector('[data-card-icon="rocket"]')).not.toBeNull();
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

    const steps = container.querySelector('.rubric-steps');

    expect(steps).not.toBeNull();
    expect(steps?.querySelectorAll('ol > li').length).toBe(2);
  });

  it('renders interactive Rubric DocsTabs and keeps panels mounted with mobile-safe wrapping via MDX_COMPONENTS', () => {
    const TabsComponent = MDX_COMPONENTS['Tabs'] as typeof DocsTabs;
    const { container } = render(
      <TabsComponent
        items={[
          { value: 'antigravity', label: 'Antigravity' },
          { value: 'claude-code', label: 'Claude Code' },
        ]}
      >
        <DocsTabItem value="antigravity">Install with agy</DocsTabItem>
        <DocsTabItem value="claude-code">Install with Claude</DocsTabItem>
      </TabsComponent>,
    );

    const tabsRoot = container.querySelector('[data-slot="docs-tabs"]');

    expect(tabsRoot?.className).toContain('[&_[data-slot=tabs-list]]:flex-wrap');
    expect(screen.getByText('Install with agy')).toBeVisible();
    expect(screen.getByText('Install with Claude')).not.toBeVisible();
    expect(screen.getByText('Install with Claude')).toBeInTheDocument();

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
    expect(container.textContent).toContain(String(UPSTREAM_INQUEST_EXTENSION.rules.length));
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
    expect(
      screen.getByRole('region', { name: 'example.ts code block' }).getAttribute('tabindex'),
    ).toBe('0');
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeInTheDocument();
  });

  it('exports all 10 MDX components plus pre and table overrides in MDX_COMPONENTS', () => {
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
