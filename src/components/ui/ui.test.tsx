import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { Button } from './button';
import { CopyButton } from './copy-button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';

afterEach(() => {
  cleanup();
});

describe('Button', () => {
  it('Button renders dual-theme rounded-lg variants via @hamur/ui-react', () => {
    render(
      <div>
        <Button variant="primary">Primary</Button>
        <Button variant="vermilion" size="sm">
          Run Inquest
        </Button>
      </div>,
    );

    const primary = screen.getByRole('button', { name: 'Primary' });
    const vermilion = screen.getByRole('button', { name: 'Run Inquest' });

    expect(primary.className).toContain('rounded-lg');
    expect(vermilion.className).toContain('bg-accent-solid');
    expect(vermilion.className).toContain('text-canvas');
    expect(vermilion.className).not.toContain('bg-vermilion');
  });
});

describe('CopyButton', () => {
  it('CopyButton copies text and transitions to copied label', async () => {
    const copied: string[] = [];

    const writeText = async (value: string) => {
      copied.push(value);
    };

    render(
      <CopyButton
        text="npx -y @judexlabs/browser-extension-mcp"
        label="Copy command"
        copiedLabel="Copied"
        writeText={writeText}
      />,
    );

    const button = screen.getByRole('button', { name: 'Copy command' });
    const status = screen.getByRole('status');

    expect(button.className).toContain('rounded-lg');
    expect(button.contains(status)).toBe(false);
    expect(status.className).toContain('absolute');
    expect(status.className).toContain('top-full');
    expect(status.className).toContain('right-0');
    expect(status.className).toContain('mt-1.5');
    expect(button.parentElement?.className).toContain('relative');

    fireEvent.click(button);

    await waitFor(() => {
      expect(copied).toEqual(['npx -y @judexlabs/browser-extension-mcp']);
      expect(status.textContent?.trim()).toBe('Copied');
      expect(status.className).toContain('text-ink');
      expect(status.className).not.toContain('text-pass');
    });

    expect((button as HTMLButtonElement).disabled).toBe(false);
  });

  it('CopyButton surfaces fallback error feedback when clipboard rejects', async () => {
    let attempts = 0;

    const writeText = async () => {
      attempts += 1;

      throw new Error('Clipboard permission denied');
    };

    render(
      <CopyButton
        text="https://judexlabs.com"
        label="Copy URL"
        errorLabel="Copy failed"
        writeText={writeText}
      />,
    );

    const button = screen.getByRole('button', { name: 'Copy URL' });
    const status = screen.getByRole('status');

    fireEvent.click(button);

    await waitFor(() => {
      expect(attempts).toBe(1);
      expect(status.textContent?.trim()).toBe('Copy failed');
      expect(status.className).toContain('text-accent-ink');
    });

    expect((button as HTMLButtonElement).disabled).toBe(false);

    fireEvent.click(button);

    await waitFor(() => {
      expect(attempts).toBe(2);
    });
  });
});

describe('Tabs', () => {
  it('Tabs switches panels via click and keyboard arrows', async () => {
    render(
      <Tabs defaultValue="inquest">
        <TabsList aria-label="Inspection modes">
          <TabsTrigger value="inquest">01 Inquest</TabsTrigger>
          <TabsTrigger value="probe">02 Probe</TabsTrigger>
          <TabsTrigger value="theme">03 Theme</TabsTrigger>
        </TabsList>
        <TabsContent value="inquest">Inquest panel content</TabsContent>
        <TabsContent value="probe">Probe panel content</TabsContent>
        <TabsContent value="theme">Theme panel content</TabsContent>
      </Tabs>,
    );

    const tablist = screen.getByRole('tablist', { name: 'Inspection modes' });

    expect(tablist).toBeTruthy();

    const inquestTab = screen.getByRole('tab', { name: '01 Inquest' });
    const probeTab = screen.getByRole('tab', { name: '02 Probe' });
    const themeTab = screen.getByRole('tab', { name: '03 Theme' });

    expect(inquestTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('Inquest panel content')).toBeTruthy();
    expect(screen.queryByText('Probe panel content')).toBeNull();

    fireEvent.click(probeTab);

    expect(probeTab.getAttribute('aria-selected')).toBe('true');
    expect(inquestTab.getAttribute('aria-selected')).toBe('false');
    expect(screen.getByText('Probe panel content')).toBeTruthy();
    expect(screen.queryByText('Inquest panel content')).toBeNull();

    probeTab.focus();

    fireEvent.keyDown(probeTab, { key: 'ArrowRight' });

    await waitFor(() => {
      expect(themeTab.getAttribute('aria-selected')).toBe('true');
      expect(screen.getByText('Theme panel content')).toBeTruthy();
      expect(screen.queryByText('Probe panel content')).toBeNull();
    });

    fireEvent.keyDown(themeTab, { key: 'ArrowLeft' });

    await waitFor(() => {
      expect(probeTab.getAttribute('aria-selected')).toBe('true');
      expect(screen.getByText('Probe panel content')).toBeTruthy();
    });
  });
});
