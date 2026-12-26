import type { Locale } from '@/i18n/locales';

export interface CommonDictionary {
  readonly brandName: string;
  readonly skipToContent: string;
  readonly nav: {
    readonly primaryAria: string;
    readonly products: string;
    readonly docs: string;
    readonly remand: string;
    readonly inquest: string;
    readonly assize: string;
    readonly docket: string;
    readonly github: string;
    readonly privacy: string;
    readonly inquestPrivacy: string;
    readonly install: string;
    readonly openMenu: string;
    readonly menuTitle: string;
    readonly footerAria: string;
    readonly externalHint: string;
    readonly llmsTxt: string;
    readonly productSubtitles: {
      readonly docket: string;
      readonly remand: string;
      readonly inquest: string;
      readonly assize: string;
    };
  };
  readonly search: {
    readonly label: string;
    readonly ariaLabel: string;
    readonly shortcut: string;
  };
  readonly theme: {
    readonly label: string;
    readonly ariaLabel: string;
    readonly light: string;
    readonly dark: string;
    readonly system: string;
  };
  readonly locale: {
    readonly switchAria: string;
    readonly targetShort: string;
    readonly targetLabel: string;
  };
  readonly copy: {
    readonly label: string;
    readonly copied: string;
    readonly error: string;
  };
  readonly footer: {
    readonly copyright: string;
  };
  readonly notFound: {
    readonly metaTitle: string;
    readonly metaDescription: string;
    readonly heading: string;
    readonly body: string;
    readonly returnHome: string;
    readonly externalLinksAria: string;
  };
}

export const COMMON_DICTIONARY: Readonly<Record<Locale, CommonDictionary>> = {
  en: {
    brandName: 'Judex Labs',
    skipToContent: 'Skip to content',
    nav: {
      primaryAria: 'Primary navigation',
      products: 'Products',
      docs: 'Docs',
      remand: 'Remand',
      inquest: 'Inquest',
      assize: 'Assize',
      docket: 'Docket',
      github: 'GitHub',
      privacy: 'Privacy',
      inquestPrivacy: 'Inquest Privacy',
      install: 'Install',
      openMenu: 'Open navigation menu',
      menuTitle: 'Navigation',
      footerAria: 'Footer navigation',
      externalHint: '(opens in a new tab)',
      llmsTxt: 'llms.txt',
      productSubtitles: {
        docket: 'Before Code · Evidence docket',
        remand: 'At the Gate · Verification gate',
        inquest: 'In the Browser · Live-DOM judge',
        assize: 'Continuous Evals · Ablation engine',
      },
    },
    search: {
      label: 'Search',
      ariaLabel: 'Search documentation and site',
      shortcut: '⌘K',
    },
    theme: {
      label: 'Theme',
      ariaLabel: 'Theme',
      light: 'Light',
      dark: 'Dark',
      system: 'System',
    },
    locale: {
      switchAria: 'Switch language to Simplified Chinese',
      targetShort: '中文',
      targetLabel: '简体中文',
    },
    copy: {
      label: 'Copy',
      copied: 'Copied',
      error: 'Copy failed',
    },
    footer: {
      copyright: 'Judex Labs — 2026',
    },
    notFound: {
      metaTitle: '404 — Page Not Found | Judex Labs',
      metaDescription: 'The requested page could not be found on judexlabs.com.',
      heading: 'Page not found',
      body: 'The address you requested does not exist on judexlabs.com. Return to the main portal or jump directly to a product, documentation, or source repository.',
      returnHome: 'Return Home',
      externalLinksAria: 'Additional recovery links',
    },
  },
  'zh-cn': {
    brandName: 'Judex Labs',
    skipToContent: '跳至正文',
    nav: {
      primaryAria: '主导航',
      products: '产品',
      docs: '文档',
      remand: 'Remand',
      inquest: 'Inquest',
      assize: 'Assize',
      docket: 'Docket',
      github: 'GitHub',
      privacy: '隐私政策',
      inquestPrivacy: 'Inquest 隐私',
      install: '安装',
      openMenu: '打开导航菜单',
      menuTitle: '导航',
      footerAria: '页脚导航',
      externalHint: '（在新标签页中打开）',
      llmsTxt: 'llms.txt',
      productSubtitles: {
        docket: '编码之前 · 证据案卷',
        remand: '交付门禁 · 确定性验证',
        inquest: '浏览器实景 · 实时 DOM 审查',
        assize: '持续评测 · 消融基准引擎',
      },
    },
    search: {
      label: '搜索',
      ariaLabel: '搜索文档与站点',
      shortcut: '⌘K',
    },
    theme: {
      label: '主题',
      ariaLabel: '切换主题',
      light: '浅色',
      dark: '深色',
      system: '跟随系统',
    },
    locale: {
      switchAria: '切换语言为 English',
      targetShort: 'EN',
      targetLabel: 'English',
    },
    copy: {
      label: '复制',
      copied: '已复制',
      error: '复制失败',
    },
    footer: {
      copyright: 'Judex Labs — 2026',
    },
    notFound: {
      metaTitle: '404 — 页面未找到 | Judex Labs',
      metaDescription: '请求的页面在 judexlabs.com 上不存在。',
      heading: '页面未找到',
      body: '你访问的地址在 judexlabs.com 上不存在。你可以返回首页，或直接前往产品、文档或源码仓库。',
      returnHome: '返回首页',
      externalLinksAria: '其他入口',
    },
  },
};

export function getCommonDictionary(locale: Locale): CommonDictionary {
  return COMMON_DICTIONARY[locale];
}
