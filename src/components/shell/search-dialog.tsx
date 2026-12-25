import { LoaderCircleIcon, SearchIcon } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { getDocsDictionary } from '@/i18n/dictionaries/docs';
import { getLocaleFromPath, type Locale } from '@/i18n/locales';
import { cn } from '@/lib/utils';
import { normalizePagefindUrl, renderPagefindExcerpt } from './search-helpers';

export interface PagefindResultItem {
  readonly url: string;
  readonly excerpt?: string;
  readonly meta?: {
    readonly title?: string;
    readonly product?: string;
  };
}

export interface PagefindSearchResult {
  readonly id: string;
  readonly data: () => Promise<PagefindResultItem>;
}

export interface PagefindModule {
  readonly init?: () => Promise<void> | void;
  readonly search: (query: string) => Promise<{
    readonly results: readonly PagefindSearchResult[];
  }>;
}

export interface SearchDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly locale: Locale;
  readonly loadPagefind?: () => Promise<PagefindModule>;
  readonly onNavigate?: (url: string) => void;
}

interface NormalizedResult {
  readonly id: string;
  readonly url: string;
  readonly title: string;
  readonly product?: string;
  readonly excerpt?: string;
}

type SearchStatus = 'idle' | 'loading' | 'results' | 'empty' | 'unavailable';

const MAX_RESULTS = 10;
const SCAN_BATCH_SIZE = 12;

async function loadBrowserPagefind(): Promise<PagefindModule> {
  const pagefindUrl = '/pagefind/pagefind.js';
  const loaded: unknown = await import(/* @vite-ignore */ pagefindUrl);

  if (typeof loaded !== 'object' || loaded === null || !('search' in loaded)) {
    throw new Error('Invalid Pagefind module');
  }

  return loaded as PagefindModule;
}

export function SearchDialog({
  open,
  onOpenChange,
  locale,
  loadPagefind = loadBrowserPagefind,
  onNavigate,
}: SearchDialogProps) {
  const dict = getDocsDictionary(locale).search;
  const listboxId = useId();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<readonly NormalizedResult[]>([]);
  const [status, setStatus] = useState<SearchStatus>('idle');
  const [activeIndex, setActiveIndex] = useState(0);

  const pagefindRef = useRef<PagefindModule | null>(null);
  const loaderRef = useRef(loadPagefind);
  const loadPromiseRef = useRef<Promise<PagefindModule> | null>(null);
  const sessionFailedRef = useRef(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (loaderRef.current !== loadPagefind) {
      loaderRef.current = loadPagefind;
      pagefindRef.current = null;
      loadPromiseRef.current = null;
      sessionFailedRef.current = false;
    }
  }, [loadPagefind]);

  const ensurePagefind = useCallback(async (): Promise<PagefindModule> => {
    if (pagefindRef.current !== null) {
      return pagefindRef.current;
    }

    if (sessionFailedRef.current) {
      throw new Error('Pagefind unavailable in current session');
    }

    if (loadPromiseRef.current === null) {
      loadPromiseRef.current = (async () => {
        const mod = await loaderRef.current();

        await mod.init?.();
        pagefindRef.current = mod;
        return mod;
      })();
    }

    try {
      return await loadPromiseRef.current;
    } catch (error) {
      loadPromiseRef.current = null;
      sessionFailedRef.current = true;
      throw error;
    }
  }, []);

  useEffect(() => {
    if (!open) {
      requestIdRef.current += 1;
      setQuery('');
      setResults([]);
      setActiveIndex(0);
      setStatus('idle');
      return;
    }

    let cancelled = false;

    void ensurePagefind().catch(() => {
      if (!cancelled) {
        setStatus('unavailable');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [open, ensurePagefind]);

  const runSearch = useCallback(
    async (rawQuery: string) => {
      const trimmed = rawQuery.trim();
      const requestId = requestIdRef.current + 1;

      requestIdRef.current = requestId;

      if (trimmed.length === 0) {
        setResults([]);
        setActiveIndex(0);
        setStatus((current) => (current === 'unavailable' ? 'unavailable' : 'idle'));
        return;
      }

      if (sessionFailedRef.current) {
        setResults([]);
        setStatus('unavailable');
        return;
      }

      setStatus('loading');

      try {
        const pagefind = await ensurePagefind();
        const searchResponse = await pagefind.search(trimmed);

        if (requestIdRef.current !== requestId) {
          return;
        }

        const matched: NormalizedResult[] = [];
        const allResults = searchResponse.results;

        for (
          let offset = 0;
          offset < allResults.length && matched.length < MAX_RESULTS;
          offset += SCAN_BATCH_SIZE
        ) {
          const batch = allResults.slice(offset, offset + SCAN_BATCH_SIZE);
          const resolvedBatch = await Promise.all(
            batch.map(async (entry) => ({
              entry,
              item: await entry.data(),
            })),
          );

          if (requestIdRef.current !== requestId) {
            return;
          }

          for (const { entry, item } of resolvedBatch) {
            const url = normalizePagefindUrl(item.url);

            if (getLocaleFromPath(url) !== locale) {
              continue;
            }

            matched.push({
              id: entry.id,
              url,
              title: item.meta?.title ?? url,
              product: item.meta?.product,
              excerpt: item.excerpt,
            });

            if (matched.length >= MAX_RESULTS) {
              break;
            }
          }
        }

        setResults(matched);
        setActiveIndex(0);
        setStatus(matched.length > 0 ? 'results' : 'empty');
      } catch {
        if (requestIdRef.current === requestId) {
          setResults([]);
          setStatus('unavailable');
        }
      }
    },
    [ensurePagefind, locale],
  );

  const navigateToResult = useCallback(
    (url: string) => {
      onOpenChange(false);

      if (onNavigate !== undefined) {
        onNavigate(url);
        return;
      }

      if (typeof window !== 'undefined') {
        window.location.assign(url);
      }
    },
    [onNavigate, onOpenChange],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      const selected = results[activeIndex] ?? results[0];

      if (selected !== undefined) {
        event.preventDefault();
        navigateToResult(selected.url);
      }
    }
  };

  const handleResultClick = (event: MouseEvent<HTMLAnchorElement>, url: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    navigateToResult(url);
  };

  const statusText =
    status === 'unavailable'
      ? dict.devUnavailable
      : status === 'loading'
        ? dict.loading
        : status === 'empty'
          ? dict.noResults
          : dict.emptyPrompt;

  const activeResult = status === 'results' ? results[activeIndex] : undefined;

  useEffect(() => {
    if (activeResult === undefined) {
      return;
    }

    document
      .getElementById(`${listboxId}-${activeResult.id}`)
      ?.scrollIntoView?.({ block: 'nearest' });
  }, [activeResult, listboxId]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        data-pagefind-ignore
        className="top-[12vh] max-w-[38rem] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-[38rem]"
      >
        <DialogTitle className="sr-only">{dict.title}</DialogTitle>
        <DialogDescription className="sr-only">{dict.emptyPrompt}</DialogDescription>

        <div className="flex items-center gap-2.5 border-b border-border px-4">
          {status === 'loading' ? (
            <LoaderCircleIcon
              className="size-4 shrink-0 animate-spin text-muted-foreground"
              aria-hidden="true"
            />
          ) : (
            <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
          <Input
            type="search"
            role="combobox"
            autoFocus
            value={query}
            aria-expanded={status === 'results'}
            aria-autocomplete="list"
            aria-controls={status === 'results' ? listboxId : undefined}
            aria-activedescendant={activeResult ? `${listboxId}-${activeResult.id}` : undefined}
            aria-label={dict.title}
            autoComplete="off"
            spellCheck={false}
            placeholder={dict.placeholder}
            onKeyDown={handleKeyDown}
            onChange={(event) => {
              const nextValue = event.target.value;

              setQuery(nextValue);
              void runSearch(nextValue);
            }}
            className="h-13 flex-1 rounded-none border-0 bg-transparent px-0 text-[0.9375rem] shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
          <button
            type="button"
            aria-label={dict.closeLabel}
            onClick={() => {
              onOpenChange(false);
            }}
            className="inline-flex min-h-7 min-w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-muted px-1.5 font-mono text-[0.6875rem] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[min(60vh,26rem)] overflow-y-auto p-2">
          {status === 'results' ? (
            <ul
              id={listboxId}
              role="listbox"
              aria-label={dict.title}
              className="flex flex-col gap-0.5"
            >
              {results.map((result, index) => {
                const selected = index === activeIndex;

                return (
                  <li
                    key={result.id}
                    id={`${listboxId}-${result.id}`}
                    role="option"
                    aria-selected={selected}
                    onMouseEnter={() => {
                      setActiveIndex(index);
                    }}
                  >
                    <a
                      href={result.url}
                      tabIndex={-1}
                      onClick={(event) => {
                        handleResultClick(event, result.url);
                      }}
                      className={cn(
                        'flex flex-col gap-1 rounded-md border-l-2 px-3 py-2.5 text-left transition-colors',
                        selected
                          ? 'border-foreground bg-muted text-foreground'
                          : 'border-transparent text-foreground hover:bg-muted/60',
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm leading-snug font-semibold">{result.title}</span>
                        {result.product && (
                          <Badge variant="outline" className="font-mono text-[0.6875rem]">
                            {result.product}
                          </Badge>
                        )}
                      </span>
                      {result.excerpt && (
                        <span className="line-clamp-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
                          {renderPagefindExcerpt(result.excerpt)}
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p
              role="status"
              aria-live="polite"
              className="px-3 py-8 text-center text-sm text-muted-foreground"
            >
              {statusText}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="inline-flex min-h-5 items-center rounded border border-border bg-background px-1.5 font-mono text-[0.6875rem]">
              ↑↓
            </kbd>
            <span>{dict.keyboardHints.navigate}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="inline-flex min-h-5 items-center rounded border border-border bg-background px-1.5 font-mono text-[0.6875rem]">
              ↵
            </kbd>
            <span>{dict.keyboardHints.select}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="inline-flex min-h-5 items-center rounded border border-border bg-background px-1.5 font-mono text-[0.6875rem]">
              Esc
            </kbd>
            <span>{dict.keyboardHints.close}</span>
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
