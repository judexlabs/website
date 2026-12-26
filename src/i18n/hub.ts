import { DOCS_PRODUCTS, type DocsProductId } from '@/config/products';
import { UPSTREAM_INQUEST_EXTENSION, UPSTREAM_REMAND } from '@/data/upstream';
import type { Locale } from '@/i18n/locales';
import { toDocsPath } from '@/i18n/urls';
import { STATIC_LIVE_VERSIONS, type LiveVersions } from '@/lib/live-versions';

interface HubProductCard {
  readonly id: DocsProductId;
  readonly title: string;
  readonly stage: string;
  readonly version: string;
  readonly summary: string;
  readonly repoUrl: string;
  readonly repoLabel: string;
  readonly quickLinks: ReadonlyArray<{
    readonly label: string;
    readonly href: string;
  }>;
  readonly cta: {
    readonly label: string;
    readonly href: string;
  };
}

export interface HubData {
  readonly title: string;
  readonly description: string;
  readonly tagline: string;
  readonly primaryAction: {
    readonly label: string;
    readonly href: string;
  };
  readonly secondaryAction: {
    readonly label: string;
    readonly href: string;
  };
  readonly productsHeading: string;
  readonly productCards: ReadonlyArray<HubProductCard>;
  readonly agentBand: {
    readonly heading: string;
    readonly description: string;
    readonly links: ReadonlyArray<{
      readonly label: string;
      readonly href: string;
      readonly description: string;
    }>;
  };
}

function buildProductCards(locale: Locale, versions: LiveVersions): HubProductCard[] {
  return DOCS_PRODUCTS.map((product) => ({
    id: product.id,
    title: product.name,
    stage: product.stage[locale],
    version: product.id === 'remand' ? versions.remand.cli : versions.inquest.mcp,
    summary: product.summary[locale],
    repoUrl: product.repoUrl,
    repoLabel: locale === 'zh-cn' ? 'GitHub 仓库' : 'GitHub',
    quickLinks: product.quickLinks.map((link) => ({
      label: link.label[locale],
      href: toDocsPath(link.slug, locale),
    })),
    cta: {
      label: product.cta[locale],
      href: toDocsPath(product.rootSlug, locale),
    },
  }));
}

export function getHubData(locale: Locale, versions: LiveVersions = STATIC_LIVE_VERSIONS): HubData {
  if (locale === 'zh-cn') {
    return {
      title: 'Judex Labs 文档',
      description:
        'Judex Labs 官方公开文档，涵盖 Remand 验证门禁、Inquest 浏览器扩展、确定性规则参考、MCP 服务与编码 Agent 插件。',
      tagline: '面向工程师与编码 Agent 的确定性验证门禁、实时 DOM 审计文档、规则参考与集成指南。',
      primaryAction: {
        label: '浏览产品文档',
        href: '#products',
      },
      secondaryAction: {
        label: 'Agent 索引 (/llms.txt)',
        href: '/llms.txt',
      },
      productsHeading: '产品文档',
      productCards: buildProductCards(locale, versions),
      agentBand: {
        heading: '面向编码 Agent',
        description:
          '无需解析 HTML，可直接获取全站或单产品的紧凑纯文本语料。所有端点均由同一套源文档静态生成。',
        links: [
          {
            label: '/llms.txt',
            href: '/llms.txt',
            description: '覆盖全部产品的紧凑文档目录与规范 URL 索引',
          },
          {
            label: '/llms-full.txt',
            href: '/llms-full.txt',
            description: '包含 Remand 与 Inquest 全部文档的完整纯文本语料',
          },
          {
            label: '/docs/remand/llms-full.txt',
            href: '/docs/remand/llms-full.txt',
            description: `Remand 独立语料：CLI、配置、${UPSTREAM_REMAND.rules.length} 条规则与 ${UPSTREAM_REMAND.mcpTools.length} 个 MCP 工具`,
          },
          {
            label: '/docs/inquest/llms-full.txt',
            href: '/docs/inquest/llms-full.txt',
            description: `Inquest 独立语料：核心工作流、${UPSTREAM_INQUEST_EXTENSION.rules.length} 条规则与回环 MCP 桥接`,
          },
        ],
      },
    };
  }

  return {
    title: 'Judex Labs Docs',
    description:
      'Official public documentation for Judex Labs products, including the Remand verification gate, Inquest browser extension, rule references, MCP servers, and agent plugins.',
    tagline:
      'Deterministic verification gating, live-DOM inspection docs, rule references, and agent integration guides — built for engineers and coding agents.',
    primaryAction: {
      label: 'Explore Products',
      href: '#products',
    },
    secondaryAction: {
      label: 'Agent Index (/llms.txt)',
      href: '/llms.txt',
    },
    productsHeading: 'Products',
    productCards: buildProductCards(locale, versions),
    agentBand: {
      heading: 'For Coding Agents',
      description:
        'Fetch compact, machine-readable documentation across all products or per product without scraping HTML. All endpoints are statically generated from the same source files.',
      links: [
        {
          label: '/llms.txt',
          href: '/llms.txt',
          description: 'Compact multi-product index of all documentation pages and endpoints',
        },
        {
          label: '/llms-full.txt',
          href: '/llms-full.txt',
          description: 'Complete plain-text corpus covering both Remand and Inquest',
        },
        {
          label: '/docs/remand/llms-full.txt',
          href: '/docs/remand/llms-full.txt',
          description: `Remand-only corpus: CLI, configuration, ${UPSTREAM_REMAND.rules.length} rules, and ${UPSTREAM_REMAND.mcpTools.length} MCP tools`,
        },
        {
          label: '/docs/inquest/llms-full.txt',
          href: '/docs/inquest/llms-full.txt',
          description: `Inquest-only corpus: workflows, ${UPSTREAM_INQUEST_EXTENSION.rules.length} rules, and loopback MCP bridge`,
        },
      ],
    },
  };
}
