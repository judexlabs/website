import { ArrowUpRightIcon } from 'lucide-react';
import { useLiveVersions } from '@/components/shell/versions-provider';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { SITE_CONFIG } from '@/config/site';
import { getPhilosophyPillars, getPortalProductGroups, type ProductEntry } from '@/data/products';
import { getCommonDictionary } from '@/i18n/dictionaries/common';
import { getHomeDictionary } from '@/i18n/dictionaries/home';
import type { Locale } from '@/i18n/locales';
import { toDocsPath, toSitePath } from '@/i18n/urls';
import { cn } from '@/lib/utils';

export interface HomePageProps {
  readonly locale: Locale;
}

function ProductActionLinks({
  product,
  docsLabel,
  externalHint,
}: {
  readonly product: ProductEntry;
  readonly docsLabel: string;
  readonly externalHint: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
      <a
        href={product.href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(buttonVariants({ variant: 'outline', size: 'default' }), 'px-4')}
      >
        <span>{product.primaryCtaLabel}</span>
        <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
        <span className="sr-only"> {externalHint}</span>
      </a>

      <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
        {product.docsUrl && (
          <a
            href={product.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 items-center gap-1 text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span>{docsLabel}</span>
            <ArrowUpRightIcon className="size-3" aria-hidden="true" />
            <span className="sr-only"> {externalHint}</span>
          </a>
        )}
        {product.repoUrl !== product.href && (
          <a
            href={product.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 items-center gap-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span>{product.repoLabel}</span>
            <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
            <span className="sr-only"> {externalHint}</span>
          </a>
        )}
      </div>
    </div>
  );
}

export function HomePage({ locale }: HomePageProps) {
  const versions = useLiveVersions();
  const common = getCommonDictionary(locale);
  const dict = getHomeDictionary(locale);
  const groups = getPortalProductGroups(locale, versions);
  const pipelineGroup = groups.find((group) => group.id === 'pipeline');
  const foundationGroup = groups.find((group) => group.id === 'foundation');
  const pillars = getPhilosophyPillars(locale);
  const docsHref = toDocsPath('', locale);
  const privacyHref = toSitePath('/privacy', locale);
  const charterHref = locale === 'zh-cn' ? SITE_CONFIG.charterZhUrl : SITE_CONFIG.charterUrl;

  return (
    <div className="flex flex-col">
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

            <p className="mt-7 font-mono text-xs leading-relaxed text-muted-foreground">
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

          {pipelineGroup !== undefined && (
            <div className="mt-10">
              <h3 className="font-mono text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
                {pipelineGroup.label}
              </h3>
              <ol className="mt-4 divide-y divide-border border-y border-border">
                {pipelineGroup.products.map((product) => (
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
                        <h4 className="text-xl font-semibold tracking-[-0.015em] text-foreground">
                          {product.name}
                        </h4>
                        {product.statusLabel !== null && (
                          <Badge variant="secondary" className="font-mono tabular-nums">
                            {product.statusLabel}
                          </Badge>
                        )}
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
                      <ProductActionLinks
                        product={product}
                        docsLabel={dict.products.docsLabel}
                        externalHint={common.nav.externalHint}
                      />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {foundationGroup !== undefined && (
            <div className="mt-14">
              <h3 className="font-mono text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
                {foundationGroup.label}
              </h3>
              <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {foundationGroup.products.map((product) => (
                  <li
                    key={product.id}
                    className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-card p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h4 className="text-lg font-semibold tracking-[-0.015em] text-foreground">
                          {product.name}
                        </h4>
                        {product.status === 'dev' && (
                          <Badge variant="outline" className="font-mono">
                            {dict.products.inDevBadge}
                          </Badge>
                        )}
                        {product.statusLabel !== null && (
                          <Badge variant="secondary" className="font-mono">
                            {product.statusLabel}
                          </Badge>
                        )}
                      </div>

                      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground text-pretty">
                        {product.summary}
                      </p>

                      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs text-muted-foreground">
                        {product.facts.map((fact) => (
                          <li key={fact} className="inline-flex items-center gap-2">
                            <span className="h-1 w-1 rounded-full bg-border" aria-hidden="true" />
                            <span>{fact}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <ProductActionLinks
                      product={product}
                      docsLabel={dict.products.docsLabel}
                      externalHint={common.nav.externalHint}
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section
        id="philosophy"
        aria-labelledby="philosophy-heading"
        className="scroll-mt-20 border-t border-border bg-background"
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
              href="/ecosystem.json"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'px-4 font-mono text-xs',
              )}
            >
              {dict.docs.ecosystemJson}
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
