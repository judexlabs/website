import { createFileRoute } from '@tanstack/react-router';
import { PrivacyInquestPage } from '@/components/pages/privacy-inquest-page';
import { getPrivacyDictionary } from '@/i18n/dictionaries/privacy';
import { buildPageHead } from '@/lib/head';

const dict = getPrivacyDictionary('en').inquest;

export const Route = createFileRoute('/privacy/inquest')({
  head: () =>
    buildPageHead({
      title: dict.metaTitle,
      description: dict.metaDescription,
      enPath: '/privacy/inquest',
      locale: 'en',
    }),
  component: EnglishPrivacyInquestRoute,
});

function EnglishPrivacyInquestRoute() {
  return <PrivacyInquestPage locale="en" />;
}
