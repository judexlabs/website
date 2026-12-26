import { SITE_CONFIG } from '@/config/site';
import type { Locale } from '@/i18n/locales';
import { resolveEcosystemHref, STATIC_ECOSYSTEM_CATALOG } from '@/lib/ecosystem/catalog';
import type { EcosystemGroupId, EcosystemProductStatus } from '@/lib/ecosystem/types';
import { STATIC_LIVE_VERSIONS, type LiveVersions } from '@/lib/live-versions';

type ProductId = 'docket' | 'remand' | 'inquest' | 'rubric' | 'miter' | 'assize' | 'rostra';

export interface ProductEntry {
  readonly id: ProductId;
  readonly group: EcosystemGroupId;
  readonly stageNumber: string | null;
  readonly stageLabel: string | null;
  readonly name: string;
  readonly status: EcosystemProductStatus;
  readonly statusLabel: string | null;
  readonly summary: string;
  readonly facts: readonly string[];
  readonly href: string;
  readonly primaryCtaLabel: string;
  readonly docsUrl: string | null;
  readonly repoUrl: string;
  readonly repoLabel: string;
}

interface ProductGroupSection {
  readonly id: EcosystemGroupId;
  readonly label: string;
  readonly products: readonly ProductEntry[];
}

interface PhilosophyPillar {
  readonly index: string;
  readonly title: string;
  readonly body: string;
}

function resolveCatalogHref(id: ProductId, locale: Locale): string {
  const item = STATIC_ECOSYSTEM_CATALOG.items.find((entry) => entry.id === id);

  if (item === undefined) {
    throw new Error(`Missing ecosystem catalog entry for "${id}".`);
  }

  return resolveEcosystemHref(item, locale);
}

function localizedSubdomainDocs(baseUrl: string, locale: Locale): string {
  return locale === 'zh-cn' ? `${baseUrl}/zh-cn/docs` : `${baseUrl}/docs`;
}

export function getPortalProducts(
  locale: Locale,
  versions: LiveVersions = STATIC_LIVE_VERSIONS,
): readonly ProductEntry[] {
  const isZh = locale === 'zh-cn';

  return [
    {
      id: 'docket',
      group: 'pipeline',
      stageNumber: '01',
      stageLabel: isZh ? '编码之前' : 'Before Code',
      name: 'Docket',
      status: 'live',
      statusLabel: isZh ? 'Apache-2.0 / CC BY-SA 4.0' : 'Apache-2.0 / CC BY-SA 4.0',
      summary: isZh
        ? '在编写代码前通过结构化 Case、SHA-256 校验 Exhibit、有据可查的 Challenge、多角色 Panel 评审与公开 Kill Log 证伪产品与工程假设。'
        : 'Falsify product and engineering assumptions before writing code using structured Cases, SHA-256 verified Exhibits, evidence-backed Challenges, multi-role Panel Reviews, and a public Kill Log.',
      facts: isZh
        ? ['结构化 Case 与 Exhibit', '证据驱动的 Challenge', '公开 Kill Log']
        : ['Structured Cases & Exhibits', 'Evidence-backed Challenges', 'Public Kill Log'],
      href: resolveCatalogHref('docket', locale),
      primaryCtaLabel: isZh ? '打开 Docket' : 'Open Docket',
      docsUrl: null,
      repoUrl: SITE_CONFIG.docketRepoUrl,
      repoLabel: 'GitHub',
    },
    {
      id: 'remand',
      group: 'pipeline',
      stageNumber: '02',
      stageLabel: isZh ? '交付门禁' : 'At the Gate',
      name: 'Remand',
      status: 'live',
      statusLabel: `CLI ${versions.remand.cli} · MIT`,
      summary: isZh
        ? '通过单一 remand.toml 在隔离缓存中托管多语言静态检查与格式化工具，叠加基于 diff 的 Tree-sitter 完整性守卫、单向熵棘轮、@judexlabs/remand-lint 与 stdio MCP 服务。'
        : 'Manage pinned multi-language linters and formatters from a single remand.toml with isolated tool caching, diff-aware Tree-sitter integrity guards, unidirectional entropy ratchets, @judexlabs/remand-lint, and a stdio MCP server.',
      facts: isZh
        ? ['托管工具链与隔离缓存', 'Tree-sitter diff 守卫与棘轮', 'stdio MCP 与插件']
        : [
            'Managed toolchains & cache',
            'Tree-sitter diff guards & ratchets',
            'stdio MCP & plugins',
          ],
      href: resolveCatalogHref('remand', locale),
      primaryCtaLabel: isZh ? '探索 Remand' : 'Explore Remand',
      docsUrl: localizedSubdomainDocs(SITE_CONFIG.remandUrl, locale),
      repoUrl: SITE_CONFIG.remandRepoUrl,
      repoLabel: 'GitHub',
    },
    {
      id: 'inquest',
      group: 'pipeline',
      stageNumber: '03',
      stageLabel: isZh ? '浏览器实景' : 'In the Browser',
      name: 'Inquest',
      status: 'live',
      statusLabel: `MCP ${versions.inquest.mcp} · Chrome MV3`,
      summary: isZh
        ? '在 Google Chrome 中基于 W3C/WCAG 与工艺规则审查真实 localhost 与已登录页面，内置 Element Probe、WCAG 护栏 Theme Sandbox、可选 BYOK AI Critique 与 127.0.0.1 本地回环 MCP 桥接。'
        : 'Inspect real localhost and authenticated pages in Google Chrome against W3C/WCAG and craft rules, with Element Probe, a WCAG-guarded Theme Sandbox, optional BYOK AI Critique, and a 127.0.0.1 loopback MCP bridge.',
      facts: isZh
        ? ['W3C/WCAG 与工艺规则', '零 Token 实时 DOM 审计', '127.0.0.1 本地回环 MCP']
        : ['W3C/WCAG & craft rules', 'Zero-token live-DOM audit', '127.0.0.1 loopback MCP'],
      href: resolveCatalogHref('inquest', locale),
      primaryCtaLabel: isZh ? '探索 Inquest' : 'Explore Inquest',
      docsUrl: localizedSubdomainDocs(SITE_CONFIG.inquestUrl, locale),
      repoUrl: SITE_CONFIG.mcpRepoUrl,
      repoLabel: 'GitHub',
    },
    {
      id: 'rubric',
      group: 'foundation',
      stageNumber: null,
      stageLabel: null,
      name: 'Rubric',
      status: 'live',
      statusLabel: 'MIT',
      summary: isZh
        ? '面向 React 19 与 Tailwind CSS v4 的中性 OKLCH UI 组件注册表，基于 @base-ui/react 原语与动效预设构建，提供可直接复用的基础组件与文档模块。'
        : 'A pure neutral OKLCH React UI registry built on @base-ui/react primitives, Tailwind CSS v4, and motion presets — providing reusable base components and composable docs blocks.',
      facts: isZh
        ? ['纯中性 OKLCH Token', '@base-ui/react 原语', '零追踪静态注册表']
        : ['Pure neutral OKLCH tokens', '@base-ui/react primitives', 'Zero-tracking registry'],
      href: resolveCatalogHref('rubric', locale),
      primaryCtaLabel: isZh ? '打开 Rubric' : 'Open Rubric',
      docsUrl: `${SITE_CONFIG.rubricUrl}/docs`,
      repoUrl: SITE_CONFIG.rubricRepoUrl,
      repoLabel: 'GitHub',
    },
    {
      id: 'miter',
      group: 'foundation',
      stageNumber: null,
      stageLabel: null,
      name: 'Miter',
      status: 'live',
      statusLabel: 'MIT / CC BY 4.0',
      summary: isZh
        ? '面向 SVG 图形、动效与图示的几何静态校验器，结合零浏览器 AST 解析与本地 Chrome 几何探针验证路径、包围盒与可视结构。'
        : 'Geometry linter for SVG marks, motion, and diagrams — combining zero-browser AST checks with local Chrome geometry probes and machine-readable rules.',
      facts: isZh
        ? ['AST 与路径几何检查', '真实浏览器包围盒探针', '规范驱动规则目录']
        : ['AST & path geometry checks', 'Real browser bbox probes', 'Spec-compiled rule catalog'],
      href: resolveCatalogHref('miter', locale),
      primaryCtaLabel: isZh ? '探索 Miter' : 'Explore Miter',
      docsUrl: localizedSubdomainDocs(SITE_CONFIG.miterUrl, locale),
      repoUrl: SITE_CONFIG.miterRepoUrl,
      repoLabel: 'GitHub',
    },
    {
      id: 'assize',
      group: 'foundation',
      stageNumber: null,
      stageLabel: null,
      name: 'Assize',
      status: 'dev',
      statusLabel: 'Apache-2.0 / CC BY 4.0',
      summary: isZh
        ? '针对 Agent、Skill、MCP、CLI 与 SDK 的受控 (Driver × SUT) 消融评测与存证框架，输出可复验的 SHA-256 评测清单与三阶裁判阶梯结果。'
        : 'Controlled (Driver × SUT) ablation benchmark and attestation framework for Agents, Skills, MCP servers, CLIs, and SDKs with SHA-256 manifests and three-tier grading.',
      facts: isZh
        ? ['(Driver × SUT) 对照消融', 'SHA-256 不可变清单', '三阶评分与统计检验']
        : ['(Driver × SUT) ablation', 'SHA-256 manifest attestation', 'Three-tier grading'],
      href: resolveCatalogHref('assize', locale),
      primaryCtaLabel: isZh ? '查看仓库' : 'View Repository',
      docsUrl: null,
      repoUrl: SITE_CONFIG.assizeRepoUrl,
      repoLabel: 'GitHub',
    },
    {
      id: 'rostra',
      group: 'foundation',
      stageNumber: null,
      stageLabel: null,
      name: 'Rostra',
      status: 'live',
      statusLabel: isZh ? '源码构建 · MIT / CC BY 4.0' : 'Source-only · MIT / CC BY 4.0',
      summary: isZh
        ? '面向编码 Agent 的本地 2D/2.5D/3D 确定性制片与渲染内核，结合 Scene IR v1 运动学求解、连续性门禁、无头 wgpu/Vello 渲染与 5 通道 Control Pack 导出。'
        : 'Agent-first local 2D/2.5D/3D deterministic staging and rendering kernel combining Scene IR v1 kinematics, continuity gates, headless wgpu/Vello rendering, and 5-channel Control Pack export.',
      facts: isZh
        ? ['Scene IR v1 与运动学约束', '无头 wgpu/Vello 与 BLAKE3 缓存', 'Control Pack 与沙箱 MCP']
        : [
            'Scene IR v1 & kinematics',
            'Headless wgpu/Vello & BLAKE3 cache',
            'Control Packs & sandboxed MCP',
          ],
      href: resolveCatalogHref('rostra', locale),
      primaryCtaLabel: isZh ? '探索 Rostra' : 'Explore Rostra',
      docsUrl: localizedSubdomainDocs(SITE_CONFIG.rostraUrl, locale),
      repoUrl: SITE_CONFIG.rostraRepoUrl,
      repoLabel: 'GitHub',
    },
  ];
}

export function getPortalProductGroups(
  locale: Locale,
  versions: LiveVersions = STATIC_LIVE_VERSIONS,
): readonly ProductGroupSection[] {
  const products = getPortalProducts(locale, versions);

  return STATIC_ECOSYSTEM_CATALOG.groups.map((group) => ({
    id: group.id,
    label: group.label[locale],
    products: products.filter((product) => product.group === group.id),
  }));
}

export function getPhilosophyPillars(locale: Locale): readonly PhilosophyPillar[] {
  if (locale === 'zh-cn') {
    return [
      {
        index: '01',
        title: '确定性硬证据筑底',
        body: '凡是能通过规范、真实 DOM、git diff、AST 与密码学哈希在毫秒级零 Token 判明的事实与硬伤，绝不交给大模型猜测。',
      },
      {
        index: '02',
        title: '锚定证据的对抗式评审',
        body: '高阶商业判断、审美品味与语义质量必须站在硬证据之上，拒绝“好好先生”式夸夸，输出诚实、可执行的纠偏方案。',
      },
      {
        index: '03',
        title: '人类品味主权与诚实伦理',
        body: '基础设施守底线、露盲区，绝不搞算法审美独裁；坚持开放标准、诚实定价（零边际成本本地能力绝不收伪月租）与零行为追踪。',
      },
    ];
  }

  return [
    {
      index: '01',
      title: 'Deterministic Hard Evidence First',
      body: 'Anything provable in milliseconds at zero tokens — via specs, live DOMs, git diffs, ASTs, or cryptographic hashes — is never delegated to an LLM guess.',
    },
    {
      index: '02',
      title: 'Evidence-Anchored Adversarial Critique',
      body: 'Higher-order product, aesthetic, and semantic judgment stands on hard evidence — rejecting empty flattery in favor of honest, actionable corrections.',
    },
    {
      index: '03',
      title: 'Human Taste Sovereignty & Honest Ethics',
      body: 'Infrastructure guards the floor without algorithmic dictatorship. Open standards, cost-honest pricing with zero local pseudo-rent, and zero behavioral tracking.',
    },
  ];
}

export const PRODUCTS: readonly ProductEntry[] = getPortalProducts('en');
