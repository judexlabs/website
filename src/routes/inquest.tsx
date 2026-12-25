import { createFileRoute } from '@tanstack/react-router';
import {
  buildInquestSoftwareApplicationJsonLd,
  InquestPage,
} from '@/components/pages/inquest-page';
import { getInquestDictionary } from '@/i18n/dictionaries/inquest';
import { buildPageHead } from '@/lib/head';

const dict = getInquestDictionary('en');

export const Route = createFileRoute('/inquest')({
  head: () =>
    buildPageHead({
      title: dict.metaTitle,
      description: dict.metaDescription,
      enPath: '/inquest',
      locale: 'en',
      jsonLd: [buildInquestSoftwareApplicationJsonLd('en')],
    }),
  component: EnglishInquestRoute,
});

function EnglishInquestRoute() {
  return <InquestPage locale="en" />;
}
