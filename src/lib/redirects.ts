import { SITE_CONFIG } from '@/config/site';

export interface EdgeRedirectRule {
  readonly id: string;
  readonly description: string;
  readonly expression: string;
  readonly targetExpression: string;
  readonly statusCode: 301;
  readonly preserveQueryString: true;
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
] as const;

function stripTrailingSlash(pathname: string) {
  const trimmed = pathname.replace(/\/+$/, '');

  return trimmed === '' ? '/' : trimmed;
}

export function resolveRedirect(url: URL): RedirectMatch | null {
  const cleanPath = stripTrailingSlash(url.pathname);

  if (url.hostname === 'www.judexlabs.com') {
    return {
      location: `${SITE_CONFIG.siteUrl}${cleanPath}${url.search}`,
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
