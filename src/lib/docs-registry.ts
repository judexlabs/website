import type { MDXComponents } from 'mdx/types';
import type { ComponentType } from 'react';
import { isValidDocSlug } from '@/config/routes';
import type { Locale } from '@/i18n/locales';
import type { TocEntry } from '@/lib/remark-toc';

export interface DocFrontmatter {
  readonly title: string;
  readonly description: string;
  readonly [key: string]: unknown;
}

export interface DocModule {
  readonly default: ComponentType<{ readonly components?: MDXComponents }>;
  readonly frontmatter: DocFrontmatter;
  readonly toc?: readonly TocEntry[];
}

export interface DocEntry {
  readonly locale: Locale;
  readonly slug: string;
  readonly filePath: string;
  readonly Content: ComponentType<{ readonly components?: MDXComponents }>;
  readonly frontmatter: DocFrontmatter;
  readonly toc: readonly TocEntry[];
}

const DEFAULT_DOC_MODULES = import.meta.glob<DocModule>('/src/content/docs/**/*.mdx', {
  eager: true,
});

function hasUnsafeSlugSyntax(slug: string) {
  return (
    slug.length === 0 ||
    slug.startsWith('/') ||
    slug.endsWith('/') ||
    slug.includes('//') ||
    slug.includes('\\') ||
    slug.includes('..') ||
    slug.includes('%') ||
    slug.includes('\0')
  );
}

function resolveDocModule(
  modules: Readonly<Record<string, DocModule>>,
  locale: Locale,
  slug: string,
) {
  const leafPath = `/src/content/docs/${locale}/${slug}.mdx`;
  const leafModule = modules[leafPath];

  if (leafModule !== undefined) {
    return { filePath: leafPath.slice(1), module: leafModule };
  }

  const indexPath = `/src/content/docs/${locale}/${slug}/index.mdx`;
  const indexModule = modules[indexPath];

  if (indexModule !== undefined) {
    return { filePath: indexPath.slice(1), module: indexModule };
  }

  return null;
}

export function normalizeDocSplat(rawSplat: string | undefined): string | null {
  if (rawSplat === undefined || rawSplat.length === 0) {
    return null;
  }

  const candidate = rawSplat.replace(/\/+$/, '');

  if (hasUnsafeSlugSyntax(candidate) || !isValidDocSlug(candidate)) {
    return null;
  }

  return candidate;
}

export function getDocEntry(
  locale: Locale,
  slug: string,
  modules: Readonly<Record<string, DocModule>> = DEFAULT_DOC_MODULES,
): DocEntry | null {
  if (hasUnsafeSlugSyntax(slug) || !isValidDocSlug(slug)) {
    return null;
  }

  const resolved = resolveDocModule(modules, locale, slug);

  if (resolved === null) {
    return null;
  }

  return {
    locale,
    slug,
    filePath: resolved.filePath,
    Content: resolved.module.default,
    frontmatter: resolved.module.frontmatter,
    toc: resolved.module.toc ?? [],
  };
}
