import { createFileRoute } from '@tanstack/react-router';
import { HomePage } from '@/components/pages/home-page';
import { getHomeDictionary } from '@/i18n/dictionaries/home';
import { buildPageHead } from '@/lib/head';

const dict = getHomeDictionary('zh-cn');

export const Route = createFileRoute('/zh-cn/')({
  head: () =>
    buildPageHead({
      title: dict.metaTitle,
      description: dict.metaDescription,
      enPath: '/',
      locale: 'zh-cn',
    }),
  component: ZhCnHomeRoute,
});

function ZhCnHomeRoute() {
  return <HomePage locale="zh-cn" />;
}
