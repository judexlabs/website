import type { Locale } from '@/i18n/locales';

export interface PrivacyDocketDictionary {
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly backToPrivacy: string;
  readonly heading: string;
  readonly serviceLabel: string;
  readonly serviceValue: string;
  readonly effectiveDateLabel: string;
  readonly effectiveDateValue: string;
  readonly contactsLabel: string;
  readonly controllingAlert: {
    readonly title: string;
    readonly beforeLink: string;
    readonly linkLabel: string;
    readonly afterLink: string;
  };
  readonly dataTableCaption: string;
  readonly dataTableColumns: {
    readonly dataCategory: string;
    readonly whatIsProcessed: string;
    readonly purpose: string;
    readonly retention: string;
  };
  readonly termsLinkLabel: string;
  readonly relatedLinksHeading: string;
  readonly privacyIndexLinkLabel: string;
}

export const PRIVACY_DOCKET_DICTIONARY: Readonly<Record<Locale, PrivacyDocketDictionary>> = {
  en: {
    metaTitle: 'Docket Privacy Policy — Judex Labs',
    metaDescription:
      'Privacy policy for Docket (docket.judexlabs.com): account sign-in, OAuth tokens, API keys, BYOK handling, exhibit verification fetches, AI evaluations, and retention.',
    backToPrivacy: 'Judex Labs Privacy Policy',
    heading: 'Docket Privacy Policy',
    serviceLabel: 'Service',
    serviceValue: 'docket.judexlabs.com',
    effectiveDateLabel: 'Effective Date',
    effectiveDateValue: '2026-12-26',
    contactsLabel: 'Contacts',
    controllingAlert: {
      title: 'Controlling English Policy',
      beforeLink: 'The authoritative English privacy policy is published at ',
      linkLabel: '/privacy/docket',
      afterLink: '.',
    },
    dataTableCaption: 'Data categories processed by Docket, purpose, and retention',
    dataTableColumns: {
      dataCategory: 'Data Category',
      whatIsProcessed: 'What Is Processed',
      purpose: 'Purpose',
      retention: 'Retention',
    },
    termsLinkLabel: 'Docket Terms of Service',
    relatedLinksHeading: 'Related Links',
    privacyIndexLinkLabel: 'Judex Labs Privacy Policy',
  },
  'zh-cn': {
    metaTitle: 'Docket 隐私政策 — Judex Labs',
    metaDescription:
      'Docket（docket.judexlabs.com）隐私政策：账号登录、OAuth 令牌、API Key、BYOK 密钥处理、证据抓取、AI 评审与数据保留说明。',
    backToPrivacy: 'Judex Labs 隐私政策',
    heading: 'Docket 隐私政策',
    serviceLabel: '服务范围',
    serviceValue: 'docket.judexlabs.com',
    effectiveDateLabel: '生效日期',
    effectiveDateValue: '2026 年 12 月 26 日',
    contactsLabel: '联系方式',
    controllingAlert: {
      title: '以英文控制文本为准',
      beforeLink: '本页面为便于阅读提供的简体中文译本。具有控制效力的法律文本以发布于 ',
      linkLabel: '/privacy/docket',
      afterLink: ' 的英文版本为准。',
    },
    dataTableCaption: 'Docket 处理的数据类别、用途与保留期限',
    dataTableColumns: {
      dataCategory: '数据类别',
      whatIsProcessed: '处理内容',
      purpose: '用途',
      retention: '保留期限',
    },
    termsLinkLabel: 'Docket 服务条款',
    relatedLinksHeading: '相关链接',
    privacyIndexLinkLabel: 'Judex Labs 隐私政策',
  },
};
