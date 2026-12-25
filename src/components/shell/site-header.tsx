import { ArrowUpRightIcon, CheckIcon, ChevronDownIcon, MenuIcon, SearchIcon } from 'lucide-react';
import { useEffect } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { SITE_CONFIG } from '@/config/site';
import { getProductForPath, PRODUCTS, type ProductEntry } from '@/data/products';
import { getCommonDictionary } from '@/i18n/dictionaries/common';
import { stripLocalePrefix, type Locale } from '@/i18n/locales';
import { toDocsPath, toSitePath } from '@/i18n/urls';
import { cn } from '@/lib/utils';
import { JudexMark } from './judex-mark';
import { LocaleSwitcher } from './locale-switcher';
import { ThemeSwitcher } from './theme-switcher';

export interface SiteHeaderProps {
  readonly locale: Locale;
  readonly pathname: string;
  readonly onOpenSearch?: () => void;
}

function getLocalizedProductHref(product: ProductEntry, locale: Locale) {
  return product.external ? product.href : toSitePath(product.href, locale);
}

function getDocsHref(activeProduct: ProductEntry | null, locale: Locale) {
  if (activeProduct?.id === 'remand') {
    return toDocsPath('remand', locale);
  }

  if (activeProduct?.id === 'inquest') {
    return toDocsPath('inquest', locale);
  }

  return toDocsPath('', locale);
}

function GitHubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.55-1.14-4.55-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.36 9.36 0 0 1 12 6.8c.85 0 1.71.12 2.51.34 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.81 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

export function SiteHeader({ locale, pathname, onOpenSearch }: SiteHeaderProps) {
  const dict = getCommonDictionary(locale);
  const cleanPath = stripLocalePrefix(pathname);
  const activeProduct = getProductForPath(cleanPath);
  const docsHref = getDocsHref(activeProduct, locale);
  const isDocsActive = cleanPath === '/docs' || cleanPath.startsWith('/docs/');
  const githubHref = activeProduct?.repoUrl ?? SITE_CONFIG.githubOrgUrl;

  useEffect(() => {
    if (!onOpenSearch) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        !event.altKey &&
        !event.shiftKey &&
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault();
        onOpenSearch();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onOpenSearch]);

  return (
    <header
      data-pagefind-ignore
      className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <a
            href={toSitePath('/', locale)}
            className="inline-flex min-h-9 min-w-0 shrink-0 items-center gap-2 rounded-md transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-2.5"
          >
            <JudexMark size={20} className="shrink-0" />
            <span className="hidden truncate font-mono text-[0.8125rem] font-semibold tracking-[0.09em] whitespace-nowrap text-foreground uppercase sm:inline">
              {dict.brandName}
            </span>
            <span className="sr-only sm:hidden">{dict.brandName}</span>
          </a>

          <nav aria-label={dict.nav.primaryAria} className="hidden items-center gap-1 md:flex">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={
                      activeProduct ? `${activeProduct.name} — ${dict.nav.products}` : undefined
                    }
                    className="gap-1.5 rounded-full px-3 text-xs font-medium"
                  />
                }
              >
                <span>{activeProduct ? activeProduct.name : dict.nav.products}</span>
                <ChevronDownIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-auto min-w-60">
                {PRODUCTS.map((product) => {
                  const isCurrent = activeProduct?.id === product.id;
                  const href = getLocalizedProductHref(product, locale);

                  return (
                    <DropdownMenuItem
                      key={product.id}
                      render={
                        <a
                          href={href}
                          target={product.external ? '_blank' : undefined}
                          rel={product.external ? 'noopener noreferrer' : undefined}
                          aria-current={isCurrent ? 'page' : undefined}
                          className="flex w-full items-center justify-between gap-3 py-1.5"
                        />
                      }
                    >
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                          <span className="font-mono text-[0.6875rem] font-normal text-muted-foreground tabular-nums">
                            {product.stageNumber}
                          </span>
                          <span>{product.name}</span>
                        </span>
                        <span className="text-xs font-normal text-muted-foreground">
                          {dict.nav.productSubtitles[product.id]}
                        </span>
                      </span>
                      {isCurrent && (
                        <CheckIcon className="size-4 shrink-0 text-foreground" aria-hidden="true" />
                      )}
                      {product.external && (
                        <>
                          <ArrowUpRightIcon
                            className="size-3.5 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                          />
                          <span className="sr-only">{dict.nav.externalHint}</span>
                        </>
                      )}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <a
              href={docsHref}
              aria-current={isDocsActive ? 'page' : undefined}
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'sm' }),
                isDocsActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {dict.nav.docs}
            </a>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={dict.search.ariaLabel}
            onClick={() => {
              onOpenSearch?.();
            }}
            className="gap-1.5 px-2 text-muted-foreground hover:text-foreground sm:px-2.5"
          >
            <SearchIcon className="size-3.5" aria-hidden="true" />
            <span className="hidden text-xs sm:inline">{dict.search.label}</span>
            <kbd className="hidden rounded border border-border bg-muted px-1 py-0.5 font-mono text-[0.6875rem] leading-none text-muted-foreground tabular-nums lg:inline-flex">
              {dict.search.shortcut}
            </kbd>
          </Button>

          <LocaleSwitcher locale={locale} pathname={pathname} />
          <ThemeSwitcher locale={locale} />

          <Separator orientation="vertical" className="mx-1 hidden h-4 sm:block" />

          <a
            href={githubHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${dict.nav.github} ${dict.nav.externalHint}`}
            title={dict.nav.github}
            className={cn(
              buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
              'hidden text-muted-foreground hover:text-foreground sm:inline-flex',
            )}
          >
            <GitHubIcon />
          </a>

          {activeProduct !== null && (
            <a
              href="#install"
              className={cn(
                buttonVariants({ variant: 'default', size: 'sm' }),
                'hidden sm:inline-flex',
              )}
            >
              {dict.nav.install}
            </a>
          )}

          <div className="md:hidden">
            <Sheet>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={dict.nav.openMenu}
                  />
                }
              >
                <MenuIcon className="size-4" aria-hidden="true" />
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetHeader className="border-b border-border">
                  <SheetTitle className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.09em] uppercase">
                    <JudexMark size={18} />
                    <span>{dict.nav.menuTitle}</span>
                  </SheetTitle>
                </SheetHeader>
                <nav aria-label={dict.nav.primaryAria} className="flex flex-col gap-1 px-4">
                  <p className="px-2 pt-2 pb-1 font-mono text-xs text-muted-foreground uppercase">
                    {dict.nav.products}
                  </p>
                  {PRODUCTS.map((product) => {
                    const href = getLocalizedProductHref(product, locale);
                    const isCurrent = activeProduct?.id === product.id;

                    return (
                      <SheetClose
                        key={product.id}
                        nativeButton={false}
                        render={
                          <a
                            href={href}
                            target={product.external ? '_blank' : undefined}
                            rel={product.external ? 'noopener noreferrer' : undefined}
                            aria-current={isCurrent ? 'page' : undefined}
                            className="flex items-center justify-between rounded-md px-2 py-2 text-sm font-medium text-foreground hover:bg-muted"
                          />
                        }
                      >
                        <span className="flex flex-col gap-0.5">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="font-mono text-xs font-normal text-muted-foreground tabular-nums">
                              {product.stageNumber}
                            </span>
                            <span>{product.name}</span>
                          </span>
                          <span className="text-xs font-normal text-muted-foreground">
                            {dict.nav.productSubtitles[product.id]}
                          </span>
                        </span>
                        {product.external && (
                          <ArrowUpRightIcon
                            className="size-3.5 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                          />
                        )}
                      </SheetClose>
                    );
                  })}

                  <Separator className="my-2" />

                  <SheetClose
                    nativeButton={false}
                    render={
                      <a
                        href={docsHref}
                        aria-current={isDocsActive ? 'page' : undefined}
                        className="rounded-md px-2 py-2 text-sm font-medium text-foreground hover:bg-muted"
                      />
                    }
                  >
                    {dict.nav.docs}
                  </SheetClose>

                  <SheetClose
                    nativeButton={false}
                    render={
                      <a
                        href={githubHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-md px-2 py-2 text-sm font-medium text-foreground hover:bg-muted"
                      />
                    }
                  >
                    <span>{dict.nav.github}</span>
                    <ArrowUpRightIcon
                      className="size-3.5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </SheetClose>

                  {activeProduct !== null && (
                    <SheetClose
                      nativeButton={false}
                      render={
                        <a
                          href="#install"
                          className={cn(
                            buttonVariants({ variant: 'default', size: 'sm' }),
                            'mt-3 w-full justify-center',
                          )}
                        />
                      }
                    >
                      {dict.nav.install}
                    </SheetClose>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
