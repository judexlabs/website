import { createFileRoute } from '@tanstack/react-router';
import { DocsHubPage } from '@/components/pages/docs-hub-page';
import { getHubData } from '@/i18n/hub';
import { buildPageHead } from '@/lib/head';

const hub = getHubData('zh-cn');

export const Route = createFileRoute('/zh-cn/docs/')({
  head: () =>
    buildPageHead({
      title: hub.title,
      description: hub.description,
      enPath: '/docs',
      locale: 'zh-cn',
    }),
  component: ZhCnDocsHubRoute,
});

function ZhCnDocsHubRoute() {
  return <DocsHubPage locale="zh-cn" />;
}
