import { ALL_DOC_SLUGS } from '../i18n/sidebar.ts';
import { toDocsPath, toSitePath } from '../i18n/urls.ts';

export const STATIC_PAGE_PATHS: readonly string[] = [
  '/',
  '/inquest',
  '/remand',
  '/privacy',
  '/privacy/inquest',
  '/docs',
] as const;

export const EN_CANONICAL_ROUTES: readonly string[] = [
  ...STATIC_PAGE_PATHS,
  ...ALL_DOC_SLUGS.map((slug) => toDocsPath(slug, 'en')),
];

export const ZH_CANONICAL_ROUTES: readonly string[] = EN_CANONICAL_ROUTES.map((route) =>
  toSitePath(route, 'zh-cn'),
);

export const ALL_CANONICAL_ROUTES: readonly string[] = [
  ...EN_CANONICAL_ROUTES,
  ...ZH_CANONICAL_ROUTES,
];

export const ALL_PRERENDER_ROUTES: readonly string[] = [...ALL_CANONICAL_ROUTES, '/404'];

const DOC_SLUG_SET = new Set<string>(ALL_DOC_SLUGS);

export function isValidDocSlug(slug: string) {
  return DOC_SLUG_SET.has(slug);
}
