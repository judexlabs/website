import { SITE_CONFIG } from '@/config/site';

export interface EdgeRedirectRule {
  readonly id: string;
  readonly description: string;
  readonly expression: string;
  readonly targetExpression: string;
  readonly statusCode: 301;
  readonly preserveQueryString: true;
}

export interface SameHostRedirect {
  readonly from: string;
  readonly to: string;
  readonly status: 301;
}

export interface RedirectMatch {
  readonly location: string;
  readonly status: 301;
}

export const EDGE_REDIRECT_RULES: readonly EdgeRedirectRule[] = [
  {
    id: 'www-to-apex',
    description: 'Redirect www.judexlabs.com to apex judexlabs.com preserving path',
    expression: 'http.host eq "www.judexlabs.com"',
    targetExpression: 'concat("https://judexlabs.com", http.request.uri.path)',
    statusCode: 301,
    preserveQueryString: true,
  },
  {
    id: 'docs-en-browser-extension-audit',
    description: 'Redirect legacy docs.judexlabs.com/browser-extension/workflows/inquest',
    expression:
      'http.host eq "docs.judexlabs.com" and http.request.uri.path eq "/browser-extension/workflows/inquest"',
    targetExpression: '"https://judexlabs.com/docs/inquest/workflows/audit"',
    statusCode: 301,
    preserveQueryString: true,
  },
  {
    id: 'docs-zh-browser-extension-audit',
    description: 'Redirect legacy docs.judexlabs.com/zh-cn/browser-extension/workflows/inquest',
    expression:
      'http.host eq "docs.judexlabs.com" and http.request.uri.path eq "/zh-cn/browser-extension/workflows/inquest"',
    targetExpression: '"https://judexlabs.com/zh-cn/docs/inquest/workflows/audit"',
    statusCode: 301,
    preserveQueryString: true,
  },
  {
    id: 'docs-en-browser-extension',
    description: 'Redirect legacy docs.judexlabs.com/browser-extension/*',
    expression:
      'http.host eq "docs.judexlabs.com" and (http.request.uri.path eq "/browser-extension" or starts_with(http.request.uri.path, "/browser-extension/"))',
    targetExpression:
      'concat("https://judexlabs.com/docs/inquest", substring(http.request.uri.path, 18))',
    statusCode: 301,
    preserveQueryString: true,
  },
  {
    id: 'docs-zh-browser-extension',
    description: 'Redirect legacy docs.judexlabs.com/zh-cn/browser-extension/*',
    expression:
      'http.host eq "docs.judexlabs.com" and (http.request.uri.path eq "/zh-cn/browser-extension" or starts_with(http.request.uri.path, "/zh-cn/browser-extension/"))',
    targetExpression:
      'concat("https://judexlabs.com/zh-cn/docs/inquest", substring(http.request.uri.path, 24))',
    statusCode: 301,
    preserveQueryString: true,
  },
  {
    id: 'docs-root-llms',
    description: 'Redirect docs.judexlabs.com/llms*.txt to root judexlabs.com/llms*.txt',
    expression:
      'http.host eq "docs.judexlabs.com" and (http.request.uri.path eq "/llms.txt" or http.request.uri.path eq "/llms-full.txt")',
    targetExpression: 'concat("https://judexlabs.com", http.request.uri.path)',
    statusCode: 301,
    preserveQueryString: true,
  },
  {
    id: 'docs-product-llms-full',
    description: 'Redirect docs.judexlabs.com/{inquest,remand}/llms-full.txt under /docs/*',
    expression:
      'http.host eq "docs.judexlabs.com" and (http.request.uri.path eq "/inquest/llms-full.txt" or http.request.uri.path eq "/remand/llms-full.txt")',
    targetExpression: 'concat("https://judexlabs.com/docs", http.request.uri.path)',
    statusCode: 301,
    preserveQueryString: true,
  },
  {
    id: 'docs-zh-root',
    description: 'Redirect docs.judexlabs.com/zh-cn to judexlabs.com/zh-cn/docs',
    expression:
      'http.host eq "docs.judexlabs.com" and (http.request.uri.path eq "/zh-cn" or http.request.uri.path eq "/zh-cn/")',
    targetExpression: '"https://judexlabs.com/zh-cn/docs"',
    statusCode: 301,
    preserveQueryString: true,
  },
  {
    id: 'docs-zh-catchall',
    description: 'Redirect docs.judexlabs.com/zh-cn/* to judexlabs.com/zh-cn/docs/*',
    expression:
      'http.host eq "docs.judexlabs.com" and starts_with(http.request.uri.path, "/zh-cn/")',
    targetExpression:
      'concat("https://judexlabs.com/zh-cn/docs", substring(http.request.uri.path, 6))',
    statusCode: 301,
    preserveQueryString: true,
  },
  {
    id: 'docs-en-catchall',
    description: 'Redirect all remaining docs.judexlabs.com/* paths to judexlabs.com/docs/*',
    expression: 'http.host eq "docs.judexlabs.com"',
    targetExpression: 'concat("https://judexlabs.com/docs", http.request.uri.path)',
    statusCode: 301,
    preserveQueryString: true,
  },
] as const;

export const SAME_HOST_REDIRECTS: readonly SameHostRedirect[] = [
  { from: '/privacy/browser-extension', to: '/privacy/inquest', status: 301 },
  { from: '/zh-cn/privacy/browser-extension', to: '/zh-cn/privacy/inquest', status: 301 },
  { from: '/docs/zh-cn', to: '/zh-cn/docs', status: 301 },
  { from: '/docs/zh-cn/*', to: '/zh-cn/docs/:splat', status: 301 },
  { from: '/inquest/llms-full.txt', to: '/docs/inquest/llms-full.txt', status: 301 },
  { from: '/remand/llms-full.txt', to: '/docs/remand/llms-full.txt', status: 301 },
  {
    from: '/browser-extension/workflows/inquest',
    to: '/docs/inquest/workflows/audit',
    status: 301,
  },
  { from: '/browser-extension', to: '/docs/inquest', status: 301 },
  { from: '/browser-extension/*', to: '/docs/inquest/:splat', status: 301 },
  {
    from: '/zh-cn/browser-extension/workflows/inquest',
    to: '/zh-cn/docs/inquest/workflows/audit',
    status: 301,
  },
  { from: '/zh-cn/browser-extension', to: '/zh-cn/docs/inquest', status: 301 },
  { from: '/zh-cn/browser-extension/*', to: '/zh-cn/docs/inquest/:splat', status: 301 },
] as const;

function stripTrailingSlash(pathname: string) {
  const trimmed = pathname.replace(/\/+$/, '');

  return trimmed === '' ? '/' : trimmed;
}

function matchSameHostTarget(cleanPath: string): string | null {
  for (const rule of SAME_HOST_REDIRECTS) {
    if (rule.from.endsWith('/*')) {
      const prefix = rule.from.slice(0, -1);

      if (cleanPath.startsWith(prefix)) {
        const splat = cleanPath.slice(prefix.length);

        return rule.to.replace(':splat', splat);
      }
    } else if (cleanPath === rule.from) {
      return rule.to;
    }
  }

  return null;
}

function resolveDocsHostTargetPath(cleanPath: string): string {
  if (cleanPath === '/browser-extension/workflows/inquest') {
    return '/docs/inquest/workflows/audit';
  }

  if (cleanPath === '/zh-cn/browser-extension/workflows/inquest') {
    return '/zh-cn/docs/inquest/workflows/audit';
  }

  if (cleanPath === '/browser-extension' || cleanPath.startsWith('/browser-extension/')) {
    return `/docs/inquest${cleanPath.slice('/browser-extension'.length)}`;
  }

  if (
    cleanPath === '/zh-cn/browser-extension' ||
    cleanPath.startsWith('/zh-cn/browser-extension/')
  ) {
    return `/zh-cn/docs/inquest${cleanPath.slice('/zh-cn/browser-extension'.length)}`;
  }

  if (cleanPath === '/llms.txt' || cleanPath === '/llms-full.txt') {
    return cleanPath;
  }

  if (cleanPath === '/inquest/llms-full.txt' || cleanPath === '/remand/llms-full.txt') {
    return `/docs${cleanPath}`;
  }

  if (cleanPath === '/zh-cn') {
    return '/zh-cn/docs';
  }

  if (cleanPath.startsWith('/zh-cn/')) {
    return `/zh-cn/docs${cleanPath.slice('/zh-cn'.length)}`;
  }

  return cleanPath === '/' ? '/docs' : `/docs${cleanPath}`;
}

export function resolveRedirect(url: URL): RedirectMatch | null {
  const cleanPath = stripTrailingSlash(url.pathname);

  if (url.hostname === 'www.judexlabs.com') {
    const mapped = matchSameHostTarget(cleanPath) ?? cleanPath;

    return {
      location: `${SITE_CONFIG.siteUrl}${mapped}${url.search}`,
      status: 301,
    };
  }

  if (url.hostname === 'docs.judexlabs.com') {
    const mapped = resolveDocsHostTargetPath(cleanPath);

    return {
      location: `${SITE_CONFIG.siteUrl}${mapped}${url.search}`,
      status: 301,
    };
  }

  const sameHostTarget = matchSameHostTarget(cleanPath);

  if (sameHostTarget !== null) {
    return {
      location: `${url.origin}${sameHostTarget}${url.search}`,
      status: 301,
    };
  }

  if (url.pathname !== '/' && url.pathname.endsWith('/')) {
    return {
      location: `${url.origin}${cleanPath}${url.search}`,
      status: 301,
    };
  }

  return null;
}
