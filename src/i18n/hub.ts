import { DOCS_PRODUCTS, type DocsProductId } from '@/config/products';
import { SITE_CONFIG } from '@/config/site';
import type { Locale } from '@/i18n/locales';
import { STATIC_LIVE_VERSIONS, type LiveVersions } from '@/lib/live-versions';

interface HubProductCard {
  readonly id: DocsProductId;
  readonly title: string;
  readonly stage: string;
  readonly badge: string;
  readonly summary: string;
  readonly repoUrl: string;
  readonly repoLabel: string;
  readonly llmsUrl: string;
  readonly llmsLabel: string;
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
      readonly external: boolean;
      readonly description: string;
    }>;
  };
}

function resolveBadge(id: DocsProductId, locale: Locale, versions: LiveVersions): string {
  if (id === 'remand') {
    return `CLI ${versions.remand.cli}`;
  }

  if (id === 'inquest') {
    return `MCP ${versions.inquest.mcp}`;
  }

  if (id === 'rostra') {
    return locale === 'zh-cn' ? '源码构建' : 'Source-only';
  }

  return locale === 'zh-cn' ? '已上线' : 'Live';
}

function buildProductCards(locale: Locale, versions: LiveVersions): HubProductCard[] {
  return DOCS_PRODUCTS.map((product) => ({
    id: product.id,
    title: product.name,
    stage: product.stage[locale],
    badge: resolveBadge(product.id, locale, versions),
    summary: product.summary[locale],
    repoUrl: product.repoUrl,
    repoLabel: locale === 'zh-cn' ? 'GitHub 仓库' : 'GitHub',
    llmsUrl: product.llmsUrl,
    llmsLabel: product.llmsUrl.endsWith('/llms-full.txt') ? 'llms-full.txt' : 'llms.txt',
    quickLinks: product.quickLinks.map((link) => ({
      label: link.label[locale],
      href: link.path[locale],
    })),
    cta: {
      label: product.cta[locale],
      href: product.docsUrl[locale],
    },
  }));
}

export function getHubData(locale: Locale, versions: LiveVersions = STATIC_LIVE_VERSIONS): HubData {
  if (locale === 'zh-cn') {
    return {
      title: 'Judex Labs 文档目录',
      description:
        'Judex Labs 生态统一文档目录，直达 Remand、Inquest、Miter、Rubric、Docket 与 Rostra 的独立文档站点与机器可读 llms.txt 索引。',
      tagline:
        '各产品文档现已随各自仓库独立托管于专属子域名。从这里直达中英双语文档站点与机器可读 Agent 语料。',
      primaryAction: {
        label: '浏览产品文档',
        href: '#products',
      },
      secondaryAction: {
        label: '组织索引 (/llms.txt)',
        href: '/llms.txt',
      },
      productsHeading: '独立产品文档站点',
      productCards: buildProductCards(locale, versions),
      agentBand: {
        heading: '面向编码 Agent',
        description: '无需解析 HTML，可直接获取组织级目录、生态清单与各产品独立的纯文本语料。',
        links: [
          {
            label: '/llms.txt',
            href: '/llms.txt',
            external: false,
            description: '组织级目录，索引全部 7 款产品与各子站点 llms 入口',
          },
          {
            label: '/llms-full.txt',
            href: '/llms-full.txt',
            external: false,
            description: '精简组织语料：使命、三项原则、产品总览与隐私摘要',
          },
          {
            label: '/ecosystem.json',
            href: '/ecosystem.json',
            external: false,
            description: '供跨站点生态切换器使用的静态 JSON 产品目录',
          },
          {
            label: 'remand.judexlabs.com/llms-full.txt',
            href: `${SITE_CONFIG.remandUrl}/llms-full.txt`,
            external: true,
            description: 'Remand 独立完整纯文本语料',
          },
          {
            label: 'inquest.judexlabs.com/llms-full.txt',
            href: `${SITE_CONFIG.inquestUrl}/llms-full.txt`,
            external: true,
            description: 'Inquest 独立完整纯文本语料',
          },
          {
            label: 'miter.judexlabs.com/llms-full.txt',
            href: `${SITE_CONFIG.miterUrl}/llms-full.txt`,
            external: true,
            description: 'Miter 独立完整纯文本语料',
          },
          {
            label: 'rubric.judexlabs.com/llms.txt',
            href: `${SITE_CONFIG.rubricUrl}/llms.txt`,
            external: true,
            description: 'Rubric 组件注册表与 Markdown 镜像索引',
          },
          {
            label: 'docket.judexlabs.com/llms.txt',
            href: `${SITE_CONFIG.docketUrl}/llms.txt`,
            external: true,
            description: 'Docket 证据案卷与公开档案索引',
          },
          {
            label: 'rostra.judexlabs.com/llms-full.txt',
            href: `${SITE_CONFIG.rostraUrl}/llms-full.txt`,
            external: true,
            description: 'Rostra 独立完整纯文本语料',
          },
        ],
      },
    };
  }

  return {
    title: 'Judex Labs Docs',
    description:
      'Organization documentation directory linking directly to standalone docs sites and machine-readable llms.txt corpora for Remand, Inquest, Miter, Rubric, Docket, and Rostra.',
    tagline:
      'Product documentation now lives alongside each product on its own subdomain. Jump directly to live bilingual docs and machine-readable agent corpora.',
    primaryAction: {
      label: 'Browse Documentation',
      href: '#products',
    },
    secondaryAction: {
      label: 'Org Index (/llms.txt)',
      href: '/llms.txt',
    },
    productsHeading: 'Product Documentation Sites',
    productCards: buildProductCards(locale, versions),
    agentBand: {
      heading: 'For Coding Agents',
      description:
        'Fetch compact, machine-readable organization directories, ecosystem metadata, and standalone per-product plain-text corpora without scraping HTML.',
      links: [
        {
          label: '/llms.txt',
          href: '/llms.txt',
          external: false,
          description:
            'Organization directory indexing all 7 products and subdomain llms endpoints',
        },
        {
          label: '/llms-full.txt',
          href: '/llms-full.txt',
          external: false,
          description:
            'Compact org corpus: mission, pillars, product overview, and privacy summary',
        },
        {
          label: '/ecosystem.json',
          href: '/ecosystem.json',
          external: false,
          description: 'Static JSON product catalog powering the shared EcosystemSwitcher',
        },
        {
          label: 'remand.judexlabs.com/llms-full.txt',
          href: `${SITE_CONFIG.remandUrl}/llms-full.txt`,
          external: true,
          description: 'Standalone Remand plain-text documentation corpus',
        },
        {
          label: 'inquest.judexlabs.com/llms-full.txt',
          href: `${SITE_CONFIG.inquestUrl}/llms-full.txt`,
          external: true,
          description: 'Standalone Inquest plain-text documentation corpus',
        },
        {
          label: 'miter.judexlabs.com/llms-full.txt',
          href: `${SITE_CONFIG.miterUrl}/llms-full.txt`,
          external: true,
          description: 'Standalone Miter plain-text documentation corpus',
        },
        {
          label: 'rubric.judexlabs.com/llms.txt',
          href: `${SITE_CONFIG.rubricUrl}/llms.txt`,
          external: true,
          description: 'Rubric component registry and Markdown mirror index',
        },
        {
          label: 'docket.judexlabs.com/llms.txt',
          href: `${SITE_CONFIG.docketUrl}/llms.txt`,
          external: true,
          description: 'Docket evidence archive and portal index',
        },
        {
          label: 'rostra.judexlabs.com/llms-full.txt',
          href: `${SITE_CONFIG.rostraUrl}/llms-full.txt`,
          external: true,
          description: 'Standalone Rostra plain-text documentation corpus',
        },
      ],
    },
  };
}
