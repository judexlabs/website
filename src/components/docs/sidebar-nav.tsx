import { getDocsProductForSlug } from '@/config/products';
import { getDocsDictionary } from '@/i18n/dictionaries/docs';
import type { Locale } from '@/i18n/locales';
import { getSidebarGroups } from '@/i18n/sidebar';
import { toDocsPath } from '@/i18n/urls';
import { cn } from '@/lib/utils';

export interface SidebarNavProps {
  readonly locale: Locale;
  readonly currentSlug: string;
  readonly onNavigate?: () => void;
}

export function SidebarNav({ locale, currentSlug, onNavigate }: SidebarNavProps) {
  const dict = getDocsDictionary(locale);
  const activeProduct = getDocsProductForSlug(currentSlug);
  const groups = activeProduct ? getSidebarGroups(activeProduct.id) : [];

  return (
    <nav aria-label={dict.sidebarLabel} data-pagefind-ignore className="flex flex-col gap-7">
      {groups.map((group) => (
        <div key={group.id}>
          <p className="mb-2 px-3 font-mono text-[0.6875rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            {group.label[locale]}
          </p>
          <ul className="flex flex-col">
            {group.items.map((item) => {
              const active = item.slug === currentSlug;

              return (
                <li key={item.slug}>
                  <a
                    href={toDocsPath(item.slug, locale)}
                    aria-current={active ? 'page' : undefined}
                    onClick={onNavigate}
                    className={cn(
                      'flex min-h-8.5 items-center rounded-r-md border-l-2 py-1.5 pr-2.5 pl-3 text-[0.875rem] leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
                      active
                        ? 'border-foreground bg-muted font-medium text-foreground'
                        : 'border-border text-muted-foreground hover:border-foreground/30 hover:bg-muted/50 hover:text-foreground',
                    )}
                  >
                    {item.label[locale]}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
