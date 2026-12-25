import { describe, expect, it } from 'vite-plus/test';
import { getHtmlLang, getLocaleFromPath, LOCALES, stripLocalePrefix } from './locales';
import { getAlternateUrls, getCanonicalUrl, toDocsPath, toSitePath } from './urls';

describe('i18n locales', () => {
  it('defines en and zh-cn locales and maps HTML lang attributes', () => {
    expect(LOCALES).toEqual(['en', 'zh-cn']);
    expect(getHtmlLang('en')).toBe('en');
    expect(getHtmlLang('zh-cn')).toBe('zh-CN');
  });

  it('detects locale from path and keeps unknown prefixes such as /fr/inquest as en', () => {
    expect(getLocaleFromPath('/')).toBe('en');
    expect(getLocaleFromPath('/inquest')).toBe('en');
    expect(getLocaleFromPath('/docs/remand')).toBe('en');
    expect(getLocaleFromPath('/docs/zh-cn')).toBe('en');
    expect(getLocaleFromPath('/fr/inquest')).toBe('en');
    expect(getLocaleFromPath('/zh-cn-extra')).toBe('en');

    expect(getLocaleFromPath('/zh-cn')).toBe('zh-cn');
    expect(getLocaleFromPath('/zh-cn/')).toBe('zh-cn');
    expect(getLocaleFromPath('/zh-cn/inquest')).toBe('zh-cn');
    expect(getLocaleFromPath('/zh-cn/docs/remand')).toBe('zh-cn');
  });

  it('strips single or repeated /zh-cn prefixes without touching unknown prefixes', () => {
    expect(stripLocalePrefix('/')).toBe('/');
    expect(stripLocalePrefix('/zh-cn')).toBe('/');
    expect(stripLocalePrefix('/zh-cn/')).toBe('/');
    expect(stripLocalePrefix('/zh-cn/inquest')).toBe('/inquest');
    expect(stripLocalePrefix('/zh-cn/zh-cn/inquest')).toBe('/inquest');
    expect(stripLocalePrefix('/zh-cn/zh-cn/docs/remand/')).toBe('/docs/remand');
    expect(stripLocalePrefix('/fr/inquest')).toBe('/fr/inquest');
  });
});

describe('i18n URL helpers', () => {
  it('builds site paths without ever double-prefixing /zh-cn/zh-cn/...', () => {
    expect(toSitePath('/', 'en')).toBe('/');
    expect(toSitePath('/', 'zh-cn')).toBe('/zh-cn');
    expect(toSitePath('/zh-cn', 'en')).toBe('/');
    expect(toSitePath('/zh-cn/', 'zh-cn')).toBe('/zh-cn');
    expect(toSitePath('/inquest', 'zh-cn')).toBe('/zh-cn/inquest');
    expect(toSitePath('/zh-cn/inquest', 'zh-cn')).toBe('/zh-cn/inquest');
    expect(toSitePath('/zh-cn/zh-cn/inquest', 'zh-cn')).toBe('/zh-cn/inquest');
    expect(toSitePath('/zh-cn/inquest', 'en')).toBe('/inquest');
    expect(toSitePath('/fr/inquest', 'en')).toBe('/fr/inquest');
  });

  it('builds docs paths under /docs and /zh-cn/docs without double-prefixing', () => {
    expect(toDocsPath('', 'en')).toBe('/docs');
    expect(toDocsPath('', 'zh-cn')).toBe('/zh-cn/docs');
    expect(toDocsPath('inquest', 'en')).toBe('/docs/inquest');
    expect(toDocsPath('inquest', 'zh-cn')).toBe('/zh-cn/docs/inquest');
    expect(toDocsPath('remand/rules/built-in', 'en')).toBe('/docs/remand/rules/built-in');
    expect(toDocsPath('remand/rules/built-in', 'zh-cn')).toBe('/zh-cn/docs/remand/rules/built-in');
    expect(toDocsPath('/zh-cn/docs/inquest', 'zh-cn')).toBe('/zh-cn/docs/inquest');
  });

  it('computes slashless canonical URLs and hreflang alternates on https://judexlabs.com', () => {
    expect(getCanonicalUrl('/')).toBe('https://judexlabs.com/');
    expect(getCanonicalUrl('/zh-cn/')).toBe('https://judexlabs.com/zh-cn');
    expect(getCanonicalUrl('/docs/inquest/')).toBe('https://judexlabs.com/docs/inquest');

    expect(getAlternateUrls('/')).toEqual({
      en: 'https://judexlabs.com/',
      zhHans: 'https://judexlabs.com/zh-cn',
      xDefault: 'https://judexlabs.com/',
    });

    expect(getAlternateUrls('/zh-cn/docs/remand/rules')).toEqual({
      en: 'https://judexlabs.com/docs/remand/rules',
      zhHans: 'https://judexlabs.com/zh-cn/docs/remand/rules',
      xDefault: 'https://judexlabs.com/docs/remand/rules',
    });
  });
});
