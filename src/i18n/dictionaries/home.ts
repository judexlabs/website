import type { Locale } from '@/i18n/locales';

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
    readonly inDevBadge: string;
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
    readonly ecosystemJson: string;
    readonly privacyCommitments: string;
  };
}

export const HOME_DICTIONARY: Readonly<Record<Locale, HomeDictionary>> = {
  en: {
    metaTitle: 'Judex Labs — Quality and taste infrastructure for the AI era',
    metaDescription:
      'Codifying craft standards and engineering rigor across Docket, Remand, Inquest, Rubric, Miter, Assize, and Rostra — quality and taste infrastructure for serious builders and AI coding agents.',
    hero: {
      heading: 'Quality and taste infrastructure for the AI era.',
      lead: 'AI collapsed the cost of generating ideas, code, and interfaces — while pulling outputs toward mean-reversion slop. Judex Labs codifies craft standards into executable infrastructure across idea falsification, verification gates, live-DOM inspection, and foundation tooling so serious builders ship extraordinary work on the first pass.',
      exploreProducts: 'Explore Products',
      readDocs: 'Read Documentation',
      metaLine:
        'Docket · Remand · Inquest · Rubric · Miter · Assize · Rostra · Open standards · Zero tracking',
    },
    products: {
      heading: 'Seven tools across pipeline and foundation.',
      lead: 'A three-stage core pipeline from idea falsification to live-DOM verification, backed by open craft and foundation tooling with machine-readable contracts.',
      docsLabel: 'Docs',
      inDevBadge: 'In Dev',
    },
    philosophy: {
      heading: 'Strict on the work. Built for the builder.',
      readCharter: 'Read the Charter',
    },
    docs: {
      heading: 'Product documentation lives on each product site; org directory is here.',
      leadBeforeCode:
        'Browse the unified documentation directory, privacy disclosures, and machine-readable ',
      leadCode: '/llms.txt',
      leadAfterCode: ' and /ecosystem.json indexes across the Judex Labs ecosystem.',
      openDocs: 'Open Docs Directory',
      llmsTxt: '/llms.txt',
      ecosystemJson: '/ecosystem.json',
      privacyCommitments: 'Privacy Commitments',
    },
  },
  'zh-cn': {
    metaTitle: 'Judex Labs — AI 时代的质量与品味基础设施',
    metaDescription:
      '横跨 Docket、Remand、Inquest、Rubric、Miter、Assize 与 Rostra 将工艺标准与工程纪律编码为可执行系统——面向严肃建造者与 AI 编码 Agent 的质量与品味基础设施。',
    hero: {
      heading: 'AI 时代的质量与品味基础设施。',
      lead: 'AI 把生成创意、代码与界面的成本压到了地板，却天然把产出拉向均值平庸。Judex Labs 将工艺标准与工程纪律编码为可执行基础设施，贯通想法证伪、交付门禁、浏览器实景与基础工具链，帮助严肃建造者借助 AI 一次性交付经得起世界检验的作品。',
      exploreProducts: '探索产品',
      readDocs: '阅读文档',
      metaLine: 'Docket · Remand · Inquest · Rubric · Miter · Assize · Rostra · 开放标准 · 零追踪',
    },
    products: {
      heading: '覆盖核心闭环与基础设施的七款工具。',
      lead: '从想法证伪到实时 DOM 审查的三段核心闭环，辅以开放、机器可读的工艺与基础设施工具。',
      docsLabel: '文档',
      inDevBadge: '开发中',
    },
    philosophy: {
      heading: '对产出极度严苛，立场始终托举创作者。',
      readCharter: '阅读组织宪章',
    },
    docs: {
      heading: '各产品文档托管于独立子域名，此处提供统一生态索引。',
      leadBeforeCode: '浏览跨产品文档目录、隐私披露以及机器可读的 ',
      leadCode: '/llms.txt',
      leadAfterCode: ' 与 /ecosystem.json 索引。',
      openDocs: '进入文档目录',
      llmsTxt: '/llms.txt',
      ecosystemJson: '/ecosystem.json',
      privacyCommitments: '隐私承诺',
    },
  },
};

export function getHomeDictionary(locale: Locale): HomeDictionary {
  return HOME_DICTIONARY[locale];
}
