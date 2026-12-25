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
    metaTitle: 'Judex Labs — Deterministic verification for the AI Agent era',
    metaDescription:
      'Deterministic falsification, verification gating, and live-DOM inspection across Docket, Remand, and Inquest — built for engineers and AI coding agents.',
    hero: {
      heading: 'The ruthless judge for the AI Agent era.',
      lead: 'AI coding agents collapsed the cost of generating ideas, code, and interfaces — making unverified output the real bottleneck. Judex Labs builds deterministic verification gates across the full loop: before code, at the gate, and in the browser.',
      exploreProducts: 'Explore Products',
      readDocs: 'Read Documentation',
      metaLine: `Docket · Remand ${SITE_CONFIG.remandVersion} · Inquest ${SITE_CONFIG.version} · Zero Judex Labs tracking`,
    },
    products: {
      heading: 'Three gates across the engineering loop.',
      lead: 'Every stage pairs deterministic, spec-backed verification with open machine-readable contracts for developers and coding agents.',
      docsLabel: 'Docs',
    },
    philosophy: {
      heading: 'Evidence first. Opinion second.',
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
    metaTitle: 'Judex Labs — 面向 AI Agent 时代的确定性验证基础设施',
    metaDescription:
      '横跨 Docket、Remand 与 Inquest 的确定性证伪、验证门禁与实时 DOM 审计体系——为人类工程师与 AI 编码 Agent 打造。',
    hero: {
      heading: '面向 AI Agent 时代的冷酷裁判。',
      lead: 'AI 编码 Agent 极大降低了生成创意、代码与界面的成本，使未经验证的产出成为真正的瓶颈。Judex Labs 在完整工程闭环中构建确定性验证门禁：编码之前、交付门禁与浏览器实景。',
      exploreProducts: '探索产品',
      readDocs: '阅读文档',
      metaLine: `Docket · Remand ${SITE_CONFIG.remandVersion} · Inquest ${SITE_CONFIG.version} · 零 Judex Labs 追踪`,
    },
    products: {
      heading: '贯穿工程闭环的三道门禁。',
      lead: '每个阶段都将基于规范的确定性验证与开放、机器可读的契约结合，同时服务开发者与编码 Agent。',
      docsLabel: '文档',
    },
    philosophy: {
      heading: '证据优先，观点其次。',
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
      ? `Docket · Remand ${versions.remand.cli} · Inquest ${SITE_CONFIG.version} · 零 Judex Labs 追踪`
      : `Docket · Remand ${versions.remand.cli} · Inquest ${SITE_CONFIG.version} · Zero Judex Labs tracking`;

  return {
    ...base,
    hero: {
      ...base.hero,
      metaLine,
    },
  };
}
