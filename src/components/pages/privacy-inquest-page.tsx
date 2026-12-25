import { ArrowLeftIcon, ArrowUpRightIcon, InfoIcon, ShieldCheckIcon } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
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
import {
  CHROME_DATA_USE_CERTIFICATIONS,
  EXTENSION_DATA_DISCLOSURES,
  EXTENSION_PERMISSIONS,
} from '@/data/privacy-extension';
import {
  CHROME_DATA_USE_CERTIFICATIONS_ZH,
  EXTENSION_DATA_DISCLOSURES_ZH,
  EXTENSION_PERMISSIONS_ZH,
} from '@/data/privacy-extension-zh';
import { getCommonDictionary } from '@/i18n/dictionaries/common';
import { getPrivacyDictionary } from '@/i18n/dictionaries/privacy';
import type { Locale } from '@/i18n/locales';
import { toSitePath } from '@/i18n/urls';

export interface PrivacyInquestPageProps {
  readonly locale: Locale;
}

const inlineLinkClass =
  'text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

const inlineMonoLinkClass =
  'font-mono text-sm text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

export function PrivacyInquestPage({ locale }: PrivacyInquestPageProps) {
  const dict = getPrivacyDictionary(locale).inquest;
  const common = getCommonDictionary(locale);
  const privacyIndexHref = toSitePath('/privacy', locale);
  const issuesUrl = `${SITE_CONFIG.mcpRepoUrl}/issues`;

  const disclosureRows =
    locale === 'zh-cn'
      ? EXTENSION_DATA_DISCLOSURES_ZH.map((row) => ({
          key: row.featureMode,
          featureMode: row.featureModeZh,
          dataProcessed: row.dataProcessedZh,
          transmittedOffDevice: row.transmittedOffDeviceZh,
          destination: row.destinationZh,
        }))
      : EXTENSION_DATA_DISCLOSURES.map((row) => ({
          key: row.featureMode,
          featureMode: row.featureMode,
          dataProcessed: row.dataProcessed,
          transmittedOffDevice: row.transmittedOffDevice,
          destination: row.destination,
        }));

  const permissionRows =
    locale === 'zh-cn'
      ? EXTENSION_PERMISSIONS_ZH.map((row) => ({
          permission: row.permission,
          type: row.type,
          justification: row.justificationZh,
        }))
      : EXTENSION_PERMISSIONS;

  const certifications =
    locale === 'zh-cn'
      ? CHROME_DATA_USE_CERTIFICATIONS_ZH.map((item) => ({
          key: String(item.index),
          text: item.textZh,
        }))
      : CHROME_DATA_USE_CERTIFICATIONS.map((text, index) => ({
          key: String(index),
          text,
        }));

  return (
    <div data-pagefind-body className="flex flex-col">
      <article className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
        <header className="border-b border-border pb-8">
          <a
            href={privacyIndexHref}
            className="inline-flex min-h-10 items-center gap-1.5 font-mono text-xs text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
            <span>{dict.backToPrivacy}</span>
          </a>
          <h1 className="mt-3 text-[clamp(1.875rem,3.5vw,2.5rem)] leading-[1.15] font-semibold tracking-[-0.025em] text-foreground text-balance">
            {dict.heading}
          </h1>
          <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="font-mono text-xs text-muted-foreground">{dict.packageLabel}</dt>
              <dd className="mt-1 text-foreground">{dict.packageValue}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-muted-foreground">{dict.versionLabel}</dt>
              <dd className="mt-1 font-mono text-foreground tabular-nums">{SITE_CONFIG.version}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-muted-foreground">{dict.effectiveDateLabel}</dt>
              <dd className="mt-1 text-foreground tabular-nums">{dict.effectiveDateValue}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-muted-foreground">{dict.contactsLabel}</dt>
              <dd className="mt-1 flex flex-col gap-1.5 text-foreground">
                <a
                  href={`mailto:${SITE_CONFIG.emails.privacy}`}
                  className="inline-flex min-h-6 w-fit items-center font-mono text-xs text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {SITE_CONFIG.emails.privacy}
                </a>
                <a
                  href={`mailto:${SITE_CONFIG.emails.support}`}
                  className="inline-flex min-h-6 w-fit items-center font-mono text-xs text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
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
                href="/privacy/inquest"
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

        <Alert
          role="region"
          aria-label={dict.guaranteeTitle}
          className="mt-6 border-border border-l-2 border-l-foreground bg-card px-5 py-4"
        >
          <ShieldCheckIcon aria-hidden="true" />
          <AlertTitle className="font-mono text-xs font-semibold tracking-[0.08em] text-foreground uppercase">
            {dict.guaranteeTitle}
          </AlertTitle>
          <AlertDescription className="mt-1 text-base leading-relaxed text-foreground text-pretty">
            {dict.guaranteeBeforeUrl}
            <span className="font-mono text-sm">{dict.guaranteeUrl}</span>
            {dict.guaranteeAfterUrl}
          </AlertDescription>
        </Alert>

        <div className="mt-12 space-y-12">
          <section aria-labelledby="data-summary-heading">
            <h2
              id="data-summary-heading"
              className="text-xl font-semibold tracking-[-0.015em] text-foreground text-balance"
            >
              {dict.dataSummaryHeading}
            </h2>
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="data-summary-caption"
              className="mt-4 overflow-x-auto rounded-xl border border-border bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_[data-slot=table-container]]:overflow-visible"
            >
              <Table className="min-w-[680px]">
                <TableCaption
                  id="data-summary-caption"
                  className="mt-0 caption-top border-b border-border px-4 py-3 text-left font-mono text-xs text-muted-foreground"
                >
                  {dict.dataSummaryCaption}
                </TableCaption>
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                      {dict.dataSummaryColumns.featureMode}
                    </TableHead>
                    <TableHead className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                      {dict.dataSummaryColumns.dataProcessed}
                    </TableHead>
                    <TableHead className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                      {dict.dataSummaryColumns.transmittedOffDevice}
                    </TableHead>
                    <TableHead className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                      {dict.dataSummaryColumns.destination}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {disclosureRows.map((row) => (
                    <TableRow key={row.key}>
                      <th
                        scope="row"
                        className="px-4 py-3.5 text-left align-top font-medium whitespace-normal text-foreground"
                      >
                        {row.featureMode}
                      </th>
                      <TableCell className="px-4 py-3.5 align-top whitespace-normal text-muted-foreground">
                        {row.dataProcessed}
                      </TableCell>
                      <TableCell className="px-4 py-3.5 align-top whitespace-normal text-muted-foreground">
                        {row.transmittedOffDevice}
                      </TableCell>
                      <TableCell className="px-4 py-3.5 align-top font-mono text-xs whitespace-normal text-muted-foreground">
                        {row.destination}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>

          <section aria-labelledby="permissions-heading">
            <h2
              id="permissions-heading"
              className="text-xl font-semibold tracking-[-0.015em] text-foreground text-balance"
            >
              {dict.permissionsHeading}
            </h2>
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="permissions-caption"
              className="mt-4 overflow-x-auto rounded-xl border border-border bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_[data-slot=table-container]]:overflow-visible"
            >
              <Table className="min-w-[720px]">
                <TableCaption
                  id="permissions-caption"
                  className="mt-0 caption-top border-b border-border px-4 py-3 text-left font-mono text-xs text-muted-foreground"
                >
                  {dict.permissionsCaption}
                </TableCaption>
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                      {dict.permissionsColumns.permission}
                    </TableHead>
                    <TableHead className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                      {dict.permissionsColumns.type}
                    </TableHead>
                    <TableHead className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                      {dict.permissionsColumns.justification}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {permissionRows.map((row) => (
                    <TableRow key={row.permission}>
                      <th
                        scope="row"
                        className="px-4 py-3.5 text-left align-top font-mono text-xs font-medium whitespace-nowrap text-foreground"
                      >
                        {row.permission}
                      </th>
                      <TableCell className="px-4 py-3.5 align-top">
                        <Badge
                          variant={row.type === 'host_permissions' ? 'secondary' : 'outline'}
                          className="font-mono text-[11px]"
                        >
                          {row.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-4 py-3.5 align-top leading-relaxed whitespace-normal text-muted-foreground">
                        {row.justification}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>

          <section aria-labelledby="chrome-cert-heading">
            <h2
              id="chrome-cert-heading"
              className="text-xl font-semibold tracking-[-0.015em] text-foreground text-balance"
            >
              {dict.certificationsHeading}
            </h2>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 text-base leading-relaxed text-muted-foreground">
              {certifications.map((item) => (
                <li key={item.key} className="text-foreground text-pretty">
                  {item.text}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground text-pretty">
              {dict.limitedUseBeforeStrong}
              <strong className="font-medium text-foreground">{dict.limitedUseStrong}</strong>
              {dict.limitedUseAfterStrong}
            </p>
          </section>

          <section aria-labelledby="extension-contact-heading">
            <Card className="bg-muted/30 py-6">
              <CardContent className="px-6">
                <h2
                  id="extension-contact-heading"
                  className="text-xl font-semibold tracking-[-0.015em] text-foreground text-balance"
                >
                  {dict.contactHeading}
                </h2>
                <p className="mt-3 text-base leading-[1.7] text-muted-foreground text-pretty">
                  {dict.contactParagraph1BeforeOperator}
                  <strong className="font-medium text-foreground">
                    {dict.contactParagraph1Operator}
                  </strong>
                  {dict.contactParagraph1BetweenOperatorAndPrivacyEmail}
                  <a href={`mailto:${SITE_CONFIG.emails.privacy}`} className={inlineMonoLinkClass}>
                    {SITE_CONFIG.emails.privacy}
                  </a>
                  {dict.contactParagraph1BetweenPrivacyEmailAndDays}
                  <strong className="font-medium text-foreground">
                    {dict.contactParagraph1Days}
                  </strong>
                  {dict.contactParagraph1BetweenDaysAndPolicyLink}
                  <a href={privacyIndexHref} className={inlineLinkClass}>
                    {dict.contactParagraph1PolicyLink}
                  </a>
                  {dict.contactParagraph1BetweenPolicyLinkAndMonths}
                  <strong className="font-medium text-foreground">
                    {dict.contactParagraph1Months}
                  </strong>
                  {dict.contactParagraph1AfterMonths}
                </p>
                <p className="mt-3 text-base leading-[1.7] text-muted-foreground text-pretty">
                  {dict.contactParagraph2BeforeEmail}
                  <a href={`mailto:${SITE_CONFIG.emails.support}`} className={inlineMonoLinkClass}>
                    {SITE_CONFIG.emails.support}
                  </a>
                  {dict.contactParagraph2BetweenEmailAndIssues}
                  <a
                    href={issuesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span>{dict.contactParagraph2IssuesLabel}</span>
                    <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                    <span className="sr-only"> {common.nav.externalHint}</span>
                  </a>
                  {dict.contactParagraph2AfterIssues}
                </p>
              </CardContent>
            </Card>
          </section>
        </div>
      </article>
    </div>
  );
}
