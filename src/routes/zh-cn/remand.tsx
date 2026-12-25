import { createFileRoute } from '@tanstack/react-router';
import { RemandPage } from '@/components/pages/remand-page';
import { getRemandDictionary } from '@/i18n/dictionaries/remand';
import { buildPageHead } from '@/lib/head';
import { buildRemandSoftwareApplicationJsonLd } from '@/lib/product-jsonld';

const dict = getRemandDictionary('zh-cn');

export const Route = createFileRoute('/zh-cn/remand')({
  head: () =>
    buildPageHead({
      title: dict.metaTitle,
      description: dict.metaDescription,
      enPath: '/remand',
      locale: 'zh-cn',
      jsonLd: [buildRemandSoftwareApplicationJsonLd('zh-cn')],
    }),
  component: ZhCnRemandRoute,
});

function ZhCnRemandRoute() {
  return <RemandPage locale="zh-cn" />;
}
