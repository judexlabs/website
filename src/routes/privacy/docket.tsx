import { createFileRoute } from '@tanstack/react-router';
import { PrivacyDocketPage } from '@/components/pages/privacy-docket-page';
import { PRIVACY_DOCKET_DICTIONARY } from '@/i18n/dictionaries/privacy-docket';
import { buildPageHead } from '@/lib/head';

const dict = PRIVACY_DOCKET_DICTIONARY.en;

export const Route = createFileRoute('/privacy/docket')({
  head: () =>
    buildPageHead({
      title: dict.metaTitle,
      description: dict.metaDescription,
      enPath: '/privacy/docket',
      locale: 'en',
    }),
  component: EnglishPrivacyDocketRoute,
});

function EnglishPrivacyDocketRoute() {
  return <PrivacyDocketPage locale="en" />;
}
