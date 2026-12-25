import { describe, expect, it } from 'vite-plus/test';
import { EDGE_REDIRECT_RULES, resolveRedirect, SAME_HOST_REDIRECTS } from './redirects';

const EXPECTED_RULE_ORDER = [
  'www-to-apex',
  'docs-en-browser-extension-audit',
  'docs-zh-browser-extension-audit',
  'docs-en-browser-extension',
  'docs-zh-browser-extension',
  'docs-root-llms',
  'docs-product-llms-full',
  'docs-zh-root',
  'docs-zh-catchall',
  'docs-en-catchall',
] as const;

describe('EDGE_REDIRECT_RULES (Layer 1 Free-plan rules)', () => {
  it('defines exactly 10 ordered Free-plan rules without regex_replace', () => {
    expect(EDGE_REDIRECT_RULES).toHaveLength(10);
    expect(EDGE_REDIRECT_RULES.map((rule) => rule.id)).toEqual(EXPECTED_RULE_ORDER);

    for (const rule of EDGE_REDIRECT_RULES) {
      expect(rule.statusCode).toBe(301);
      expect(rule.preserveQueryString).toBe(true);
      expect(rule.expression).not.toContain('regex_replace');
      expect(rule.targetExpression).not.toContain('regex_replace');
      expect(rule.expression).not.toContain('matches');
    }

    const byId = new Map(EDGE_REDIRECT_RULES.map((rule) => [rule.id, rule]));

    expect(byId.get('docs-en-browser-extension')?.targetExpression).toContain(
      'substring(http.request.uri.path, 18)',
    );
    expect(byId.get('docs-zh-browser-extension')?.targetExpression).toContain(
      'substring(http.request.uri.path, 24)',
    );
    expect(byId.get('docs-zh-catchall')?.targetExpression).toContain(
      'substring(http.request.uri.path, 6)',
    );
  });

  it('defines all 12 same-host Layer 2 redirects', () => {
    expect(SAME_HOST_REDIRECTS).toHaveLength(12);

    for (const rule of SAME_HOST_REDIRECTS) {
      expect(rule.status).toBe(301);
    }
  });
});

describe('resolveRedirect', () => {
  it('redirects www.judexlabs.com to apex judexlabs.com preserving path and query', () => {
    expect(resolveRedirect(new URL('https://www.judexlabs.com/'))).toEqual({
      location: 'https://judexlabs.com/',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://www.judexlabs.com/inquest?tab=probe'))).toEqual({
      location: 'https://judexlabs.com/inquest?tab=probe',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://www.judexlabs.com/inquest/'))).toEqual({
      location: 'https://judexlabs.com/inquest',
      status: 301,
    });
  });

  it('redirects docs.judexlabs.com URLs to judexlabs.com/docs and /zh-cn/docs', () => {
    expect(resolveRedirect(new URL('https://docs.judexlabs.com/'))).toEqual({
      location: 'https://judexlabs.com/docs',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://docs.judexlabs.com/remand/rules/'))).toEqual({
      location: 'https://judexlabs.com/docs/remand/rules',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://docs.judexlabs.com/zh-cn'))).toEqual({
      location: 'https://judexlabs.com/zh-cn/docs',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://docs.judexlabs.com/zh-cn/'))).toEqual({
      location: 'https://judexlabs.com/zh-cn/docs',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://docs.judexlabs.com/zh-cn/inquest/rules'))).toEqual({
      location: 'https://judexlabs.com/zh-cn/docs/inquest/rules',
      status: 301,
    });

    expect(
      resolveRedirect(new URL('https://docs.judexlabs.com/browser-extension/workflows/inquest')),
    ).toEqual({
      location: 'https://judexlabs.com/docs/inquest/workflows/audit',
      status: 301,
    });

    expect(
      resolveRedirect(
        new URL('https://docs.judexlabs.com/zh-cn/browser-extension/workflows/inquest'),
      ),
    ).toEqual({
      location: 'https://judexlabs.com/zh-cn/docs/inquest/workflows/audit',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://docs.judexlabs.com/browser-extension'))).toEqual({
      location: 'https://judexlabs.com/docs/inquest',
      status: 301,
    });

    expect(
      resolveRedirect(new URL('https://docs.judexlabs.com/zh-cn/browser-extension/quick-start')),
    ).toEqual({
      location: 'https://judexlabs.com/zh-cn/docs/inquest/quick-start',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://docs.judexlabs.com/llms.txt'))).toEqual({
      location: 'https://judexlabs.com/llms.txt',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://docs.judexlabs.com/llms-full.txt'))).toEqual({
      location: 'https://judexlabs.com/llms-full.txt',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://docs.judexlabs.com/inquest/llms-full.txt'))).toEqual({
      location: 'https://judexlabs.com/docs/inquest/llms-full.txt',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://docs.judexlabs.com/remand/llms-full.txt'))).toEqual({
      location: 'https://judexlabs.com/docs/remand/llms-full.txt',
      status: 301,
    });
  });

  it('redirects same-host legacy paths and trailing slashes with 301', () => {
    expect(resolveRedirect(new URL('https://judexlabs.com/privacy/browser-extension'))).toEqual({
      location: 'https://judexlabs.com/privacy/inquest',
      status: 301,
    });

    expect(
      resolveRedirect(new URL('https://judexlabs.com/zh-cn/privacy/browser-extension')),
    ).toEqual({
      location: 'https://judexlabs.com/zh-cn/privacy/inquest',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://judexlabs.com/docs/zh-cn'))).toEqual({
      location: 'https://judexlabs.com/zh-cn/docs',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://judexlabs.com/docs/zh-cn/inquest/rules'))).toEqual({
      location: 'https://judexlabs.com/zh-cn/docs/inquest/rules',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://judexlabs.com/inquest/llms-full.txt'))).toEqual({
      location: 'https://judexlabs.com/docs/inquest/llms-full.txt',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://judexlabs.com/remand/llms-full.txt'))).toEqual({
      location: 'https://judexlabs.com/docs/remand/llms-full.txt',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://judexlabs.com/browser-extension'))).toEqual({
      location: 'https://judexlabs.com/docs/inquest',
      status: 301,
    });

    expect(
      resolveRedirect(new URL('https://judexlabs.com/browser-extension/workflows/inquest')),
    ).toEqual({
      location: 'https://judexlabs.com/docs/inquest/workflows/audit',
      status: 301,
    });

    expect(
      resolveRedirect(new URL('https://judexlabs.com/zh-cn/browser-extension/installation')),
    ).toEqual({
      location: 'https://judexlabs.com/zh-cn/docs/inquest/installation',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://judexlabs.com/inquest/'))).toEqual({
      location: 'https://judexlabs.com/inquest',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://judexlabs.com/zh-cn/?lang=zh'))).toEqual({
      location: 'https://judexlabs.com/zh-cn?lang=zh',
      status: 301,
    });
  });

  it('returns null for canonical slashless URLs on apex judexlabs.com', () => {
    expect(resolveRedirect(new URL('https://judexlabs.com/'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/inquest'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/zh-cn/docs/remand'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/llms.txt'))).toBeNull();
  });
});
