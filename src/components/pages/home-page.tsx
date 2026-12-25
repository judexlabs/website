import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';
import { useLiveVersions } from '@/components/shell/versions-provider';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { SITE_CONFIG } from '@/config/site';
import { getPhilosophyPillars, getPortalProducts } from '@/data/products';
import { getCommonDictionary } from '@/i18n/dictionaries/common';
import { getHomeDictionary } from '@/i18n/dictionaries/home';
import type { Locale } from '@/i18n/locales';
import { toDocsPath, toSitePath } from '@/i18n/urls';
import { cn } from '@/lib/utils';

export interface HomePageProps {
  readonly locale: Locale;
}

export function HomePage({ locale }: HomePageProps) {
  const versions = useLiveVersions();
  const common = getCommonDictionary(locale);
  const dict = getHomeDictionary(locale, versions);
  const products = getPortalProducts(locale, versions);
  const pillars = getPhilosophyPillars(locale);
  const docsHref = toDocsPath('', locale);
  const privacyHref = toSitePath('/privacy', locale);
  const charterHref = locale === 'zh-cn' ? SITE_CONFIG.charterZhUrl : SITE_CONFIG.charterUrl;

  return (
    <div data-pagefind-body className="flex flex-col">
      <section aria-labelledby="hero-heading" className="bg-background">
        <div className="mx-auto w-full max-w-6xl px-4 pt-16 pb-14 sm:px-6 sm:pt-24 sm:pb-20">
          <div className="max-w-3xl">
            <h1
              id="hero-heading"
              className="text-[clamp(2.25rem,4.8vw,3.75rem)] leading-[1.06] font-semibold tracking-[-0.032em] text-foreground text-balance"
            >
              {dict.hero.heading}
            </h1>
            <p className="mt-5 max-w-[60ch] text-[1.0625rem] leading-[1.68] text-muted-foreground text-pretty">
              {dict.hero.lead}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#products"
                className={cn(buttonVariants({ variant: 'default', size: 'lg' }), 'px-4.5')}
              >
                {dict.hero.exploreProducts}
              </a>
              <a
                href={docsHref}
                className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'px-4.5')}
              >
                {dict.hero.readDocs}
              </a>
            </div>

            <p className="mt-7 font-mono text-xs leading-relaxed text-muted-foreground tabular-nums">
              {dict.hero.metaLine}
            </p>
          </div>
        </div>
      </section>

      <section
        id="products"
        aria-labelledby="products-heading"
        className="scroll-mt-20 border-t border-border bg-background"
      >
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <h2
              id="products-heading"
              className="text-2xl font-semibold tracking-[-0.02em] text-foreground text-balance sm:text-3xl"
            >
              {dict.products.heading}
            </h2>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground text-pretty">
              {dict.products.lead}
            </p>
          </div>

          <ol className="mt-10 divide-y divide-border border-y border-border">
            {products.map((product) => (
              <li
                key={product.id}
                className="grid grid-cols-1 gap-5 py-8 sm:py-10 lg:grid-cols-[11rem_minmax(0,1fr)_14rem] lg:items-start lg:gap-8"
              >
                <div className="flex items-baseline gap-3 lg:flex-col lg:gap-1">
                  <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                    {product.stageNumber}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {product.stageLabel}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <h3 className="text-xl font-semibold tracking-[-0.015em] text-foreground">
                      {product.name}
                    </h3>
                    <Badge variant="secondary" className="font-mono tabular-nums">
                      {product.statusLabel}
                    </Badge>
                  </div>

                  <p className="mt-2.5 max-w-[64ch] text-[0.9375rem] leading-[1.65] text-muted-foreground text-pretty">
                    {product.summary}
                  </p>

                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-xs text-muted-foreground">
                    {product.facts.map((fact) => (
                      <li key={fact} className="inline-flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-border" aria-hidden="true" />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 lg:flex-col lg:items-end lg:gap-2.5">
                  <a
                    href={product.href}
                    target={product.external ? '_blank' : undefined}
                    rel={product.external ? 'noopener noreferrer' : undefined}
                    className={cn(buttonVariants({ variant: 'outline', size: 'default' }), 'px-4')}
                  >
                    <span>{product.primaryCtaLabel}</span>
                    {product.external ? (
                      <>
                        <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                        <span className="sr-only"> {common.nav.externalHint}</span>
                      </>
                    ) : (
                      <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                    )}
                  </a>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-medium lg:justify-end">
                    {product.docsUrl && (
                      <a
                        href={product.docsUrl}
                        className="inline-flex min-h-8 items-center text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {dict.products.docsLabel}
                      </a>
                    )}
                    <a
                      href={product.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-8 items-center gap-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span>{product.repoLabel}</span>
                      <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                      <span className="sr-only"> {common.nav.externalHint}</span>
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="philosophy"
        aria-labelledby="philosophy-heading"
        className="scroll-mt-20 bg-background"
      >
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2
              id="philosophy-heading"
              className="text-2xl font-semibold tracking-[-0.02em] text-foreground text-balance sm:text-3xl"
            >
              {dict.philosophy.heading}
            </h2>
            <a
              href={charterHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-8 items-center gap-1 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span>{dict.philosophy.readCharter}</span>
              <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
              <span className="sr-only"> {common.nav.externalHint}</span>
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 border-t border-border pt-8 md:grid-cols-3">
            {pillars.map((pillar) => (
              <article key={pillar.index} className="flex flex-col gap-2">
                <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
                  {pillar.index}
                </span>
                <h3 className="text-base font-semibold tracking-[-0.01em] text-foreground">
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                  {pillar.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="docs-heading" className="border-t border-border bg-muted/40">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2
              id="docs-heading"
              className="text-xl font-semibold tracking-[-0.015em] text-foreground text-balance sm:text-2xl"
            >
              {dict.docs.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">
              {dict.docs.leadBeforeCode}
              <code className="font-mono text-foreground">{dict.docs.leadCode}</code>
              {dict.docs.leadAfterCode}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
            <a
              href={docsHref}
              className={cn(buttonVariants({ variant: 'default', size: 'lg' }), 'px-4.5')}
            >
              {dict.docs.openDocs}
            </a>
            <a
              href="/llms.txt"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'px-4 font-mono text-xs',
              )}
            >
              {dict.docs.llmsTxt}
            </a>
            <a
              href={privacyHref}
              className={cn(buttonVariants({ variant: 'link', size: 'lg' }), 'px-2')}
            >
              {dict.docs.privacyCommitments}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
