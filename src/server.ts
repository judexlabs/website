import handler from '@tanstack/react-start/server-entry';
import { resolveRedirect } from '@/lib/redirects';
import { handleVersionsRequest } from '@/lib/versions-api';

export const SECURITY_HEADERS: ReadonlyArray<readonly [string, string]> = [
  ['x-content-type-options', 'nosniff'],
  ['referrer-policy', 'strict-origin-when-cross-origin'],
  ['x-frame-options', 'DENY'],
];

export function applySecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);

  for (const [name, value] of SECURITY_HEADERS) {
    if (!headers.has(name)) {
      headers.set(name, value);
    }
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(
    request: Request,
    _env?: unknown,
    ctx?: Pick<ExecutionContext, 'waitUntil'>,
  ): Promise<Response> {
    const url = new URL(request.url);
    const redirect = resolveRedirect(url);

    if (redirect !== null) {
      return applySecurityHeaders(
        new Response(null, {
          status: redirect.status,
          headers: {
            location: redirect.location,
          },
        }),
      );
    }

    if (url.pathname === '/api/versions') {
      return applySecurityHeaders(await handleVersionsRequest(request, ctx));
    }

    const response = await handler.fetch(request);

    return applySecurityHeaders(response);
  },
} satisfies ExportedHandler;
