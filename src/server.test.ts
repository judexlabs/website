import { describe, expect, it } from 'vite-plus/test';
import { SECURITY_HEADERS, applySecurityHeaders } from '@/server';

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
