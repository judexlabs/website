import { createFileRoute } from '@tanstack/react-router';
import { PrivacyInquestPage } from '@/components/pages/privacy-inquest-page';
import { getPrivacyDictionary } from '@/i18n/dictionaries/privacy';
import { buildPageHead } from '@/lib/head';

const dict = getPrivacyDictionary('zh-cn').inquest;

export const Route = createFileRoute('/zh-cn/privacy/inquest')({
  head: () =>
    buildPageHead({
      title: dict.metaTitle,
      description: dict.metaDescription,
      enPath: '/privacy/inquest',
      locale: 'zh-cn',
    }),
  component: ZhCnPrivacyInquestRoute,
});

function ZhCnPrivacyInquestRoute() {
  return <PrivacyInquestPage locale="zh-cn" />;
}
