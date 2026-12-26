import { ArrowLeftIcon, InfoIcon } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SITE_CONFIG } from '@/config/site';
import { DOCKET_PRIVACY_EN } from '@/data/privacy-docket';
import { DOCKET_PRIVACY_ZH } from '@/data/privacy-docket-zh';
import { PRIVACY_DOCKET_DICTIONARY } from '@/i18n/dictionaries/privacy-docket';
import type { Locale } from '@/i18n/locales';
import { toSitePath } from '@/i18n/urls';

export interface PrivacyDocketPageProps {
  readonly locale: Locale;
}

const inlineLinkClass =
  'text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

const inlineMonoLinkClass =
  'font-mono text-xs text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

function getDisplayDataRows(locale: Locale) {
  if (locale === 'zh-cn') {
    return DOCKET_PRIVACY_ZH.dataRows.map((row) => ({
      key: row.dataCategory,
      dataCategory: row.dataCategoryZh,
      whatIsProcessed: row.whatIsProcessedZh,
      purpose: row.purposeZh,
      retention: row.retentionZh,
    }));
  }

  return DOCKET_PRIVACY_EN.dataRows.map((row) => ({
    key: row.dataCategory,
    dataCategory: row.dataCategory,
    whatIsProcessed: row.whatIsProcessed,
    purpose: row.purpose,
    retention: row.retention,
  }));
}

function getDisplaySections(locale: Locale) {
  if (locale === 'zh-cn') {
    return DOCKET_PRIVACY_ZH.sections.map((section) => ({
      id: section.id,
      heading: section.headingZh,
      paragraphs: section.paragraphsZh,
      items: section.itemsZh,
      includeDataTable: section.includeDataTable,
    }));
  }

  return DOCKET_PRIVACY_EN.sections.map((section) => ({
    id: section.id,
    heading: section.heading,
    paragraphs: section.paragraphs,
    items: section.items,
    includeDataTable: section.includeDataTable,
  }));
}

export function PrivacyDocketPage({ locale }: PrivacyDocketPageProps) {
  const dict = PRIVACY_DOCKET_DICTIONARY[locale];
  const privacyIndexHref = toSitePath('/privacy', locale);
  const termsHref =
    locale === 'zh-cn' ? `${SITE_CONFIG.docketUrl}/zh-cn/terms` : `${SITE_CONFIG.docketUrl}/terms`;
  const dataRows = getDisplayDataRows(locale);
  const sections = getDisplaySections(locale);

  return (
    <div className="flex flex-col">
      <article className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
        <header className="border-b border-border pb-8">
          <a
            href={privacyIndexHref}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
            <span>{dict.backToPrivacy}</span>
          </a>

          <h1 className="mt-5 text-[clamp(1.875rem,3.5vw,2.5rem)] leading-[1.15] font-semibold tracking-[-0.025em] text-foreground text-balance">
            {dict.heading}
          </h1>

          <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="font-mono text-xs text-muted-foreground">{dict.serviceLabel}</dt>
              <dd className="mt-1 font-mono text-xs font-medium text-foreground">
                {dict.serviceValue}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-muted-foreground">{dict.effectiveDateLabel}</dt>
              <dd className="mt-1 text-foreground tabular-nums">{dict.effectiveDateValue}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-muted-foreground">{dict.contactsLabel}</dt>
              <dd className="mt-1 flex flex-col gap-0.5">
                <a href={`mailto:${SITE_CONFIG.emails.privacy}`} className={inlineMonoLinkClass}>
                  {SITE_CONFIG.emails.privacy}
                </a>
                <a href={`mailto:${SITE_CONFIG.emails.support}`} className={inlineMonoLinkClass}>
                  {SITE_CONFIG.emails.support}
                </a>
              </dd>
            </div>
          </dl>
        </header>

        {locale === 'zh-cn' && (
          <Alert role="note" className="mt-8 border-border bg-muted/40 px-4 py-3.5">
            <InfoIcon aria-hidden="true" />
            <AlertTitle className="font-mono text-xs font-semibold tracking-[0.04em]">
              {dict.controllingAlert.title}
            </AlertTitle>
            <AlertDescription className="text-sm leading-relaxed text-muted-foreground">
              {dict.controllingAlert.beforeLink}
              <a
                href="/privacy/docket"
                hrefLang="en"
                lang="en"
                className="font-mono text-xs font-medium text-foreground underline underline-offset-4"
              >
                {dict.controllingAlert.linkLabel}
              </a>
              {dict.controllingAlert.afterLink}
            </AlertDescription>
          </Alert>
        )}

        <div className="mt-12 space-y-12">
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2
                id={section.id}
                className="text-xl font-semibold tracking-[-0.015em] text-foreground text-balance"
              >
                {section.heading}
              </h2>
              <div className="mt-3 space-y-3 text-base leading-[1.7] text-muted-foreground">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-pretty">
                    {paragraph}
                  </p>
                ))}
              </div>
              {section.items !== undefined && (
                <ul className="mt-3 list-disc space-y-2.5 pl-5 text-base leading-[1.7] text-muted-foreground">
                  {section.items.map((item) => (
                    <li key={item} className="text-pretty">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
              {section.includeDataTable === true && (
                <div
                  role="region"
                  aria-labelledby="docket-data-caption"
                  className="mt-5 overflow-x-auto rounded-lg border border-border bg-card"
                >
                  <Table className="min-w-[680px]">
                    <TableCaption id="docket-data-caption" className="sr-only">
                      {dict.dataTableCaption}
                    </TableCaption>
                    <TableHeader>
                      <TableRow className="bg-muted/40 hover:bg-muted/40">
                        <TableHead className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                          {dict.dataTableColumns.dataCategory}
                        </TableHead>
                        <TableHead className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                          {dict.dataTableColumns.whatIsProcessed}
                        </TableHead>
                        <TableHead className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                          {dict.dataTableColumns.purpose}
                        </TableHead>
                        <TableHead className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                          {dict.dataTableColumns.retention}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dataRows.map((row) => (
                        <TableRow key={row.key}>
                          <th
                            scope="row"
                            className="px-4 py-3.5 text-left align-top text-sm font-medium text-foreground"
                          >
                            {row.dataCategory}
                          </th>
                          <TableCell className="px-4 py-3.5 align-top leading-relaxed whitespace-normal text-muted-foreground">
                            {row.whatIsProcessed}
                          </TableCell>
                          <TableCell className="px-4 py-3.5 align-top leading-relaxed whitespace-normal text-muted-foreground">
                            {row.purpose}
                          </TableCell>
                          <TableCell className="px-4 py-3.5 align-top leading-relaxed whitespace-normal text-muted-foreground">
                            {row.retention}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </section>
          ))}

          <section aria-labelledby="docket-related-links" className="border-t border-border pt-8">
            <h2
              id="docket-related-links"
              className="text-base font-semibold tracking-[-0.01em] text-foreground"
            >
              {dict.relatedLinksHeading}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <li>
                <a
                  href={termsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={inlineLinkClass}
                >
                  {dict.termsLinkLabel}
                </a>
              </li>
              <li>
                <a href={privacyIndexHref} className={inlineLinkClass}>
                  {dict.privacyIndexLinkLabel}
                </a>
              </li>
            </ul>
          </section>
        </div>
      </article>
    </div>
  );
}
