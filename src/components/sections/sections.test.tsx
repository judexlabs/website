import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { SITE_CONFIG } from '@/config/site';
import { HARNESS_INSTALL_TABS, UNIVERSAL_INSTALL_PROMPT } from '@/data/harness-install';
import { REMAND_INSTALL_TABS } from '@/data/remand-install';
import { RULE_ITEMS } from '@/data/rules';
import { getRuleGroups } from '@/lib/rule-groups';
import { HarnessInstaller } from './HarnessInstaller';
import { RemandInstaller } from './RemandInstaller';

afterEach(() => {
  cleanup();
});

describe('getRuleGroups', () => {
  it('groups all 22 canonical rules in order with matching severities and docs links', () => {
    const groups = getRuleGroups();

    expect(groups.map((group) => group.id)).toEqual([
      'hard-defects',
      'visual-order',
      'interaction-craft',
      'design-drift',
      'slop',
    ]);

    expect(groups.map((group) => group.rules.length)).toEqual([4, 6, 4, 4, 4]);
    expect(groups.map((group) => group.severity)).toEqual(['veto', 'warn', 'warn', 'warn', 'warn']);

    const groupedIds = groups.flatMap((group) => group.rules.map((rule) => rule.id));

    expect(new Set(groupedIds).size).toBe(22);
    expect(new Set(groupedIds)).toEqual(new Set(RULE_ITEMS.map((rule) => rule.id)));

    for (const group of groups) {
      expect(group.docsUrl).toBe(SITE_CONFIG.docsRuleGroupUrls[group.id]);
    }
  });
});

describe('HarnessInstaller', () => {
  it('HarnessInstaller shows universal prompt, switches all 5 harness tabs, and hides unpublished fallback notice when published', () => {
    render(<HarnessInstaller />);

    expect(screen.getByText(UNIVERSAL_INSTALL_PROMPT)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Copy prompt' })).toBeTruthy();
    expect(screen.getByText(/127\.0\.0\.1/)).toBeTruthy();
    expect(screen.getByText(/auto-paired via/)).toBeTruthy();
    expect(screen.getByText(/~\/\.inquest\/mcp-bridge\.json/)).toBeTruthy();

    for (const tab of HARNESS_INSTALL_TABS) {
      const trigger = screen.getByRole('tab', { name: tab.label });

      fireEvent.click(trigger);

      expect(trigger.getAttribute('aria-selected')).toBe('true');

      const panel = screen.getByRole('tabpanel', { name: tab.label });

      const commandRegion = within(panel).getByRole('region', {
        name: `${tab.label} install command`,
      });

      expect(commandRegion.tabIndex).toBe(0);
      expect(commandRegion.textContent).toContain(tab.command);
    }

    const otherTab = HARNESS_INSTALL_TABS.find((tab) => tab.id === 'other');

    expect(otherTab?.secondaryCommand).toBeTruthy();
    expect(otherTab?.configSnippet).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: 'Other Harnesses' }));

    const otherPanel = screen.getByRole('tabpanel', { name: 'Other Harnesses' });

    const secondaryRegion = within(otherPanel).getByRole('region', {
      name: 'Other Harnesses secondary install command',
    });

    const configRegion = within(otherPanel).getByRole('region', {
      name: 'Other Harnesses MCP configuration',
    });

    expect(secondaryRegion.tabIndex).toBe(0);
    expect(secondaryRegion.textContent).toContain(otherTab?.secondaryCommand ?? '');
    expect(configRegion.tabIndex).toBe(0);
    expect(configRegion.textContent).toContain(otherTab?.configSnippet ?? '');

    expect(screen.queryByRole('complementary', { name: 'Pre-release npm status' })).toBeNull();
  });

  it('renders pre-release fallback notice when packageStatus is unpublished', () => {
    render(<HarnessInstaller packageStatus="unpublished" />);

    const fallbackLink = screen.getByRole('link', {
      name: /INSTALL\.md/,
    });

    expect(fallbackLink.getAttribute('href')).toBe(SITE_CONFIG.mcpInstallFallbackUrl);

    expect(fallbackLink.getAttribute('href')).toContain(
      'INSTALL.md#4-pre-release--local-checkout-fallback-contributors',
    );
  });
});

describe('RemandInstaller', () => {
  it('switches all 4 Remand install tabs with focusable command regions and copy controls', () => {
    render(<RemandInstaller />);

    for (const tab of REMAND_INSTALL_TABS) {
      const trigger = screen.getByRole('tab', { name: tab.label });

      fireEvent.click(trigger);

      expect(trigger.getAttribute('aria-selected')).toBe('true');

      const panel = screen.getByRole('tabpanel', { name: tab.label });

      const commandRegion = within(panel).getByRole('region', {
        name: `${tab.label} install command`,
      });

      expect(commandRegion.tabIndex).toBe(0);
      expect(commandRegion.textContent).toContain(tab.command);

      const secondaryRegion = within(panel).getByRole('region', {
        name: `${tab.label} secondary command`,
      });

      expect(secondaryRegion.tabIndex).toBe(0);
      expect(secondaryRegion.textContent).toContain(tab.secondaryCommand ?? '');

      expect(within(panel).getByRole('button', { name: 'Copy command' })).toBeTruthy();
    }

    expect(screen.getByRole('link', { name: /docs\.judexlabs\.com\/remand/ })).toBeTruthy();
  });
});
