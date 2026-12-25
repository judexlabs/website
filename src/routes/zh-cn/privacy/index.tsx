import { createFileRoute } from '@tanstack/react-router';
import { PrivacyIndexPage } from '@/components/pages/privacy-index-page';
import { getPrivacyDictionary } from '@/i18n/dictionaries/privacy';
import { buildPageHead } from '@/lib/head';

const dict = getPrivacyDictionary('zh-cn').index;

export const Route = createFileRoute('/zh-cn/privacy/')({
  head: () =>
    buildPageHead({
      title: dict.metaTitle,
      description: dict.metaDescription,
      enPath: '/privacy',
      locale: 'zh-cn',
    }),
  component: ZhCnPrivacyRoute,
});

function ZhCnPrivacyRoute() {
  return <PrivacyIndexPage locale="zh-cn" />;
}
