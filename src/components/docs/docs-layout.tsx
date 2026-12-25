import { ArrowUpRightIcon, MenuIcon, SquarePenIcon, XIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { DOCS_PRODUCTS, getDocsProductForSlug } from '@/config/products';
import { SITE_CONFIG } from '@/config/site';
import { getCommonDictionary } from '@/i18n/dictionaries/common';
import { getDocsDictionary } from '@/i18n/dictionaries/docs';
import type { Locale } from '@/i18n/locales';
import { toDocsPath, toSitePath } from '@/i18n/urls';
import type { TocEntry } from '@/lib/remark-toc';
import { cn } from '@/lib/utils';
import { Breadcrumbs } from './breadcrumbs';
import { Pagination } from './pagination';
import { SidebarNav } from './sidebar-nav';
import { TableOfContents } from './table-of-contents';

export interface DocsLayoutProps {
  readonly title: string;
  readonly description: string;
  readonly locale: Locale;
  readonly slug: string;
  readonly toc: readonly TocEntry[];
  readonly filePath?: string;
  readonly editUrl?: boolean;
  readonly children: ReactNode;
}

export function DocsLayout({
  title,
  description,
  locale,
  slug,
  toc,
  filePath,
  editUrl = true,
  children,
}: DocsLayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const common = getCommonDictionary(locale);
  const dict = getDocsDictionary(locale);
  const activeProduct = getDocsProductForSlug(slug);
  const repoHref = activeProduct?.repoUrl ?? SITE_CONFIG.websiteRepoUrl;
  const resolvedFilePath = filePath
    ? filePath.replace(/^\.?\//, '')
    : `src/content/docs/${locale}/${slug}.mdx`;
  const editHref = `${SITE_CONFIG.websiteRepoUrl}/edit/release/${resolvedFilePath}`;

  return (
    <div className="mx-auto w-full max-w-[88rem] flex-1 px-4 sm:px-6 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[240px_minmax(0,1fr)_220px] xl:gap-12">
      <div
        data-pagefind-ignore
        className="flex items-center justify-between gap-2 border-b border-border py-2.5 lg:hidden"
      >
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={dict.openNavigation}
                className="gap-2"
              />
            }
          >
            <MenuIcon className="size-4" aria-hidden="true" />
            <span>{activeProduct ? activeProduct.name : dict.sidebarLabel}</span>
          </SheetTrigger>
          <SheetContent
            side="left"
            showCloseButton={false}
            data-pagefind-ignore
            className="w-[min(86vw,19rem)] max-w-[19rem] gap-0 p-0"
          >
            <SheetHeader className="flex-row items-center justify-between gap-2 border-b border-border px-4 py-3">
              <SheetTitle className="font-mono text-[0.6875rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                {dict.sidebarLabel}
              </SheetTitle>
              <SheetClose
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={dict.closeNavigation}
                  />
                }
              >
                <XIcon className="size-4" aria-hidden="true" />
              </SheetClose>
            </SheetHeader>

            <div className="flex flex-wrap gap-1.5 border-b border-border px-4 py-3">
              {DOCS_PRODUCTS.map((product) => {
                const isCurrent = activeProduct?.id === product.id;

                return (
                  <a
                    key={product.id}
                    href={toDocsPath(product.rootSlug, locale)}
                    aria-current={isCurrent ? 'true' : undefined}
                    onClick={() => {
                      setMobileNavOpen(false);
                    }}
                    className={cn(
                      'inline-flex min-h-8 items-center rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                      isCurrent
                        ? 'border-foreground/40 bg-muted text-foreground'
                        : 'border-border bg-card text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {product.name}
                  </a>
                );
              })}
            </div>

            <ScrollArea className="min-h-0 flex-1">
              <div className="px-4 py-5">
                <SidebarNav
                  locale={locale}
                  currentSlug={slug}
                  onNavigate={() => {
                    setMobileNavOpen(false);
                  }}
                />
              </div>
            </ScrollArea>

            <Separator />
            <div className="flex flex-col gap-1 px-4 py-3">
              <a
                href={repoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-9 items-center justify-between rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <span>{dict.githubLabel}</span>
                <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                <span className="sr-only"> {common.nav.externalHint}</span>
              </a>
              <a
                href={toSitePath('/', locale)}
                onClick={() => {
                  setMobileNavOpen(false);
                }}
                className="flex min-h-9 items-center justify-between rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <span>{dict.portalLabel}</span>
              </a>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <aside data-pagefind-ignore className="hidden lg:block">
        <div className="sticky top-14 h-[calc(100vh-3.5rem)]">
          <ScrollArea className="h-full">
            <div className="py-10 pr-3">
              <SidebarNav locale={locale} currentSlug={slug} />
            </div>
          </ScrollArea>
        </div>
      </aside>

      <div className="min-w-0 py-8 sm:py-10 lg:py-12">
        <div className="mx-auto w-full max-w-[68ch]">
          <Breadcrumbs slug={slug} locale={locale} />
          <TableOfContents entries={toc} locale={locale} variant="mobile" />

          <article
            data-pagefind-body
            data-pagefind-meta={activeProduct ? `product:${activeProduct.name}` : undefined}
          >
            <header className="mb-8 border-b border-border pb-6">
              <h1 className="text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.2] font-semibold tracking-[-0.025em] text-foreground text-balance">
                {title}
              </h1>
              <p className="mt-3 text-[1.0625rem] leading-[1.65] text-muted-foreground text-pretty">
                {description}
              </p>
            </header>

            <div className="judex-prose">{children}</div>
          </article>

          <div data-pagefind-ignore>
            <Pagination slug={slug} locale={locale} />

            {editUrl && (
              <div className="mt-6 flex items-center">
                <a
                  href={editHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-8 items-center gap-1.5 text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <SquarePenIcon className="size-3.5" aria-hidden="true" />
                  <span>{dict.editOnGitHub}</span>
                  <span className="sr-only"> {common.nav.externalHint}</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      <aside data-pagefind-ignore className="hidden xl:block">
        <div className="sticky top-14 h-[calc(100vh-3.5rem)]">
          <ScrollArea className="h-full">
            <div className="py-12 pr-2">
              <TableOfContents entries={toc} locale={locale} variant="desktop" />
            </div>
          </ScrollArea>
        </div>
      </aside>
    </div>
  );
}
