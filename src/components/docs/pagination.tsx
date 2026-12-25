import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { getDocsDictionary } from '@/i18n/dictionaries/docs';
import type { Locale } from '@/i18n/locales';
import { getPagination } from '@/i18n/sidebar';

export interface PaginationProps {
  readonly slug: string;
  readonly locale: Locale;
}

export function Pagination({ slug, locale }: PaginationProps) {
  const dict = getDocsDictionary(locale);
  const { prev, next } = getPagination(slug, locale);

  if (prev === null && next === null) {
    return null;
  }

  return (
    <nav
      aria-label={dict.pagination.navLabel}
      data-pagefind-ignore
      className="mt-14 grid grid-cols-1 gap-3 border-t border-border pt-8 sm:grid-cols-2"
    >
      {prev !== null && (
        <a
          href={prev.href}
          rel="prev"
          className="group flex min-h-16 flex-col justify-center gap-1 rounded-lg border border-border bg-card px-4 py-3.5 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="inline-flex items-center gap-1 font-mono text-[0.6875rem] tracking-[0.06em] text-muted-foreground uppercase">
            <ChevronLeftIcon className="size-3" aria-hidden="true" />
            <span>{dict.pagination.previous}</span>
          </span>
          <span className="text-[0.9375rem] font-medium text-foreground">{prev.label}</span>
        </a>
      )}

      {next !== null && (
        <a
          href={next.href}
          rel="next"
          className="group flex min-h-16 flex-col justify-center gap-1 rounded-lg border border-border bg-card px-4 py-3.5 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:col-start-2 sm:items-end sm:text-right"
        >
          <span className="inline-flex items-center gap-1 font-mono text-[0.6875rem] tracking-[0.06em] text-muted-foreground uppercase">
            <span>{dict.pagination.next}</span>
            <ChevronRightIcon className="size-3" aria-hidden="true" />
          </span>
          <span className="text-[0.9375rem] font-medium text-foreground">{next.label}</span>
        </a>
      )}
    </nav>
  );
}
