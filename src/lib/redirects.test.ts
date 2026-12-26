import { describe, expect, it } from 'vite-plus/test';
import { EDGE_REDIRECT_RULES, resolveRedirect, SAME_HOST_REDIRECTS } from './redirects';

const EXPECTED_RULE_ORDER = [
  'www-to-apex',
  'docs-en-browser-extension-audit',
  'docs-zh-browser-extension-audit',
  'docs-en-browser-extension',
  'docs-zh-browser-extension',
  'docs-root-llms',
  'docs-zh-root',
  'docs-zh-catchall',
  'docs-en-catchall',
] as const;

describe('EDGE_REDIRECT_RULES (Layer 1 Free-plan rules)', () => {
  it('defines exactly 9 ordered Free-plan rules without regex_replace', () => {
    expect(EDGE_REDIRECT_RULES).toHaveLength(9);
    expect(EDGE_REDIRECT_RULES.map((rule) => rule.id)).toEqual(EXPECTED_RULE_ORDER);

    for (const rule of EDGE_REDIRECT_RULES) {
      expect(rule.statusCode).toBe(301);
      expect(rule.preserveQueryString).toBe(true);
      expect(rule.expression).not.toContain('regex_replace');
      expect(rule.targetExpression).not.toContain('regex_replace');
      expect(rule.expression).not.toContain('matches');
    }

    const byId = new Map(EDGE_REDIRECT_RULES.map((rule) => [rule.id, rule]));

    expect(byId.get('docs-en-browser-extension-audit')?.targetExpression).toBe(
      '"https://inquest.judexlabs.com/docs/workflows/audit"',
    );
    expect(byId.get('docs-zh-browser-extension-audit')?.targetExpression).toBe(
      '"https://inquest.judexlabs.com/zh-cn/docs/workflows/audit"',
    );
    expect(byId.get('docs-en-browser-extension')?.targetExpression).toBe(
      'concat("https://inquest.judexlabs.com/docs", substring(http.request.uri.path, 18))',
    );
    expect(byId.get('docs-zh-browser-extension')?.targetExpression).toBe(
      'concat("https://inquest.judexlabs.com/zh-cn/docs", substring(http.request.uri.path, 24))',
    );
    expect(byId.get('docs-zh-catchall')?.targetExpression).toBe(
      'concat("https://judexlabs.com/zh-cn/docs", substring(http.request.uri.path, 6))',
    );
  });

  it('defines all 26 ordered Layer 2 redirects', () => {
    expect(SAME_HOST_REDIRECTS).toHaveLength(26);

    for (const rule of SAME_HOST_REDIRECTS) {
      expect(rule.status).toBe(301);
    }
  });
});

describe('resolveRedirect', () => {
  it('redirects www.judexlabs.com directly to apex or subdomain preserving query', () => {
    expect(resolveRedirect(new URL('https://www.judexlabs.com/'))).toEqual({
      location: 'https://judexlabs.com/',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://www.judexlabs.com/inquest?tab=probe'))).toEqual({
      location: 'https://inquest.judexlabs.com/?tab=probe',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://www.judexlabs.com/docs/remand/rules/?s=1'))).toEqual({
      location: 'https://remand.judexlabs.com/docs/rules?s=1',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://www.judexlabs.com/privacy/'))).toEqual({
      location: 'https://judexlabs.com/privacy',
      status: 301,
    });
  });

  it('redirects docs.judexlabs.com URLs directly to inquest subdomain for browser-extension and portal docs otherwise', () => {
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
      location: 'https://inquest.judexlabs.com/docs/workflows/audit',
      status: 301,
    });

    expect(
      resolveRedirect(
        new URL('https://docs.judexlabs.com/zh-cn/browser-extension/workflows/inquest'),
      ),
    ).toEqual({
      location: 'https://inquest.judexlabs.com/zh-cn/docs/workflows/audit',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://docs.judexlabs.com/browser-extension'))).toEqual({
      location: 'https://inquest.judexlabs.com/docs',
      status: 301,
    });

    expect(
      resolveRedirect(new URL('https://docs.judexlabs.com/zh-cn/browser-extension/quick-start')),
    ).toEqual({
      location: 'https://inquest.judexlabs.com/zh-cn/docs/quick-start',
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
  });

  it('redirects apex migrated product/docs URLs to absolute subdomain URLs without prepending origin', () => {
    expect(resolveRedirect(new URL('https://judexlabs.com/inquest?tab=probe'))).toEqual({
      location: 'https://inquest.judexlabs.com/?tab=probe',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/zh-cn/inquest'))).toEqual({
      location: 'https://inquest.judexlabs.com/zh-cn',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/docs/inquest/llms-full.txt'))).toEqual({
      location: 'https://inquest.judexlabs.com/llms-full.txt',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/inquest/llms-full.txt'))).toEqual({
      location: 'https://inquest.judexlabs.com/llms-full.txt',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/docs/inquest'))).toEqual({
      location: 'https://inquest.judexlabs.com/docs',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/docs/inquest/rules'))).toEqual({
      location: 'https://inquest.judexlabs.com/docs/rules',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/zh-cn/docs/inquest/rules'))).toEqual({
      location: 'https://inquest.judexlabs.com/zh-cn/docs/rules',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://judexlabs.com/remand'))).toEqual({
      location: 'https://remand.judexlabs.com/',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/zh-cn/remand'))).toEqual({
      location: 'https://remand.judexlabs.com/zh-cn',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/docs/remand/llms-full.txt'))).toEqual({
      location: 'https://remand.judexlabs.com/llms-full.txt',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/remand/llms-full.txt'))).toEqual({
      location: 'https://remand.judexlabs.com/llms-full.txt',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/docs/remand'))).toEqual({
      location: 'https://remand.judexlabs.com/docs',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/docs/remand/rules'))).toEqual({
      location: 'https://remand.judexlabs.com/docs/rules',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/zh-cn/docs/remand/rules'))).toEqual({
      location: 'https://remand.judexlabs.com/zh-cn/docs/rules',
      status: 301,
    });

    expect(
      resolveRedirect(new URL('https://judexlabs.com/browser-extension/workflows/inquest')),
    ).toEqual({
      location: 'https://inquest.judexlabs.com/docs/workflows/audit',
      status: 301,
    });
    expect(resolveRedirect(new URL('https://judexlabs.com/browser-extension'))).toEqual({
      location: 'https://inquest.judexlabs.com/docs',
      status: 301,
    });
    expect(
      resolveRedirect(new URL('https://judexlabs.com/zh-cn/browser-extension/installation')),
    ).toEqual({
      location: 'https://inquest.judexlabs.com/zh-cn/docs/installation',
      status: 301,
    });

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

    expect(resolveRedirect(new URL('https://judexlabs.com/zh-cn/?lang=zh'))).toEqual({
      location: 'https://judexlabs.com/zh-cn?lang=zh',
      status: 301,
    });
  });

  it('returns null for canonical slashless portal URLs on apex judexlabs.com', () => {
    expect(resolveRedirect(new URL('https://judexlabs.com/'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/docs'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/privacy'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/privacy/inquest'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/zh-cn/docs'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/llms.txt'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/ecosystem.json'))).toBeNull();
  });
});
