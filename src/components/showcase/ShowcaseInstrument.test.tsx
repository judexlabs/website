import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { RULE_ITEMS } from '@/data/rules';
import { SHOWCASE_DEFECTS, THEME_PRESETS } from './fixtures';
import { ShowcaseInstrument } from './ShowcaseInstrument';

afterEach(() => {
  cleanup();
});

describe('ShowcaseInstrument', () => {
  it('fixture severities match canonical RULE_ITEMS', () => {
    expect(SHOWCASE_DEFECTS).toHaveLength(4);

    let vetoCount = 0;
    let warnCount = 0;

    for (const defect of SHOWCASE_DEFECTS) {
      const canonical = RULE_ITEMS.find((rule) => rule.id === defect.id);

      expect(canonical).toBeDefined();
      expect(defect.severity).toBe(canonical?.severity);
      expect(defect.standardUrl).toBe(canonical?.standards[0]?.url);

      if (defect.severity === 'veto') {
        vetoCount += 1;
      } else {
        warnCount += 1;
      }
    }

    expect(vetoCount).toBe(3);
    expect(warnCount).toBe(1);
  });

  it('defaults to 01 Inquest with completed verdict and contained viewport', () => {
    render(<ShowcaseInstrument prefersReducedMotion={true} />);

    expect(screen.getByRole('tab', { name: '01 Inquest' }).getAttribute('aria-selected')).toBe(
      'true',
    );

    expect(screen.getByText('localhost:3000/checkout')).toBeTruthy();

    expect(screen.getByText('1280×800')).toBeTruthy();

    expect(screen.getByText(/3 VETO/)).toBeTruthy();
    expect(screen.getByText(/1 WARN/)).toBeTruthy();
    expect(screen.getByText(/11ms/)).toBeTruthy();
    expect(screen.getByText(/22 rules/)).toBeTruthy();

    for (const badge of ['#1', '#2', '#3', '#4']) {
      expect(screen.getAllByText(badge).length).toBeGreaterThanOrEqual(1);
    }

    const viewport = screen.getByTestId('mock-checkout-viewport');

    expect(viewport.className).toContain('overflow-hidden');
    expect(viewport.getAttribute('data-fixed')).toBe('false');
  });

  it('Inquest Clear hides overlays and Re-run restores them immediately under reduced motion', () => {
    render(<ShowcaseInstrument prefersReducedMotion={true} />);

    const viewport = screen.getByTestId('mock-checkout-viewport');

    expect(within(viewport).getAllByTestId(/^defect-overlay-/)).toHaveLength(4);

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(within(viewport).queryAllByTestId(/^defect-overlay-/)).toHaveLength(0);

    fireEvent.click(screen.getByRole('button', { name: 'Run Inquest' }));

    expect(within(viewport).getAllByTestId(/^defect-overlay-/)).toHaveLength(4);
    expect(screen.getByTestId('inquest-verdict').textContent).toContain('3 VETO · 1 WARN');
  });

  it('Inquest clicking a finding focuses its corresponding target overlay', () => {
    render(<ShowcaseInstrument prefersReducedMotion={true} />);

    const panel = screen.getByRole('complementary', { name: 'Inquest findings panel' });

    const findingButton = within(panel).getByRole('button', {
      name: /layout\/silent-text-clipping/,
    });

    fireEvent.click(findingButton);

    const focusedOverlay = screen.getByTestId('defect-overlay-clipping');

    expect(focusedOverlay.getAttribute('data-focused')).toBe('true');

    const otherOverlay = screen.getByTestId('defect-overlay-overflow');

    expect(otherOverlay.getAttribute('data-focused')).toBe('false');

    const standardLink = screen.getByRole('link', { name: /CSS Overflow 3/ });

    expect(standardLink.getAttribute('href')).toBe(
      'https://www.w3.org/TR/css-overflow-3/#overflow-properties',
    );

    expect(standardLink.textContent).toContain('(opens in a new tab)');
    expect(screen.getByTestId('inquest-verdict').getAttribute('aria-live')).toBe('polite');
  });

  it('02 Probe pins target on click and displays box model and spacing diagnostics', () => {
    render(<ShowcaseInstrument initialMode="probe" prefersReducedMotion={true} />);

    const taxTarget = screen.getByTestId('probe-target-probe-tax-note');

    expect(taxTarget.querySelector('h1,h2,h3,h4,h5,h6,p,div,aside,section')).toBeNull();

    fireEvent.click(taxTarget);

    expect(taxTarget.getAttribute('aria-pressed')).toBe('true');
    expect(taxTarget.getAttribute('data-pinned')).toBe('true');

    const sidePanel = screen.getByTestId('probe-side-panel');

    expect(within(sidePanel).getByText('Box model')).toBeTruthy();
    expect(within(sidePanel).getByText('Spacing')).toBeTruthy();
    expect(within(sidePanel).getByText('Typography')).toBeTruthy();
    expect(within(sidePanel).getByText('Contrast')).toBeTruthy();
    expect(within(sidePanel).getByText(/2\.85:1 · WARN/)).toBeTruthy();
    expect(within(sidePanel).getByText(/\b12px\b/)).toBeTruthy();
    expect(within(sidePanel).getByText(/\b16px\b/)).toBeTruthy();

    fireEvent.click(screen.getByTestId('probe-target-probe-heading'));

    expect(within(sidePanel).getByText(/16\.01:1 · AAA/)).toBeTruthy();

    fireEvent.click(screen.getByTestId('probe-target-probe-email'));

    expect(within(sidePanel).getByText(/14\.72:1 · AAA/)).toBeTruthy();

    fireEvent.click(screen.getByTestId('probe-target-probe-cta'));

    expect(within(sidePanel).getByText(/5\.30:1 · AA/)).toBeTruthy();

    fireEvent.click(screen.getByTestId('probe-target-probe-summary'));

    expect(within(sidePanel).getByText(/6\.55:1 · AA/)).toBeTruthy();
  });

  it('03 Theme switches presets, toggles Compare Original, and exposes :root CSS', () => {
    render(<ShowcaseInstrument initialMode="theme" prefersReducedMotion={true} />);

    const paperPreset = THEME_PRESETS.find((preset) => preset.id === 'editorial-paper');
    const defaultPreset = THEME_PRESETS.find((preset) => preset.id === 'obsidian-meridian');

    expect(paperPreset).toBeDefined();
    expect(defaultPreset).toBeDefined();

    const viewport = screen.getByTestId('mock-checkout-viewport');

    expect(viewport.getAttribute('data-theme-preset')).toBe('obsidian-meridian');

    fireEvent.click(screen.getByRole('button', { name: /Editorial Paper/ }));

    expect(viewport.getAttribute('data-theme-preset')).toBe('editorial-paper');
    expect(viewport.getAttribute('data-comparing-original')).toBe('false');
    expect(viewport.style.getPropertyValue('--mc-bg')).toBe(paperPreset?.cssVars['--mc-bg']);

    const cssPreview = screen.getByTestId('theme-root-css');

    expect(cssPreview.textContent).toContain(':root {');
    expect(cssPreview.textContent).toContain('--mc-bg: #F6F3EC;');

    fireEvent.click(screen.getByRole('button', { name: 'Compare Original' }));

    expect(viewport.getAttribute('data-comparing-original')).toBe('true');
    expect(viewport.getAttribute('data-theme-preset')).toBe('obsidian-meridian');
    expect(viewport.style.getPropertyValue('--mc-bg')).toBe(defaultPreset?.cssVars['--mc-bg']);
  });

  it('04 MCP Loop steps through inspect, patch, and verified 0 VETO state', () => {
    render(<ShowcaseInstrument initialMode="mcp" prefersReducedMotion={true} />);

    const viewport = screen.getByTestId('mock-checkout-viewport');

    expect(viewport.getAttribute('data-fixed')).toBe('false');
    expect(screen.getByText(/inquest_list_tabs/)).toBeTruthy();
    expect(screen.getByText(/3 VETO · 1 WARN · 11ms · 22 rules/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /02 Patch/ }));

    expect(viewport.getAttribute('data-fixed')).toBe('false');
    expect(screen.getByText(/4 rules patched/)).toBeTruthy();

    const verifyButton = screen.getByRole('button', { name: /03 Verify/ });

    fireEvent.click(verifyButton);

    expect(viewport.getAttribute('data-fixed')).toBe('true');

    const verdict = screen.getByTestId('mcp-verdict');

    expect(verdict.getAttribute('aria-live')).toBe('polite');
    expect(verdict.textContent).toBe('0 VETO · 0 WARN · VERIFIED');
    expect(verdict.className).toContain('text-emerald-700');

    const activeBadge = within(verifyButton).getByText('active');

    expect(activeBadge.className).toContain('text-foreground');
    expect(activeBadge.className).not.toContain('text-emerald-');
    expect(screen.getByText(/inquest_run\(\{ showOverlay: false \}\)/)).toBeTruthy();
    expect(within(viewport).queryAllByTestId(/^defect-overlay-/)).toHaveLength(0);
  });

  it('Inquest focusing a finding during an active scan cancels scanning immediately', () => {
    render(<ShowcaseInstrument prefersReducedMotion={false} />);

    fireEvent.click(screen.getByRole('button', { name: 'Run Inquest' }));

    expect(screen.getByTestId('inquest-verdict').textContent).toContain('Scanning 22 rules');

    const panel = screen.getByRole('complementary', { name: 'Inquest findings panel' });

    const findingButton = within(panel).getByRole('button', {
      name: /layout\/silent-text-clipping/,
    });

    fireEvent.click(findingButton);

    expect(screen.getByTestId('inquest-verdict').textContent).toContain('3 VETO · 1 WARN');
    expect(screen.queryByTestId('inquest-scan-line')).toBeNull();
    expect(screen.getByTestId('defect-overlay-clipping').getAttribute('data-focused')).toBe('true');
  });

  it('04 MCP Loop defers VERIFIED verdict while scan is active', () => {
    render(<ShowcaseInstrument initialMode="mcp" prefersReducedMotion={false} />);

    const verifyButton = screen.getByRole('button', { name: /03 Verify/ });

    fireEvent.click(verifyButton);

    const scanContainer = screen.getByTestId('inquest-scan-line');

    expect(scanContainer.className).toContain('inset-0');
    expect(scanContainer.className).toContain('overflow-hidden');
    expect(scanContainer.firstElementChild?.className).toContain('judex-scan-beam');
    expect(scanContainer.firstElementChild?.className).toContain('border-b-2');

    const activeBadge = within(verifyButton).getByText('active');

    expect(activeBadge.className).toContain('text-muted-foreground');
    expect(activeBadge.className).not.toContain('text-emerald-');
    expect(screen.getByTestId('mcp-verdict').textContent).toBe('Scanning 22 rules…');
    expect(screen.queryByText(/0 VETO · 0 WARN · VERIFIED/)).toBeNull();
  });

  it('locks in-viewport defect overlays and scan line to dark-viewport high-contrast colors', () => {
    render(<ShowcaseInstrument prefersReducedMotion={false} />);

    const instrument = screen.getByTestId('showcase-instrument');

    expect(instrument.className).toContain('rounded-xl');
    expect(instrument.innerHTML).not.toContain('border-t border-l');
    expect(instrument.innerHTML).not.toContain('border-r border-b');

    const viewport = screen.getByTestId('mock-checkout-viewport');

    expect(viewport.style.colorScheme).toBe('dark');

    const overflowOverlay = screen.getByTestId('defect-overlay-overflow');
    const contrastOverlay = screen.getByTestId('defect-overlay-contrast');

    expect(overflowOverlay.className).toContain('border-[#ea5444]');
    expect(overflowOverlay.className).not.toContain('border-vermilion');
    expect(contrastOverlay.className).toContain('border-[#e5a93c]');
    expect(contrastOverlay.className).not.toContain('border-warn');

    fireEvent.click(screen.getByRole('button', { name: 'Run Inquest' }));

    const scanBeam = screen.getByTestId('inquest-scan-line').firstElementChild;

    expect(scanBeam?.className).toContain('border-[#ea5444]');
  });

  it('updates mock viewport colorScheme to light when previewing Editorial Paper preset', () => {
    render(<ShowcaseInstrument initialMode="theme" prefersReducedMotion={true} />);

    const viewport = screen.getByTestId('mock-checkout-viewport');

    expect(viewport.style.colorScheme).toBe('dark');

    fireEvent.click(screen.getByRole('button', { name: /Editorial Paper/ }));

    expect(viewport.style.colorScheme).toBe('light');
  });

  it('uses mobile-wrapping Base UI TabsList and switches all 4 modes in ZH-CN', () => {
    render(<ShowcaseInstrument locale="zh-cn" prefersReducedMotion={true} />);

    const tabList = screen.getByRole('tablist', { name: 'Inquest 扩展模式' });

    expect(tabList.className.split(/\s+/)).not.toContain('h-8');
    expect(tabList.className).toContain('group-data-horizontal/tabs:h-auto');
    expect(tabList.className).toContain('flex-wrap');

    const inquestTab = screen.getByRole('tab', { name: '01 审计' });
    const probeTab = screen.getByRole('tab', { name: '02 探针' });
    const themeTab = screen.getByRole('tab', { name: '03 主题' });
    const mcpTab = screen.getByRole('tab', { name: '04 MCP 闭环' });

    for (const tab of [inquestTab, probeTab, themeTab, mcpTab]) {
      expect(tab.className.split(/\s+/)).toContain('h-7');
    }

    expect(inquestTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByTestId('inquest-verdict').textContent).toContain('3 个阻断 · 1 个警告');

    fireEvent.click(probeTab);
    expect(probeTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByTestId('probe-side-panel').textContent).toContain('盒模型');

    fireEvent.click(themeTab);
    expect(themeTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('button', { name: '对比原始样式' })).toBeTruthy();

    fireEvent.click(mcpTab);
    expect(mcpTab.getAttribute('aria-selected')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: /03 验证/ }));
    expect(screen.getByTestId('mcp-verdict').textContent).toBe('0 阻断 · 0 警告 · 已验证');
  });
});
