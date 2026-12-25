import { ChevronDownIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { getDocsDictionary } from '@/i18n/dictionaries/docs';
import type { Locale } from '@/i18n/locales';
import type { TocEntry } from '@/lib/remark-toc';
import { cn } from '@/lib/utils';

export interface TableOfContentsProps {
  readonly entries: readonly TocEntry[];
  readonly locale: Locale;
  readonly variant?: 'desktop' | 'mobile';
}

export function TableOfContents({ entries, locale, variant = 'desktop' }: TableOfContentsProps) {
  const dict = getDocsDictionary(locale);
  const [activeId, setActiveId] = useState<string | null>(entries[0]?.id ?? null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setActiveId(entries[0]?.id ?? null);
  }, [entries]);

  useEffect(() => {
    if (
      variant !== 'desktop' ||
      entries.length === 0 ||
      typeof IntersectionObserver !== 'function'
    ) {
      return;
    }

    const targets = entries
      .map((entry) => document.getElementById(entry.id))
      .filter((element): element is HTMLElement => element !== null);

    if (targets.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (records) => {
        const visible = records
          .filter((record) => record.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const topMatch = visible[0];

        if (topMatch?.target.id) {
          setActiveId(topMatch.target.id);
        }
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0 },
    );

    for (const target of targets) {
      observer.observe(target);
    }

    return () => {
      observer.disconnect();
    };
  }, [entries, variant]);

  if (entries.length === 0) {
    return null;
  }

  if (variant === 'mobile') {
    return (
      <Collapsible
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        data-pagefind-ignore
        className="mb-6 rounded-lg border border-border bg-card xl:hidden"
      >
        <CollapsibleTrigger className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-left text-[0.8125rem] font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring">
          <span>{dict.toc.title}</span>
          <ChevronDownIcon
            className={cn(
              'size-4 shrink-0 text-muted-foreground transition-transform duration-150',
              mobileOpen && 'rotate-180',
            )}
            aria-hidden="true"
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="border-t border-border px-3.5 py-2.5">
          <nav aria-label={dict.toc.title} data-pagefind-ignore>
            <ul className="flex flex-col gap-0.5">
              {entries.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => {
                      setMobileOpen(false);
                    }}
                    className={cn(
                      'flex min-h-8 items-center py-1 text-[0.8125rem] leading-snug text-muted-foreground transition-colors hover:text-foreground',
                      item.depth === 3 && 'pl-3',
                    )}
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </CollapsibleContent>
      </Collapsible>
    );
  }

  return (
    <nav aria-label={dict.toc.title} data-pagefind-ignore className="border-l border-border pl-4">
      <p className="mb-3 font-mono text-[0.6875rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
        {dict.toc.title}
      </p>
      <ul className="flex flex-col gap-0.5">
        {entries.map((item) => {
          const active = activeId === item.id;

          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                data-active={active ? 'true' : undefined}
                aria-current={active ? 'location' : undefined}
                className={cn(
                  'relative block py-1 text-[0.8125rem] leading-snug transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  item.depth === 3 && 'pl-3',
                  active ? 'font-medium text-foreground' : 'text-muted-foreground',
                )}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-1 -left-[calc(1rem+1px)] w-0.5 rounded-full bg-foreground"
                  />
                )}
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
