import { SITE_CONFIG } from './site.ts';
import type { Locale } from '../i18n/locales.ts';

export type DocsProductId = 'remand' | 'inquest' | 'miter' | 'rubric' | 'docket' | 'rostra';

export interface DocsProductQuickLink {
  readonly path: Record<Locale, string>;
  readonly label: Record<Locale, string>;
}

export interface DocsProductDefinition {
  readonly id: DocsProductId;
  readonly name: string;
  readonly docsUrl: Record<Locale, string>;
  readonly llmsUrl: string;
  readonly repoUrl: string;
  readonly stage: Record<Locale, string>;
  readonly summary: Record<Locale, string>;
  readonly quickLinks: readonly DocsProductQuickLink[];
  readonly cta: Record<Locale, string>;
}

export const DOCS_PRODUCTS: readonly DocsProductDefinition[] = [
  {
    id: 'remand',
    name: 'Remand',
    docsUrl: {
      en: `${SITE_CONFIG.remandUrl}/docs`,
      'zh-cn': `${SITE_CONFIG.remandUrl}/zh-cn/docs`,
    },
    llmsUrl: `${SITE_CONFIG.remandUrl}/llms-full.txt`,
    repoUrl: SITE_CONFIG.remandRepoUrl,
    stage: {
      en: 'At the Gate',
      'zh-cn': '交付门禁',
    },
    summary: {
      en: 'Standalone agent-first lint, format, and integrity gate documentation — remand.toml configuration, rule catalog, native adapters, and stdio MCP reference.',
      'zh-cn':
        '独立运行的 Agent 优先静态校验与格式化门禁文档——涵盖 remand.toml 配置、规则目录、原生适配器与 stdio MCP 参考。',
    },
    quickLinks: [
      {
        path: {
          en: `${SITE_CONFIG.remandUrl}/docs/quick-start`,
          'zh-cn': `${SITE_CONFIG.remandUrl}/zh-cn/docs/quick-start`,
        },
        label: { en: 'Quick Start', 'zh-cn': '快速开始' },
      },
      {
        path: {
          en: `${SITE_CONFIG.remandUrl}/docs/rules`,
          'zh-cn': `${SITE_CONFIG.remandUrl}/zh-cn/docs/rules`,
        },
        label: { en: 'Rules', 'zh-cn': '规则参考' },
      },
      {
        path: {
          en: `${SITE_CONFIG.remandUrl}/docs/configuration`,
          'zh-cn': `${SITE_CONFIG.remandUrl}/zh-cn/docs/configuration`,
        },
        label: { en: 'Configuration', 'zh-cn': '配置参考' },
      },
      {
        path: {
          en: `${SITE_CONFIG.remandUrl}/docs/mcp`,
          'zh-cn': `${SITE_CONFIG.remandUrl}/zh-cn/docs/mcp`,
        },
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
    docsUrl: {
      en: `${SITE_CONFIG.inquestUrl}/docs`,
      'zh-cn': `${SITE_CONFIG.inquestUrl}/zh-cn/docs`,
    },
    llmsUrl: `${SITE_CONFIG.inquestUrl}/llms-full.txt`,
    repoUrl: SITE_CONFIG.mcpRepoUrl,
    stage: {
      en: 'In the Browser',
      'zh-cn': '浏览器实景',
    },
    summary: {
      en: 'Live-DOM auditing documentation for Google Chrome — core inspection workflows, W3C/WCAG and craft rules, loopback MCP bridge setup, and permissions guide.',
      'zh-cn':
        '面向 Google Chrome 的实时 DOM 审计文档——涵盖核心检查工作流、W3C/WCAG 与工艺规则、本地回环 MCP 桥接配置以及安全与权限指南。',
    },
    quickLinks: [
      {
        path: {
          en: `${SITE_CONFIG.inquestUrl}/docs/quick-start`,
          'zh-cn': `${SITE_CONFIG.inquestUrl}/zh-cn/docs/quick-start`,
        },
        label: { en: 'Quick Start', 'zh-cn': '快速开始' },
      },
      {
        path: {
          en: `${SITE_CONFIG.inquestUrl}/docs/rules`,
          'zh-cn': `${SITE_CONFIG.inquestUrl}/zh-cn/docs/rules`,
        },
        label: { en: 'Rules', 'zh-cn': '规则参考' },
      },
      {
        path: {
          en: `${SITE_CONFIG.inquestUrl}/docs/mcp`,
          'zh-cn': `${SITE_CONFIG.inquestUrl}/zh-cn/docs/mcp`,
        },
        label: { en: 'MCP & Plugins', 'zh-cn': 'MCP 与插件' },
      },
      {
        path: {
          en: `${SITE_CONFIG.inquestUrl}/docs/security-and-permissions`,
          'zh-cn': `${SITE_CONFIG.inquestUrl}/zh-cn/docs/security-and-permissions`,
        },
        label: { en: 'Security', 'zh-cn': '安全与权限' },
      },
    ],
    cta: {
      en: 'Open Inquest Documentation',
      'zh-cn': '进入 Inquest 文档',
    },
  },
  {
    id: 'miter',
    name: 'Miter',
    docsUrl: {
      en: `${SITE_CONFIG.miterUrl}/docs`,
      'zh-cn': `${SITE_CONFIG.miterUrl}/zh-cn/docs`,
    },
    llmsUrl: `${SITE_CONFIG.miterUrl}/llms-full.txt`,
    repoUrl: SITE_CONFIG.miterRepoUrl,
    stage: {
      en: 'Craft & Foundation',
      'zh-cn': '工艺与基础设施',
    },
    summary: {
      en: 'SVG and motion geometry linter documentation — zero-browser AST checks, local Chrome bbox probes, spec-compiled rule catalog, profiles, and MCP server integration.',
      'zh-cn':
        'SVG 与动效几何校验器文档——涵盖零浏览器 AST 检查、本地 Chrome 包围盒探针、规范编译规则目录、场景预设与 MCP 服务集成。',
    },
    quickLinks: [
      {
        path: {
          en: `${SITE_CONFIG.miterUrl}/docs/quick-start`,
          'zh-cn': `${SITE_CONFIG.miterUrl}/zh-cn/docs/quick-start`,
        },
        label: { en: 'Quick Start', 'zh-cn': '快速开始' },
      },
      {
        path: {
          en: `${SITE_CONFIG.miterUrl}/docs/rules`,
          'zh-cn': `${SITE_CONFIG.miterUrl}/zh-cn/docs/rules`,
        },
        label: { en: 'Rules', 'zh-cn': '规则参考' },
      },
      {
        path: {
          en: `${SITE_CONFIG.miterUrl}/docs/profiles-and-config`,
          'zh-cn': `${SITE_CONFIG.miterUrl}/zh-cn/docs/profiles-and-config`,
        },
        label: { en: 'Profiles & Config', 'zh-cn': '场景预设与配置' },
      },
      {
        path: {
          en: `${SITE_CONFIG.miterUrl}/docs/mcp-and-skills`,
          'zh-cn': `${SITE_CONFIG.miterUrl}/zh-cn/docs/mcp-and-skills`,
        },
        label: { en: 'MCP & Skills', 'zh-cn': 'MCP 与技能' },
      },
    ],
    cta: {
      en: 'Open Miter Documentation',
      'zh-cn': '进入 Miter 文档',
    },
  },
  {
    id: 'rubric',
    name: 'Rubric',
    docsUrl: {
      en: `${SITE_CONFIG.rubricUrl}/docs`,
      'zh-cn': `${SITE_CONFIG.rubricUrl}/docs`,
    },
    llmsUrl: `${SITE_CONFIG.rubricUrl}/llms.txt`,
    repoUrl: SITE_CONFIG.rubricRepoUrl,
    stage: {
      en: 'Craft & Foundation',
      'zh-cn': '工艺与基础设施',
    },
    summary: {
      en: 'Neutral OKLCH React UI registry built on @base-ui/react and motion — component documentation, registry manifests, and machine-readable Markdown mirrors.',
      'zh-cn':
        '基于 @base-ui/react 与 motion 构建的中性 OKLCH React UI 注册表——提供组件文档、注册表清单与机器可读 Markdown 镜像。',
    },
    quickLinks: [
      {
        path: {
          en: `${SITE_CONFIG.rubricUrl}/docs`,
          'zh-cn': `${SITE_CONFIG.rubricUrl}/docs`,
        },
        label: { en: 'Documentation', 'zh-cn': '文档首页' },
      },
      {
        path: {
          en: `${SITE_CONFIG.rubricUrl}/llms.txt`,
          'zh-cn': `${SITE_CONFIG.rubricUrl}/llms.txt`,
        },
        label: { en: 'llms.txt', 'zh-cn': 'llms.txt' },
      },
    ],
    cta: {
      en: 'Open Rubric Documentation',
      'zh-cn': '进入 Rubric 文档',
    },
  },
  {
    id: 'docket',
    name: 'Docket',
    docsUrl: {
      en: SITE_CONFIG.docketUrl,
      'zh-cn': SITE_CONFIG.docketUrl,
    },
    llmsUrl: `${SITE_CONFIG.docketUrl}/llms.txt`,
    repoUrl: SITE_CONFIG.docketRepoUrl,
    stage: {
      en: 'Before Code',
      'zh-cn': '编码之前',
    },
    summary: {
      en: 'Open evidence docket for falsifying product and engineering assumptions before writing code — live web portal, public case archive, and agent index.',
      'zh-cn':
        '用于在编码前证伪产品与工程假设的开放证据案卷——包含在线 Web 门户、公开案例档案与 Agent 索引。',
    },
    quickLinks: [
      {
        path: {
          en: SITE_CONFIG.docketUrl,
          'zh-cn': SITE_CONFIG.docketUrl,
        },
        label: { en: 'Docket Portal', 'zh-cn': 'Docket 门户' },
      },
      {
        path: {
          en: `${SITE_CONFIG.docketUrl}/llms.txt`,
          'zh-cn': `${SITE_CONFIG.docketUrl}/llms.txt`,
        },
        label: { en: 'llms.txt', 'zh-cn': 'llms.txt' },
      },
    ],
    cta: {
      en: 'Open Docket',
      'zh-cn': '打开 Docket',
    },
  },
  {
    id: 'rostra',
    name: 'Rostra',
    docsUrl: {
      en: `${SITE_CONFIG.rostraUrl}/docs`,
      'zh-cn': `${SITE_CONFIG.rostraUrl}/zh-cn/docs`,
    },
    llmsUrl: `${SITE_CONFIG.rostraUrl}/llms-full.txt`,
    repoUrl: SITE_CONFIG.rostraRepoUrl,
    stage: {
      en: 'Craft & Foundation',
      'zh-cn': '工艺与基础设施',
    },
    summary: {
      en: 'Deterministic 2D/2.5D/3D video compiler and continuity gate documentation — Scene IR v1, CSG/VRM/SVG assets, headless wgpu/Vello rendering, Control Packs, and sandboxed stdio MCP.',
      'zh-cn':
        '确定性 2D/2.5D/3D 视频编译器与连续性门禁文档——涵盖 Scene IR v1、CSG/VRM/SVG 资产、无头 wgpu/Vello 渲染、Control Pack 与工作区沙箱 stdio MCP。',
    },
    quickLinks: [
      {
        path: {
          en: `${SITE_CONFIG.rostraUrl}/docs/quick-start`,
          'zh-cn': `${SITE_CONFIG.rostraUrl}/zh-cn/docs/quick-start`,
        },
        label: { en: 'Quick Start', 'zh-cn': '快速开始' },
      },
      {
        path: {
          en: `${SITE_CONFIG.rostraUrl}/docs/rules`,
          'zh-cn': `${SITE_CONFIG.rostraUrl}/zh-cn/docs/rules`,
        },
        label: { en: 'Rules', 'zh-cn': '规则参考' },
      },
      {
        path: {
          en: `${SITE_CONFIG.rostraUrl}/docs/scene-ir`,
          'zh-cn': `${SITE_CONFIG.rostraUrl}/zh-cn/docs/scene-ir`,
        },
        label: { en: 'Scene IR', 'zh-cn': 'Scene IR' },
      },
      {
        path: {
          en: `${SITE_CONFIG.rostraUrl}/docs/mcp-and-plugins`,
          'zh-cn': `${SITE_CONFIG.rostraUrl}/zh-cn/docs/mcp-and-plugins`,
        },
        label: { en: 'MCP & Plugins', 'zh-cn': 'MCP 与插件' },
      },
    ],
    cta: {
      en: 'Open Rostra Documentation',
      'zh-cn': '进入 Rostra 文档',
    },
  },
] as const;
