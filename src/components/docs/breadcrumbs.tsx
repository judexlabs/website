import { ChevronRightIcon } from 'lucide-react';
import { getDocsDictionary } from '@/i18n/dictionaries/docs';
import type { Locale } from '@/i18n/locales';
import { getBreadcrumbs } from '@/i18n/sidebar';

export interface BreadcrumbsProps {
  readonly slug: string;
  readonly locale: Locale;
}

export function Breadcrumbs({ slug, locale }: BreadcrumbsProps) {
  const dict = getDocsDictionary(locale);
  const crumbs = getBreadcrumbs(slug, locale);

  if (crumbs.length === 0) {
    return null;
  }

  return (
    <nav aria-label={dict.breadcrumbsLabel} data-pagefind-ignore className="mb-5">
      <ol className="flex flex-wrap items-center gap-1.5 text-[0.8125rem] leading-snug text-muted-foreground">
        {crumbs.map((crumb, index) => (
          <li
            key={crumb.href ?? `current-${crumb.label}`}
            className="inline-flex items-center gap-1.5"
          >
            {index > 0 && (
              <ChevronRightIcon className="size-3 shrink-0 opacity-70" aria-hidden="true" />
            )}
            {crumb.href !== null ? (
              <a
                href={crumb.href}
                className="transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {crumb.label}
              </a>
            ) : (
              <span aria-current="page" className="text-foreground">
                {crumb.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
