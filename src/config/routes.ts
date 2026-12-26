import { toSitePath } from '../i18n/urls.ts';

export const STATIC_PAGE_PATHS: readonly string[] = [
  '/',
  '/docs',
  '/privacy',
  '/privacy/inquest',
  '/privacy/docket',
] as const;

export const EN_CANONICAL_ROUTES: readonly string[] = [...STATIC_PAGE_PATHS];

export const ZH_CANONICAL_ROUTES: readonly string[] = EN_CANONICAL_ROUTES.map((route) =>
  toSitePath(route, 'zh-cn'),
);

export const ALL_CANONICAL_ROUTES: readonly string[] = [
  ...EN_CANONICAL_ROUTES,
  ...ZH_CANONICAL_ROUTES,
];

export const ALL_PRERENDER_ROUTES: readonly string[] = [...ALL_CANONICAL_ROUTES, '/404'];
