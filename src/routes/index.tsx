import { createFileRoute } from '@tanstack/react-router';
import { HomePage } from '@/components/pages/home-page';
import { getHomeDictionary } from '@/i18n/dictionaries/home';
import { buildPageHead } from '@/lib/head';

const dict = getHomeDictionary('en');

export const Route = createFileRoute('/')({
  head: () =>
    buildPageHead({
      title: dict.metaTitle,
      description: dict.metaDescription,
      enPath: '/',
      locale: 'en',
    }),
  component: EnglishHomeRoute,
});

function EnglishHomeRoute() {
  return <HomePage locale="en" />;
}
