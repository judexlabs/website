import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { SITE_CONFIG } from '@/config/site';
import { HARNESS_INSTALL_TABS, UNIVERSAL_INSTALL_PROMPT } from '@/data/harness-install';
import { RULE_ITEMS } from '@/data/rules';
import { HarnessInstaller } from './HarnessInstaller';
import { RulesMatrix } from './RulesMatrix';

afterEach(() => {
  cleanup();
});

describe('RulesMatrix', () => {
  it('RulesMatrix renders all 14 rules by default and filters by group', () => {
    const { container } = render(<RulesMatrix />);

    const list = screen.getByRole('list', { name: 'Deterministic UI rules' });

    expect(within(list).getAllByRole('listitem')).toHaveLength(14);
    expect(container.querySelectorAll('[data-rule-id]')).toHaveLength(14);

    for (const rule of RULE_ITEMS) {
      expect(screen.getByText(rule.id)).toBeTruthy();
    }

    fireEvent.click(screen.getByRole('button', { name: 'Hard Defects · Veto (4)' }));

    expect(within(list).getAllByRole('listitem')).toHaveLength(4);
    expect(container.querySelectorAll('[data-rule-id]')).toHaveLength(14);

    fireEvent.click(screen.getByRole('button', { name: 'Visual Order · Warn (6)' }));

    const visualRows = within(list).getAllByRole('listitem');

    expect(visualRows).toHaveLength(6);
    expect(visualRows[0]?.className).not.toContain('border-t');
    expect(visualRows[1]?.className).toContain('border-t');
    expect(list.className).not.toContain('divide-y');
    expect(container.querySelectorAll('[data-rule-id]')).toHaveLength(14);

    fireEvent.click(screen.getByRole('button', { name: 'Interaction Craft · Warn (4)' }));

    expect(within(list).getAllByRole('listitem')).toHaveLength(4);
    expect(container.querySelectorAll('[data-rule-id]')).toHaveLength(14);

    fireEvent.click(screen.getByRole('button', { name: 'All (14)' }));

    expect(within(list).getAllByRole('listitem')).toHaveLength(14);
  });
});

describe('HarnessInstaller', () => {
  it('HarnessInstaller shows universal prompt, switches all 5 harness tabs, and renders unpublished fallback notice', () => {
    render(<HarnessInstaller />);

    expect(screen.getByText(UNIVERSAL_INSTALL_PROMPT)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Copy prompt' })).toBeTruthy();
    expect(screen.getByText(/127\.0\.0\.1/)).toBeTruthy();
    expect(screen.getByText(/~\/\.judex\/mcp-bridge\.json/)).toBeTruthy();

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

    const fallbackLink = screen.getByRole('link', {
      name: /INSTALL\.md/,
    });

    expect(fallbackLink.getAttribute('href')).toBe(SITE_CONFIG.mcpInstallFallbackUrl);

    expect(fallbackLink.getAttribute('href')).toContain(
      'INSTALL.md#4-pre-release--local-checkout-fallback-contributors',
    );
  });
});
