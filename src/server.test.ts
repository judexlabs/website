import { describe, expect, it } from 'vite-plus/test';
import server, { SECURITY_HEADERS, applySecurityHeaders } from '@/server';

describe('SECURITY_HEADERS', () => {
  it('defines the three org-standard security headers', () => {
    expect(SECURITY_HEADERS).toEqual([
      ['x-content-type-options', 'nosniff'],
      ['referrer-policy', 'strict-origin-when-cross-origin'],
      ['x-frame-options', 'DENY'],
    ]);
  });
});

describe('applySecurityHeaders', () => {
  it('adds default security headers while preserving status and body', async () => {
    const response = new Response('ok', {
      status: 201,
      statusText: 'Created',
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });

    const secured = applySecurityHeaders(response);

    expect(secured.status).toBe(201);
    expect(secured.statusText).toBe('Created');
    expect(secured.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    expect(secured.headers.get('x-content-type-options')).toBe('nosniff');
    expect(secured.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(secured.headers.get('x-frame-options')).toBe('DENY');
    expect(await secured.text()).toBe('ok');
  });

  it('does not overwrite security headers that are already present', () => {
    const response = new Response('locked', {
      headers: {
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'no-referrer',
      },
    });

    const secured = applySecurityHeaders(response);

    expect(secured.headers.get('x-content-type-options')).toBe('nosniff');
    expect(secured.headers.get('referrer-policy')).toBe('no-referrer');
    expect(secured.headers.get('x-frame-options')).toBe('SAMEORIGIN');
  });
});

describe('server.fetch redirect fallback', () => {
  it('returns 301 with security headers for www and trailing-slash redirects before invoking TanStack handler', async () => {
    const wwwResponse = await server.fetch(new Request('https://www.judexlabs.com/docs?tab=1'));

    expect(wwwResponse.status).toBe(301);
    expect(wwwResponse.headers.get('location')).toBe('https://judexlabs.com/docs?tab=1');
    expect(wwwResponse.headers.get('x-content-type-options')).toBe('nosniff');
    expect(wwwResponse.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(wwwResponse.headers.get('x-frame-options')).toBe('DENY');

    const slashResponse = await server.fetch(new Request('https://judexlabs.com/privacy/'));

    expect(slashResponse.status).toBe(301);
    expect(slashResponse.headers.get('location')).toBe('https://judexlabs.com/privacy');
    expect(slashResponse.headers.get('x-content-type-options')).toBe('nosniff');
    expect(slashResponse.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(slashResponse.headers.get('x-frame-options')).toBe('DENY');
  });

  it('routes /api/versions through the Worker with security headers', async () => {
    const response = await server.fetch(
      new Request('https://judexlabs.com/api/versions', { method: 'POST' }),
    );

    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('GET, HEAD');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(response.headers.get('x-frame-options')).toBe('DENY');
  });
});
