import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';
import { useLiveVersions } from '@/components/shell/versions-provider';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getCommonDictionary } from '@/i18n/dictionaries/common';
import { getHubData } from '@/i18n/hub';
import type { Locale } from '@/i18n/locales';
import { cn } from '@/lib/utils';

export interface DocsHubPageProps {
  readonly locale: Locale;
}

export function DocsHubPage({ locale }: DocsHubPageProps) {
  const versions = useLiveVersions();
  const hub = getHubData(locale, versions);
  const common = getCommonDictionary(locale);

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-24">
      <section className="pb-14 sm:pb-16">
        <h1 className="text-[clamp(2rem,4vw,2.875rem)] leading-[1.15] font-semibold tracking-[-0.025em] text-foreground text-balance">
          {hub.title}
        </h1>
        <p className="mt-4 max-w-[58ch] text-[1.0625rem] leading-[1.65] text-muted-foreground text-pretty">
          {hub.tagline}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href={hub.primaryAction.href}
            className={cn(buttonVariants({ variant: 'default', size: 'lg' }), 'gap-2')}
          >
            <span>{hub.primaryAction.label}</span>
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </a>
          <a
            href={hub.secondaryAction.href}
            className={cn(
              buttonVariants({ variant: 'outline', size: 'lg' }),
              'font-mono text-[0.8125rem]',
            )}
          >
            {hub.secondaryAction.label}
          </a>
        </div>
      </section>

      <section id="products" className="scroll-mt-20 border-t border-border pt-12">
        <h2 className="mb-5 font-mono text-[0.6875rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          {hub.productsHeading}
        </h2>

        <div className="flex flex-col gap-6">
          {hub.productCards.map((card) => (
            <Card key={card.id} className="gap-0 p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h3 className="text-[1.375rem] leading-tight font-semibold tracking-[-0.015em] text-foreground">
                    {card.title}
                  </h3>
                  <span className="font-mono text-xs text-muted-foreground">{card.stage}</span>
                </div>
                <Badge variant="outline" className="font-mono tabular-nums">
                  {card.badge}
                </Badge>
              </div>

              <p className="mt-3 max-w-[64ch] text-[0.9375rem] leading-[1.65] text-muted-foreground text-pretty">
                {card.summary}
              </p>

              <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {card.quickLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-10 items-center justify-between gap-2 rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span>{link.label}</span>
                      <span className="flex shrink-0 items-center">
                        <ArrowUpRightIcon
                          className="size-3.5 text-muted-foreground group-hover:text-foreground"
                          aria-hidden="true"
                        />
                        <span className="sr-only"> {common.nav.externalHint}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <a
                  href={card.cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-8 items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span>{card.cta.label}</span>
                  <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                  <span className="sr-only"> {common.nav.externalHint}</span>
                </a>
                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href={card.llmsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-8 items-center gap-1 font-mono text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span>{card.llmsLabel}</span>
                    <ArrowUpRightIcon className="size-3" aria-hidden="true" />
                    <span className="sr-only"> {common.nav.externalHint}</span>
                  </a>
                  <a
                    href={card.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-8 items-center gap-1 text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span>{card.repoLabel}</span>
                    <ArrowUpRightIcon className="size-3" aria-hidden="true" />
                    <span className="sr-only"> {common.nav.externalHint}</span>
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-xl border border-border bg-muted/30 p-6 sm:p-7">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-foreground">
          {hub.agentBand.heading}
        </h2>
        <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-muted-foreground text-pretty">
          {hub.agentBand.description}
        </p>
        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {hub.agentBand.links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target={link.external ? '_blank' : undefined}
                rel={link.external ? 'noopener noreferrer' : undefined}
                className="flex h-full flex-col gap-1 rounded-lg border border-border bg-background px-4 py-3.5 transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="inline-flex items-center gap-1 font-mono text-[0.8125rem] font-medium text-foreground">
                  <span>{link.label}</span>
                  {link.external && (
                    <>
                      <ArrowUpRightIcon
                        className="size-3 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span className="sr-only"> {common.nav.externalHint}</span>
                    </>
                  )}
                </span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  {link.description}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
