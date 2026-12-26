import { SITE_CONFIG } from './site.ts';
import { UPSTREAM_INQUEST_EXTENSION, UPSTREAM_REMAND } from '../data/upstream/index.ts';
import type { Locale } from '../i18n/locales.ts';

export type DocsProductId = 'remand' | 'inquest';

export interface DocsProductDefinition {
  readonly id: DocsProductId;
  readonly name: string;
  readonly rootSlug: DocsProductId;
  readonly docsPath: string;
  readonly version: string;
  readonly repoUrl: string;
  readonly llmsFullPath: string;
  readonly stage: Record<Locale, string>;
  readonly shortDescription: Record<Locale, string>;
  readonly summary: Record<Locale, string>;
  readonly quickLinks: ReadonlyArray<{
    readonly slug: string;
    readonly label: Record<Locale, string>;
  }>;
  readonly cta: Record<Locale, string>;
}

export const DOCS_PRODUCTS: readonly DocsProductDefinition[] = [
  {
    id: 'remand',
    name: 'Remand',
    rootSlug: 'remand',
    docsPath: '/docs/remand',
    version: SITE_CONFIG.remandVersion,
    repoUrl: SITE_CONFIG.remandRepoUrl,
    llmsFullPath: '/docs/remand/llms-full.txt',
    stage: {
      en: 'At the Gate',
      'zh-cn': '交付门禁',
    },
    shortDescription: {
      en: 'Standalone agent-first lint, format & integrity gate',
      'zh-cn': '独立运行的 Agent 优先静态校验与格式化门禁',
    },
    summary: {
      en: 'Manage pinned Oxlint, Oxfmt, Ruff, and golangci-lint in ~/.remand/tools/ from a single remand.toml (v2), layered with diff-aware Tree-sitter guards, unidirectional entropy ratchets, custom [languages.<id>] packs, @judexlabs/remand-lint, and an 8-tool stdio MCP server.',
      'zh-cn':
        '通过单一 remand.toml（v2）在 ~/.remand/tools/ 中托管 Oxlint、Oxfmt、Ruff 与 golangci-lint，叠加基于 diff 的 Tree-sitter 完整性守卫、单向熵棘轮、自定义 [languages.<id>] 扩展、@judexlabs/remand-lint 与 8 工具 stdio MCP 服务。',
    },
    quickLinks: [
      {
        slug: 'remand/quick-start',
        label: { en: 'Quick Start', 'zh-cn': '快速开始' },
      },
      {
        slug: 'remand/rules',
        label: {
          en: `${UPSTREAM_REMAND.rules.length} Rules`,
          'zh-cn': `${UPSTREAM_REMAND.rules.length} 条规则`,
        },
      },
      {
        slug: 'remand/configuration',
        label: { en: 'Configuration', 'zh-cn': '配置参考' },
      },
      {
        slug: 'remand/mcp',
        label: { en: 'MCP & Plugins', 'zh-cn': 'MCP 与插件' },
      },
    ],
    cta: {
      en: 'Open Remand Documentation',
      'zh-cn': '进入 Remand 文档',
    },
  },
  {
    id: 'inquest',
    name: 'Inquest',
    rootSlug: 'inquest',
    docsPath: '/docs/inquest',
    version: SITE_CONFIG.mcpVersion,
    repoUrl: SITE_CONFIG.mcpRepoUrl,
    llmsFullPath: '/docs/inquest/llms-full.txt',
    stage: {
      en: 'In the Browser',
      'zh-cn': '浏览器实景',
    },
    shortDescription: {
      en: 'Live-DOM audit & MCP bridge',
      'zh-cn': '实时 DOM 审计与 MCP 桥接',
    },
    summary: {
      en: 'Inspect rendered pages in Google Chrome for layout, overflow, occlusion, contrast, and interaction defects — or bridge live inspection results to your local coding agent over loopback MCP.',
      'zh-cn':
        '在 Google Chrome 中对真实渲染页面执行布局、溢出、遮挡、对比度与交互缺陷检查，或通过本地回环 MCP 将实时检查结果接入本地编码 Agent。',
    },
    quickLinks: [
      {
        slug: 'inquest/quick-start',
        label: { en: 'Quick Start', 'zh-cn': '快速开始' },
      },
      {
        slug: 'inquest/rules',
        label: {
          en: `${UPSTREAM_INQUEST_EXTENSION.rules.length} Rules`,
          'zh-cn': `${UPSTREAM_INQUEST_EXTENSION.rules.length} 条规则`,
        },
      },
      {
        slug: 'inquest/mcp',
        label: { en: 'MCP & Plugins', 'zh-cn': 'MCP 与插件' },
      },
      {
        slug: 'inquest/security-and-permissions',
        label: { en: 'Security', 'zh-cn': '安全与权限' },
      },
    ],
    cta: {
      en: 'Open Inquest Documentation',
      'zh-cn': '进入 Inquest 文档',
    },
  },
] as const;

export function getDocsProductById(id: DocsProductId) {
  const found = DOCS_PRODUCTS.find((product) => product.id === id);

  if (found === undefined) {
    throw new Error(`Unknown docs product id: "${id}".`);
  }

  return found;
}

export function getDocsProductForSlug(slug: string) {
  if (slug === '' || slug === '404') {
    return null;
  }

  return (
    DOCS_PRODUCTS.find(
      (product) => slug === product.rootSlug || slug.startsWith(`${product.rootSlug}/`),
    ) ?? null
  );
}
