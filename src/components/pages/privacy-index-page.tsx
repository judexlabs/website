import { ArrowRightIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { SITE_CONFIG } from '@/config/site';
import { getPrivacyDictionary } from '@/i18n/dictionaries/privacy';
import type { Locale } from '@/i18n/locales';
import { toSitePath } from '@/i18n/urls';

export interface PrivacyIndexPageProps {
  readonly locale: Locale;
}

const inlineLinkClass =
  'text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

const inlineMonoLinkClass =
  'font-mono text-sm text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

export function PrivacyIndexPage({ locale }: PrivacyIndexPageProps) {
  const dict = getPrivacyDictionary(locale).index;
  const inquestPrivacyHref = toSitePath('/privacy/inquest', locale);
  const docketPrivacyHref = toSitePath('/privacy/docket', locale);

  return (
    <div className="flex flex-col">
      <article className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <header className="border-b border-border pb-8">
          <p className="font-mono text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
            {dict.eyebrow}
          </p>
          <h1 className="mt-3 text-[clamp(1.875rem,3.5vw,2.5rem)] leading-[1.15] font-semibold tracking-[-0.025em] text-foreground text-balance">
            {dict.heading}
          </h1>
          <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="font-mono text-xs text-muted-foreground">{dict.effectiveDateLabel}</dt>
              <dd className="mt-1 text-foreground tabular-nums">{dict.effectiveDateValue}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-muted-foreground">{dict.operatorLabel}</dt>
              <dd className="mt-1 text-foreground">{dict.operatorValue}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-muted-foreground">{dict.contactLabel}</dt>
              <dd className="mt-1">
                <a href={`mailto:${SITE_CONFIG.emails.privacy}`} className={inlineMonoLinkClass}>
                  {SITE_CONFIG.emails.privacy}
                </a>
              </dd>
            </div>
          </dl>
        </header>

        <section aria-labelledby="product-policies" className="mt-10">
          <h2
            id="product-policies"
            className="text-lg font-semibold tracking-[-0.015em] text-foreground"
          >
            {dict.productPoliciesHeading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">
            {dict.productPoliciesLead}
          </p>
          <a
            href={inquestPrivacyHref}
            className="mt-4 block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Card className="transition-colors hover:bg-muted/40">
              <CardContent className="flex flex-col gap-2 py-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-base font-semibold text-foreground">{dict.inquestCardTitle}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {dict.inquestCardMeta}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-medium whitespace-nowrap text-foreground">
                  <span>{dict.readPolicy}</span>
                  <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                </span>
              </CardContent>
            </Card>
          </a>
          <a
            href={docketPrivacyHref}
            className="mt-3 block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Card className="transition-colors hover:bg-muted/40">
              <CardContent className="flex flex-col gap-2 py-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-base font-semibold text-foreground">{dict.docketCardTitle}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {dict.docketCardMeta}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-medium whitespace-nowrap text-foreground">
                  <span>{dict.readPolicy}</span>
                  <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                </span>
              </CardContent>
            </Card>
          </a>
        </section>

        <div className="mt-12 space-y-10 text-base leading-[1.7] text-muted-foreground">
          <section aria-labelledby="scope">
            <h2
              id="scope"
              className="text-xl font-semibold tracking-[-0.015em] text-foreground text-balance"
            >
              {dict.scopeHeading}
            </h2>
            <p className="mt-3 text-pretty">
              {dict.scopeBeforeDomain}
              <strong className="font-medium text-foreground">{dict.scopeDomain}</strong>
              {dict.scopeBetween}
              <a href={inquestPrivacyHref} className={inlineLinkClass}>
                {dict.scopeLinkLabel}
              </a>
              {dict.scopeAfterLink}
            </p>
          </section>

          <section aria-labelledby="website-data">
            <h2
              id="website-data"
              className="text-xl font-semibold tracking-[-0.015em] text-foreground text-balance"
            >
              {dict.websiteDataHeading}
            </h2>
            <p className="mt-3 text-pretty">
              {dict.websiteDataLeadBeforeDomain}
              <strong className="font-medium text-foreground">{dict.scopeDomain}</strong>
              {dict.websiteDataLeadAfterDomain}
            </p>
            <p className="mt-3 text-pretty">{dict.websiteDataCloudflare}</p>
          </section>

          <section aria-labelledby="email-correspondence">
            <h2
              id="email-correspondence"
              className="text-xl font-semibold tracking-[-0.015em] text-foreground text-balance"
            >
              {dict.correspondenceHeading}
            </h2>
            <p className="mt-3 text-pretty">
              {dict.correspondenceBeforeEmails}
              <a href={`mailto:${SITE_CONFIG.emails.privacy}`} className={inlineMonoLinkClass}>
                {SITE_CONFIG.emails.privacy}
              </a>
              {dict.correspondenceComma}
              <a href={`mailto:${SITE_CONFIG.emails.support}`} className={inlineMonoLinkClass}>
                {SITE_CONFIG.emails.support}
              </a>
              {dict.correspondenceOr}
              <a href={`mailto:${SITE_CONFIG.emails.social}`} className={inlineMonoLinkClass}>
                {SITE_CONFIG.emails.social}
              </a>
              {dict.correspondenceAfterEmails}
            </p>
          </section>

          <section aria-labelledby="operator-rights">
            <h2
              id="operator-rights"
              className="text-xl font-semibold tracking-[-0.015em] text-foreground text-balance"
            >
              {dict.operatorRightsHeading}
            </h2>
            <ul className="mt-3 list-disc space-y-3 pl-5">
              <li className="text-pretty">
                <strong className="font-medium text-foreground">{dict.operatorItemLabel}</strong>{' '}
                {dict.operatorItemBody}
              </li>
              <li className="text-pretty">
                <strong className="font-medium text-foreground">{dict.retentionItemLabel}</strong>{' '}
                {dict.retentionBeforeEmails}
                <span className="font-mono text-sm text-foreground">
                  {SITE_CONFIG.emails.privacy}
                </span>
                {dict.correspondenceComma}
                <span className="font-mono text-sm text-foreground">
                  {SITE_CONFIG.emails.support}
                </span>
                {dict.correspondenceOr}
                <span className="font-mono text-sm text-foreground">
                  {SITE_CONFIG.emails.social}
                </span>
                {dict.retentionBetweenEmails}
                {dict.retentionBeforeMonths}
                <strong className="font-medium text-foreground">{dict.retentionMonths}</strong>
                {dict.retentionAfterMonths}
              </li>
              <li className="text-pretty">
                <strong className="font-medium text-foreground">{dict.rightsItemLabel}</strong>{' '}
                {dict.rightsBeforeEmail}
                <a href={`mailto:${SITE_CONFIG.emails.privacy}`} className={inlineMonoLinkClass}>
                  {SITE_CONFIG.emails.privacy}
                </a>
                {dict.rightsBetweenEmailAndDays}
                <strong className="font-medium text-foreground">{dict.rightsDays}</strong>
                {dict.rightsAfterDays}
              </li>
            </ul>
          </section>

          <section aria-labelledby="policy-updates">
            <h2
              id="policy-updates"
              className="text-xl font-semibold tracking-[-0.015em] text-foreground text-balance"
            >
              {dict.updatesHeading}
            </h2>
            <p className="mt-3 text-pretty">{dict.updatesBody}</p>
          </section>
        </div>
      </article>
    </div>
  );
}
