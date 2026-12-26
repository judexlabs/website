import { createFileRoute } from '@tanstack/react-router';
import { PrivacyDocketPage } from '@/components/pages/privacy-docket-page';
import { PRIVACY_DOCKET_DICTIONARY } from '@/i18n/dictionaries/privacy-docket';
import { buildPageHead } from '@/lib/head';

const dict = PRIVACY_DOCKET_DICTIONARY['zh-cn'];

export const Route = createFileRoute('/zh-cn/privacy/docket')({
  head: () =>
    buildPageHead({
      title: dict.metaTitle,
      description: dict.metaDescription,
      enPath: '/privacy/docket',
      locale: 'zh-cn',
    }),
  component: ZhCnPrivacyDocketRoute,
});

function ZhCnPrivacyDocketRoute() {
  return <PrivacyDocketPage locale="zh-cn" />;
}
