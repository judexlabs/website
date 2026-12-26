import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { STATIC_LIVE_VERSIONS } from '@/lib/live-versions';
import { useLiveVersions, VersionsProvider } from './versions-provider';

afterEach(() => {
  cleanup();
});

function VersionProbe() {
  const versions = useLiveVersions();

  return (
    <>
      <span data-testid="remand-cli">{versions.remand.cli}</span>
      <span data-testid="remand-lint">{versions.remand.lint}</span>
      <span data-testid="inquest-mcp">{versions.inquest.mcp}</span>
    </>
  );
}

describe('VersionsProvider', () => {
  it('renders static fallback initially and updates consumers after live fetch resolves', async () => {
    let resolveResponse!: (value: Response) => void;
    const responsePromise = new Promise<Response>((resolve) => {
      resolveResponse = resolve;
    });

    const fakeFetcher: typeof fetch = () => responsePromise;

    render(
      <VersionsProvider fetcher={fakeFetcher}>
        <VersionProbe />
      </VersionsProvider>,
    );

    expect(screen.getByTestId('remand-cli').textContent).toBe(STATIC_LIVE_VERSIONS.remand.cli);
    expect(screen.getByTestId('remand-lint').textContent).toBe(STATIC_LIVE_VERSIONS.remand.lint);
    expect(screen.getByTestId('inquest-mcp').textContent).toBe(STATIC_LIVE_VERSIONS.inquest.mcp);

    await act(async () => {
      resolveResponse(
        new Response(
          JSON.stringify({
            source: 'live',
            versions: {
              remand: { cli: '0.9.1', lint: '0.4.0' },
              inquest: { mcp: '1.3.0' },
            },
          }),
          {
            status: 200,
            headers: { 'content-type': 'application/json' },
          },
        ),
      );
      await responsePromise;
    });

    expect(screen.getByTestId('remand-cli').textContent).toBe('0.9.1');
    expect(screen.getByTestId('remand-lint').textContent).toBe('0.4.0');
    expect(screen.getByTestId('inquest-mcp').textContent).toBe('1.3.0');
  });

  it('keeps static fallback versions when payload is invalid', async () => {
    const fakeFetcher: typeof fetch = async () =>
      new Response(JSON.stringify({ source: 'live', versions: { remand: { cli: 'bad' } } }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });

    await act(async () => {
      render(
        <VersionsProvider fetcher={fakeFetcher}>
          <VersionProbe />
        </VersionsProvider>,
      );
    });

    expect(screen.getByTestId('remand-cli').textContent).toBe(STATIC_LIVE_VERSIONS.remand.cli);
  });
});
