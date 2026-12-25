import { createFileRoute } from '@tanstack/react-router';
import { PrivacyIndexPage } from '@/components/pages/privacy-index-page';
import { getPrivacyDictionary } from '@/i18n/dictionaries/privacy';
import { buildPageHead } from '@/lib/head';

const dict = getPrivacyDictionary('en').index;

export const Route = createFileRoute('/privacy/')({
  head: () =>
    buildPageHead({
      title: dict.metaTitle,
      description: dict.metaDescription,
      enPath: '/privacy',
      locale: 'en',
    }),
  component: EnglishPrivacyRoute,
});

function EnglishPrivacyRoute() {
  return <PrivacyIndexPage locale="en" />;
}
