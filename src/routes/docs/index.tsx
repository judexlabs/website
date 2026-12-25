import { createFileRoute } from '@tanstack/react-router';
import { DocsHubPage } from '@/components/pages/docs-hub-page';
import { getHubData } from '@/i18n/hub';
import { buildPageHead } from '@/lib/head';

const hub = getHubData('en');

export const Route = createFileRoute('/docs/')({
  head: () =>
    buildPageHead({
      title: hub.title,
      description: hub.description,
      enPath: '/docs',
      locale: 'en',
    }),
  component: EnglishDocsHubRoute,
});

function EnglishDocsHubRoute() {
  return <DocsHubPage locale="en" />;
}
