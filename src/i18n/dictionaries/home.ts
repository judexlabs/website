import { SITE_CONFIG } from '@/config/site';
import type { Locale } from '@/i18n/locales';
import { STATIC_LIVE_VERSIONS, type LiveVersions } from '@/lib/live-versions';

export interface HomeDictionary {
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly hero: {
    readonly heading: string;
    readonly lead: string;
    readonly exploreProducts: string;
    readonly readDocs: string;
    readonly metaLine: string;
  };
  readonly products: {
    readonly heading: string;
    readonly lead: string;
    readonly docsLabel: string;
  };
  readonly philosophy: {
    readonly heading: string;
    readonly readCharter: string;
  };
  readonly docs: {
    readonly heading: string;
    readonly leadBeforeCode: string;
    readonly leadCode: string;
    readonly leadAfterCode: string;
    readonly openDocs: string;
    readonly llmsTxt: string;
    readonly privacyCommitments: string;
  };
}

export const HOME_DICTIONARY: Readonly<Record<Locale, HomeDictionary>> = {
  en: {
    metaTitle: 'Judex Labs — Quality and taste infrastructure for the AI era',
    metaDescription:
      'Codifying master-craft standards and engineering rigor across Docket, Remand, Inquest, and Assize — quality and taste infrastructure for serious builders and AI coding agents.',
    hero: {
      heading: 'Quality and taste infrastructure for the AI era.',
      lead: 'AI collapsed the cost of generating ideas, code, and interfaces — while pulling outputs toward mean-reversion slop. Judex Labs codifies master-craft standards into executable infrastructure across idea falsification, verification gates, live-DOM inspection, and controlled evals so serious builders ship extraordinary work on the first pass.',
      exploreProducts: 'Explore Products',
      readDocs: 'Read Documentation',
      metaLine: `Docket · Remand ${SITE_CONFIG.remandVersion} · Inquest ${SITE_CONFIG.version} · Assize · Open standards · Zero tracking`,
    },
    products: {
      heading: 'Four standards across the builder loop.',
      lead: 'Software and digital products are our first proving ground — pairing deterministic hard evidence with open, machine-readable contracts for serious builders and coding agents.',
      docsLabel: 'Docs',
    },
    philosophy: {
      heading: 'Strict on the work. Built for the builder.',
      readCharter: 'Read the Charter',
    },
    docs: {
      heading: 'Complete documentation & agent indexes live at judexlabs.com/docs.',
      leadBeforeCode:
        'Read bilingual English and Simplified Chinese guides, rule specifications, configuration schemas, and machine-readable ',
      leadCode: '/llms.txt',
      leadAfterCode: ' corpora generated from one source of truth.',
      openDocs: 'Open Docs Hub',
      llmsTxt: '/llms.txt',
      privacyCommitments: 'Privacy Commitments',
    },
  },
  'zh-cn': {
    metaTitle: 'Judex Labs — AI 时代的质量与品味基础设施',
    metaDescription:
      '横跨 Docket、Remand、Inquest 与 Assize 将大师级标准与工程纪律编码为可执行系统——面向严肃建造者与 AI 编码 Agent 的质量与品味基础设施。',
    hero: {
      heading: 'AI 时代的质量与品味基础设施。',
      lead: 'AI 把生成创意、代码与界面的成本压到了地板，却天然把产出拉向均值平庸。Judex Labs 将大师级的标准、品味与工程纪律编码为可执行基础设施，贯通想法证伪、交付门禁、浏览器实景与持续评测，帮助严肃的建造者与精干团队借助 AI 一次性交付经得起世界检验的作品。',
      exploreProducts: '探索产品',
      readDocs: '阅读文档',
      metaLine: `Docket · Remand ${SITE_CONFIG.remandVersion} · Inquest ${SITE_CONFIG.version} · Assize · 开放标准 · 零追踪`,
    },
    products: {
      heading: '贯穿造物闭环的四道精密标尺。',
      lead: '软件与数字产品是我们的第一战场——每一环都将确定性硬证据与开放、机器可读的契约结合，同时服务严肃建造者与编码 Agent。',
      docsLabel: '文档',
    },
    philosophy: {
      heading: '对产出极度严苛，立场始终托举创作者。',
      readCharter: '阅读组织宪章',
    },
    docs: {
      heading: '完整文档与 Agent 索引统一托管于 judexlabs.com/docs。',
      leadBeforeCode: '阅读从单一信源生成的中英双语指南、规则规范、配置 Schema 与机器可读的 ',
      leadCode: '/llms.txt',
      leadAfterCode: ' 语料。',
      openDocs: '进入文档中心',
      llmsTxt: '/llms.txt',
      privacyCommitments: '隐私承诺',
    },
  },
};

export function getHomeDictionary(
  locale: Locale,
  versions: LiveVersions = STATIC_LIVE_VERSIONS,
): HomeDictionary {
  const base = HOME_DICTIONARY[locale];
  if (versions.remand.cli === SITE_CONFIG.remandVersion) {
    return base;
  }

  const metaLine =
    locale === 'zh-cn'
      ? `Docket · Remand ${versions.remand.cli} · Inquest ${SITE_CONFIG.version} · Assize · 开放标准 · 零追踪`
      : `Docket · Remand ${versions.remand.cli} · Inquest ${SITE_CONFIG.version} · Assize · Open standards · Zero tracking`;

  return {
    ...base,
    hero: {
      ...base.hero,
      metaLine,
    },
  };
}
