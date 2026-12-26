import { SITE_CONFIG } from '@/config/site';
import { EXTENSION_PERMISSIONS } from '@/data/privacy-extension';
import type { Locale } from '@/i18n/locales';

export interface PrivacyDictionary {
  readonly index: {
    readonly metaTitle: string;
    readonly metaDescription: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly effectiveDateLabel: string;
    readonly effectiveDateValue: string;
    readonly operatorLabel: string;
    readonly operatorValue: string;
    readonly contactLabel: string;
    readonly productPoliciesHeading: string;
    readonly productPoliciesLead: string;
    readonly inquestCardTitle: string;
    readonly inquestCardMeta: string;
    readonly docketCardTitle: string;
    readonly docketCardMeta: string;
    readonly readPolicy: string;
    readonly scopeHeading: string;
    readonly scopeBeforeDomain: string;
    readonly scopeDomain: string;
    readonly scopeBetween: string;
    readonly scopeLinkLabel: string;
    readonly scopeAfterLink: string;
    readonly websiteDataHeading: string;
    readonly websiteDataLeadBeforeDomain: string;
    readonly websiteDataLeadAfterDomain: string;
    readonly websiteDataCloudflare: string;
    readonly correspondenceHeading: string;
    readonly correspondenceBeforeEmails: string;
    readonly correspondenceComma: string;
    readonly correspondenceOr: string;
    readonly correspondenceAfterEmails: string;
    readonly operatorRightsHeading: string;
    readonly operatorItemLabel: string;
    readonly operatorItemBody: string;
    readonly retentionItemLabel: string;
    readonly retentionBeforeEmails: string;
    readonly retentionBetweenEmails: string;
    readonly retentionBeforeMonths: string;
    readonly retentionMonths: string;
    readonly retentionAfterMonths: string;
    readonly rightsItemLabel: string;
    readonly rightsBeforeEmail: string;
    readonly rightsBetweenEmailAndDays: string;
    readonly rightsDays: string;
    readonly rightsAfterDays: string;
    readonly updatesHeading: string;
    readonly updatesBody: string;
  };
  readonly inquest: {
    readonly metaTitle: string;
    readonly metaDescription: string;
    readonly backToPrivacy: string;
    readonly heading: string;
    readonly packageLabel: string;
    readonly packageValue: string;
    readonly effectiveDateLabel: string;
    readonly effectiveDateValue: string;
    readonly contactsLabel: string;
    readonly controllingAlert: {
      readonly title: string;
      readonly beforeLink: string;
      readonly linkLabel: string;
      readonly afterLink: string;
    };
    readonly guaranteeTitle: string;
    readonly guaranteeBeforeUrl: string;
    readonly guaranteeUrl: string;
    readonly guaranteeAfterUrl: string;
    readonly dataSummaryHeading: string;
    readonly dataSummaryCaption: string;
    readonly dataSummaryColumns: {
      readonly featureMode: string;
      readonly dataProcessed: string;
      readonly transmittedOffDevice: string;
      readonly destination: string;
    };
    readonly permissionsHeading: string;
    readonly permissionsCaption: string;
    readonly permissionsColumns: {
      readonly permission: string;
      readonly type: string;
      readonly justification: string;
    };
    readonly certificationsHeading: string;
    readonly limitedUseBeforeStrong: string;
    readonly limitedUseStrong: string;
    readonly limitedUseAfterStrong: string;
    readonly contactHeading: string;
    readonly contactParagraph1BeforeOperator: string;
    readonly contactParagraph1Operator: string;
    readonly contactParagraph1BetweenOperatorAndPrivacyEmail: string;
    readonly contactParagraph1BetweenPrivacyEmailAndDays: string;
    readonly contactParagraph1Days: string;
    readonly contactParagraph1BetweenDaysAndPolicyLink: string;
    readonly contactParagraph1PolicyLink: string;
    readonly contactParagraph1BetweenPolicyLinkAndMonths: string;
    readonly contactParagraph1Months: string;
    readonly contactParagraph1AfterMonths: string;
    readonly contactParagraph2BeforeEmail: string;
    readonly contactParagraph2BetweenEmailAndIssues: string;
    readonly contactParagraph2IssuesLabel: string;
    readonly contactParagraph2AfterIssues: string;
  };
}

const permissionCount = EXTENSION_PERMISSIONS.length;

export const PRIVACY_DICTIONARY: Readonly<Record<Locale, PrivacyDictionary>> = {
  en: {
    index: {
      metaTitle: 'Privacy Policy — Judex Labs',
      metaDescription:
        'Judex Labs privacy policy for judexlabs.com and general communications. Zero third-party tracking, local-first products, and global user rights.',
      eyebrow: 'Legal / General Policy',
      heading: 'Judex Labs Privacy Policy',
      effectiveDateLabel: 'Effective Date',
      effectiveDateValue: SITE_CONFIG.effectiveDate,
      operatorLabel: 'Operator',
      operatorValue: 'Judex Labs (independent developer project)',
      contactLabel: 'Privacy Contact',
      productPoliciesHeading: 'Product-Specific Privacy Policies',
      productPoliciesLead:
        'Products with distinct local or browser data-handling models publish dedicated disclosures that take precedence over this general policy.',
      inquestCardTitle: 'Inquest Browser Extension',
      inquestCardMeta: 'Zero Inquest telemetry · Local-first browser extension',
      docketCardTitle: 'Docket',
      docketCardMeta: 'Accounts, OAuth tokens, API keys, BYOK, and public CC BY-SA 4.0 archive',
      readPolicy: 'Read policy',
      scopeHeading: '1. Scope',
      scopeBeforeDomain: 'This policy covers ',
      scopeDomain: 'judexlabs.com',
      scopeBetween:
        ' and general communications sent to Judex Labs. For details about how the Inquest browser extension processes page DOM data, permissions, and optional user-configured endpoints, refer to the ',
      scopeLinkLabel: 'Inquest Browser Extension Privacy Policy',
      scopeAfterLink: '.',
      websiteDataHeading: '2. Website Data Processing',
      websiteDataLeadBeforeDomain: 'Version 1 of ',
      websiteDataLeadAfterDomain:
        ' does not run third-party tracking scripts, advertising pixels, behavioral telemetry, or tracking cookies. Typography assets (Inter and JetBrains Mono) are self-hosted with the site so visiting this site sends no requests to external font CDNs.',
      websiteDataCloudflare:
        "Static assets are delivered and protected by Cloudflare. As part of standard edge routing, DDoS mitigation, and transport security, Cloudflare may process transient network metadata (such as IP address, TLS negotiation details, and HTTP request headers) under Cloudflare's own privacy policy.",
      correspondenceHeading: '3. Email & Support Correspondence',
      correspondenceBeforeEmails: 'Messages sent to ',
      correspondenceComma: ', ',
      correspondenceOr: ', or ',
      correspondenceAfterEmails:
        ' are forwarded via Cloudflare Email Routing to the Judex Labs maintainer inbox and are used strictly to reply to and resolve your inquiry.',
      operatorRightsHeading: '4. Operator, Retention & Global Rights',
      operatorItemLabel: 'Operator:',
      operatorItemBody:
        'Judex Labs operates as an independent developer project and does not claim a registered corporate entity.',
      retentionItemLabel: 'Retention:',
      retentionBeforeEmails: 'Direct emails sent to ',
      retentionBetweenEmails:
        ' are retained only as long as needed to resolve the request, and for at most ',
      retentionBeforeMonths: '',
      retentionMonths: '3 months',
      retentionAfterMonths: ' after resolution (or deleted earlier on request).',
      rightsItemLabel: 'Global Rights:',
      rightsBeforeEmail:
        'Because V1 involves no user accounts, telemetry, or tracking profiles, this policy does not impose a single rigid court-jurisdiction venue clause (governing-law terms are reserved for any future paid Terms of Service). We honor applicable global data-protection principles — including GDPR, UK GDPR, and CCPA access, correction, and deletion rights — worldwide. Send requests to ',
      rightsBetweenEmailAndDays: ' and we will respond within ',
      rightsDays: '30 days',
      rightsAfterDays: '.',
      updatesHeading: '5. Updates to This Policy',
      updatesBody:
        'When this policy changes, the updated text and a revised Effective Date will be published directly on this page.',
    },
    inquest: {
      metaTitle: 'Inquest Browser Extension Privacy Policy — Judex Labs',
      metaDescription:
        'Chrome Web Store privacy policy for the Inquest Chrome MV3 extension: zero Inquest telemetry, full permissions table, and Limited Use certifications.',
      backToPrivacy: 'Judex Labs Privacy Policy',
      heading: 'Inquest Browser Extension Privacy Policy',
      packageLabel: 'Package',
      packageValue: 'Inquest (Chrome MV3)',
      effectiveDateLabel: 'Effective Date',
      effectiveDateValue: SITE_CONFIG.effectiveDate,
      contactsLabel: 'Contacts',
      controllingAlert: {
        title: 'Controlling English Disclosure',
        beforeLink: 'The authoritative Chrome Web Store privacy disclosure is published at ',
        linkLabel: '/privacy/inquest',
        afterLink: '.',
      },
      guaranteeTitle: 'Local-First Guarantee',
      guaranteeBeforeUrl:
        'Core audits run 100% locally in your browser with zero telemetry or analytics. Optional Judex Labs account sign-in and Pro license verification connect only to ',
      guaranteeUrl: 'https://id.judexlabs.com',
      guaranteeAfterUrl: ' and never upload webpage DOM, screenshots, SEO probes, or BYOK keys.',
      dataSummaryHeading: '1. Data Processing Summary',
      dataSummaryCaption: 'Data processed by feature mode in Inquest (Chrome MV3)',
      dataSummaryColumns: {
        featureMode: 'Feature Mode',
        dataProcessed: 'Data Processed',
        transmittedOffDevice: 'Transmitted Off-Device',
        destination: 'Destination',
      },
      permissionsHeading: '2. Permissions Explained',
      permissionsCaption: `Browser extension permissions and host permissions (${String(permissionCount)} total)`,
      permissionsColumns: {
        permission: 'Permission',
        type: 'Type',
        justification: 'Justification',
      },
      certificationsHeading: '3. Chrome Web Store Data Use Certification',
      limitedUseBeforeStrong: 'The use of information received from browser APIs adheres to the ',
      limitedUseStrong: 'Chrome Web Store Limited Use',
      limitedUseAfterStrong:
        ' requirements, including the restrictions on transfer, advertising, and unrelated processing.',
      contactHeading: '4. Operator, Retention & Contact',
      contactParagraph1BeforeOperator: 'The Inquest browser extension is maintained by ',
      contactParagraph1Operator: 'Judex Labs',
      contactParagraph1BetweenOperatorAndPrivacyEmail:
        ', an independent developer project. Privacy inquiries and access, correction, or deletion requests can be sent to ',
      contactParagraph1BetweenPrivacyEmailAndDays: '; we respond within ',
      contactParagraph1Days: '30 days',
      contactParagraph1BetweenDaysAndPolicyLink: '. Consistent with the ',
      contactParagraph1PolicyLink: 'Judex Labs Privacy Policy',
      contactParagraph1BetweenPolicyLinkAndMonths:
        ', direct support and privacy emails are kept only as long as needed to resolve the request and for at most ',
      contactParagraph1Months: '3 months',
      contactParagraph1AfterMonths: ' after resolution (or deleted earlier on request).',
      contactParagraph2BeforeEmail: 'For general support or bug reports, email ',
      contactParagraph2BetweenEmailAndIssues: ' or open an issue at ',
      contactParagraph2IssuesLabel: 'github.com/judexlabs/inquest/issues',
      contactParagraph2AfterIssues: '.',
    },
  },
  'zh-cn': {
    index: {
      metaTitle: '隐私政策 — Judex Labs',
      metaDescription:
        'judexlabs.com 及常规通信的 Judex Labs 隐私政策。零第三方追踪、本地优先产品与全球用户权利。',
      eyebrow: '法律声明 / 通用隐私政策',
      heading: 'Judex Labs 隐私政策',
      effectiveDateLabel: '生效日期',
      effectiveDateValue: '2026 年 12 月 23 日',
      operatorLabel: '运营方',
      operatorValue: 'Judex Labs（独立开发者项目）',
      contactLabel: '隐私联系邮箱',
      productPoliciesHeading: '特定产品隐私政策',
      productPoliciesLead:
        '具有独立本地或浏览器数据处理模型的产品会发布专门的隐私披露，且该专门披露优先于本通用政策适用。',
      inquestCardTitle: 'Inquest 浏览器扩展',
      inquestCardMeta: '零 Inquest 遥测 · 本地优先浏览器扩展',
      docketCardTitle: 'Docket',
      docketCardMeta: '账号、OAuth 令牌、API Key、BYOK 与 CC BY-SA 4.0 公开档案',
      readPolicy: '阅读政策',
      scopeHeading: '1. 适用范围',
      scopeBeforeDomain: '本政策适用于 ',
      scopeDomain: 'judexlabs.com',
      scopeBetween:
        ' 及发送给 Judex Labs 的常规邮件通信。关于 Inquest 浏览器扩展如何处理页面 DOM 数据、扩展权限及可选用户配置端点的详细信息，请参阅 ',
      scopeLinkLabel: 'Inquest 浏览器扩展隐私政策',
      scopeAfterLink: '。',
      websiteDataHeading: '2. 网站数据处理',
      websiteDataLeadBeforeDomain: 'V1 版本的 ',
      websiteDataLeadAfterDomain:
        ' 不运行任何第三方追踪脚本、广告像素、行为遥测或追踪型 Cookie。字体资源（Inter 与 JetBrains Mono）均随站点自托管部署，因此访问本站不会向外部字体 CDN 发送任何请求。',
      websiteDataCloudflare:
        '静态资源由 Cloudflare 分发并受其保护。作为标准边缘路由、DDoS 防护与传输安全的一部分，Cloudflare 可能会依据 Cloudflare 自身的隐私政策处理瞬时网络元数据（例如 IP 地址、TLS 协商信息及 HTTP 请求头）。',
      correspondenceHeading: '3. 邮件与支持通信',
      correspondenceBeforeEmails: '发送至 ',
      correspondenceComma: '、',
      correspondenceOr: ' 或 ',
      correspondenceAfterEmails:
        ' 的邮件会通过 Cloudflare Email Routing 转发至 Judex Labs 维护者收件箱，仅用于回复并处理您的咨询。',
      operatorRightsHeading: '4. 运营方、数据保留与全球权利',
      operatorItemLabel: '运营方：',
      operatorItemBody: 'Judex Labs 作为独立开发者项目运营，不声明为注册公司实体。',
      retentionItemLabel: '数据保留：',
      retentionBeforeEmails: '直接发送至 ',
      retentionBetweenEmails: ' 的邮件仅在处理请求所需期间内保留，且在问题解决后最多保留 ',
      retentionBeforeMonths: '',
      retentionMonths: '3 个月',
      retentionAfterMonths: '（或应用户要求提前删除）。',
      rightsItemLabel: '全球权利：',
      rightsBeforeEmail:
        '由于 V1 不涉及用户账户、遥测或追踪画像，本政策不设定单一刚性的法院管辖地条款（适用法律条款保留给未来可能推出的付费服务条款）。我们在全球范围内尊重适用的数据保护原则——包括 GDPR、UK GDPR 与 CCPA 下的访问、更正与删除权。请将请求发送至 ',
      rightsBetweenEmailAndDays: '，我们将在 ',
      rightsDays: '30 天',
      rightsAfterDays: '内回复。',
      updatesHeading: '5. 本政策的更新',
      updatesBody: '当本政策发生变更时，更新后的文本及修订后的生效日期将直接发布于本页面。',
    },
    inquest: {
      metaTitle: 'Inquest 浏览器扩展隐私政策 — Judex Labs',
      metaDescription:
        'Inquest Chrome MV3 扩展的 Chrome Web Store 隐私政策：零 Inquest 遥测、完整权限说明表及 Chrome Web Store 有限使用声明。',
      backToPrivacy: 'Judex Labs 隐私政策',
      heading: 'Inquest 浏览器扩展隐私政策',
      packageLabel: '软件包',
      packageValue: 'Inquest (Chrome MV3)',
      effectiveDateLabel: '生效日期',
      effectiveDateValue: '2026 年 12 月 23 日',
      contactsLabel: '联系方式',
      controllingAlert: {
        title: '以英文控制文本为准',
        beforeLink:
          '本页面为便于阅读提供的简体中文译本。Chrome Web Store 正式披露与具有控制效力的法律文本以发布于 ',
        linkLabel: '/privacy/inquest',
        afterLink: ' 的英文版本为准。',
      },
      guaranteeTitle: '本地优先保证',
      guaranteeBeforeUrl:
        '核心审查 100% 在您的浏览器本地运行，零遥测、零统计分析。可选的 Judex Labs 账户登录与 Pro 许可验证仅连接 ',
      guaranteeUrl: 'https://id.judexlabs.com',
      guaranteeAfterUrl: '，绝不上传网页 DOM、截图、SEO 探测或 BYOK 密钥。',
      dataSummaryHeading: '1. 数据处理摘要',
      dataSummaryCaption: 'Inquest (Chrome MV3) 各功能模式的数据处理说明',
      dataSummaryColumns: {
        featureMode: '功能模式',
        dataProcessed: '处理的数据',
        transmittedOffDevice: '是否离开设备传输',
        destination: '目标位置',
      },
      permissionsHeading: '2. 权限说明',
      permissionsCaption: `浏览器扩展权限与主机权限（共 ${String(permissionCount)} 项）`,
      permissionsColumns: {
        permission: '权限',
        type: '类型',
        justification: '用途说明',
      },
      certificationsHeading: '3. Chrome Web Store 数据使用声明',
      limitedUseBeforeStrong: '从浏览器 API 获取的信息之使用严格遵守 ',
      limitedUseStrong: 'Chrome Web Store Limited Use',
      limitedUseAfterStrong: '（有限使用）要求，包括对数据转让、广告投放及无关处理的限制。',
      contactHeading: '4. 运营方、数据保留与联系方式',
      contactParagraph1BeforeOperator: 'Inquest 浏览器扩展由独立开发者项目 ',
      contactParagraph1Operator: 'Judex Labs',
      contactParagraph1BetweenOperatorAndPrivacyEmail:
        ' 维护。隐私咨询以及访问、更正或删除请求可发送至 ',
      contactParagraph1BetweenPrivacyEmailAndDays: '；我们将在 ',
      contactParagraph1Days: '30 天',
      contactParagraph1BetweenDaysAndPolicyLink: '内回复。与 ',
      contactParagraph1PolicyLink: 'Judex Labs 隐私政策',
      contactParagraph1BetweenPolicyLinkAndMonths:
        ' 保持一致，直接发送的支持与隐私邮件仅在处理请求所需期间内保留，且在问题解决后最多保留 ',
      contactParagraph1Months: '3 个月',
      contactParagraph1AfterMonths: '（或应用户要求提前删除）。',
      contactParagraph2BeforeEmail: '如需一般技术支持或报告缺陷，请发送邮件至 ',
      contactParagraph2BetweenEmailAndIssues: ' 或前往 ',
      contactParagraph2IssuesLabel: 'github.com/judexlabs/inquest/issues',
      contactParagraph2AfterIssues: ' 提交 Issue。',
    },
  },
};

export function getPrivacyDictionary(locale: Locale): PrivacyDictionary {
  return PRIVACY_DICTIONARY[locale];
}
