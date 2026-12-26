import { describe, expect, it } from 'vite-plus/test';
import { EDGE_REDIRECT_RULES, resolveRedirect } from './redirects';

describe('EDGE_REDIRECT_RULES (Layer 1 Free-plan rules)', () => {
  it('defines only the www-to-apex Free-plan rule without regex_replace', () => {
    expect(EDGE_REDIRECT_RULES).toHaveLength(1);
    expect(EDGE_REDIRECT_RULES[0]?.id).toBe('www-to-apex');

    for (const rule of EDGE_REDIRECT_RULES) {
      expect(rule.statusCode).toBe(301);
      expect(rule.preserveQueryString).toBe(true);
      expect(rule.expression).not.toContain('regex_replace');
      expect(rule.targetExpression).not.toContain('regex_replace');
      expect(rule.expression).not.toContain('matches');
    }
  });
});

describe('resolveRedirect', () => {
  it('redirects www.judexlabs.com directly to apex preserving path and query', () => {
    expect(resolveRedirect(new URL('https://www.judexlabs.com/'))).toEqual({
      location: 'https://judexlabs.com/',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://www.judexlabs.com/docs?tab=1'))).toEqual({
      location: 'https://judexlabs.com/docs?tab=1',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://www.judexlabs.com/privacy/'))).toEqual({
      location: 'https://judexlabs.com/privacy',
      status: 301,
    });
  });

  it('strips trailing slashes on apex judexlabs.com', () => {
    expect(resolveRedirect(new URL('https://judexlabs.com/zh-cn/?lang=zh'))).toEqual({
      location: 'https://judexlabs.com/zh-cn?lang=zh',
      status: 301,
    });

    expect(resolveRedirect(new URL('https://judexlabs.com/privacy/'))).toEqual({
      location: 'https://judexlabs.com/privacy',
      status: 301,
    });
  });

  it('returns null for canonical URLs and removed legacy paths on apex judexlabs.com', () => {
    expect(resolveRedirect(new URL('https://judexlabs.com/'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/docs'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/privacy'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/privacy/inquest'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/privacy/docket'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/zh-cn/docs'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/llms.txt'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/ecosystem.json'))).toBeNull();

    expect(resolveRedirect(new URL('https://judexlabs.com/inquest'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/remand'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/docs/inquest/rules'))).toBeNull();
    expect(resolveRedirect(new URL('https://judexlabs.com/privacy/browser-extension'))).toBeNull();
  });
});
