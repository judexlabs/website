import { createFileRoute } from '@tanstack/react-router';
import { InquestPage } from '@/components/pages/inquest-page';
import { getInquestDictionary } from '@/i18n/dictionaries/inquest';
import { buildPageHead } from '@/lib/head';
import { buildInquestSoftwareApplicationJsonLd } from '@/lib/product-jsonld';

const dict = getInquestDictionary('zh-cn');

export const Route = createFileRoute('/zh-cn/inquest')({
  head: () =>
    buildPageHead({
      title: dict.metaTitle,
      description: dict.metaDescription,
      enPath: '/inquest',
      locale: 'zh-cn',
      jsonLd: [buildInquestSoftwareApplicationJsonLd('zh-cn')],
    }),
  component: ZhCnInquestRoute,
});

function ZhCnInquestRoute() {
  return <InquestPage locale="zh-cn" />;
}
