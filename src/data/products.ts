import { SITE_CONFIG } from '@/config/site';
import { UPSTREAM_INQUEST_EXTENSION, UPSTREAM_REMAND } from '@/data/upstream';
import type { Locale } from '@/i18n/locales';
import { toDocsPath, toSitePath } from '@/i18n/urls';
import { STATIC_LIVE_VERSIONS, type LiveVersions } from '@/lib/live-versions';

export type ProductId = 'docket' | 'remand' | 'inquest' | 'assize';

export interface ProductEntry {
  readonly id: ProductId;
  readonly stageNumber: string;
  readonly stageLabel: string;
  readonly name: string;
  readonly statusLabel: string;
  readonly tagline: string;
  readonly summary: string;
  readonly facts: readonly string[];
  readonly href: string;
  readonly external: boolean;
  readonly primaryCtaLabel: string;
  readonly docsUrl: string | null;
  readonly repoUrl: string;
  readonly repoLabel: string;
  readonly menuSubtitle: string;
}

interface PhilosophyPillar {
  readonly index: string;
  readonly title: string;
  readonly body: string;
}

const remandRuleCount = UPSTREAM_REMAND.rules.length;
const remandStackCount = UPSTREAM_REMAND.supportedStacks.length;
const remandMcpToolCount = UPSTREAM_REMAND.mcpTools.length;
const inquestRuleCount = UPSTREAM_INQUEST_EXTENSION.rules.length;
const inquestMcpToolCount = UPSTREAM_INQUEST_EXTENSION.mcpTools.length;
const chromeStore = SITE_CONFIG.stores.chrome;

function getInquestStatusLabel(locale: Locale): string {
  if (chromeStore.status !== 'live') {
    return locale === 'zh-cn'
      ? `${SITE_CONFIG.version} · 商店审核中`
      : `${SITE_CONFIG.version} · Store Review Pending`;
  }

  if (chromeStore.liveVersion && chromeStore.liveVersion !== SITE_CONFIG.version) {
    return locale === 'zh-cn'
      ? `${SITE_CONFIG.version} · Chrome Web Store（线上 ${chromeStore.liveVersion}）`
      : `${SITE_CONFIG.version} · Chrome Web Store (live ${chromeStore.liveVersion})`;
  }

  return `${SITE_CONFIG.version} · Chrome Web Store`;
}

export function getPortalProducts(
  locale: Locale,
  versions: LiveVersions = STATIC_LIVE_VERSIONS,
): readonly ProductEntry[] {
  const isZh = locale === 'zh-cn';

  return [
    {
      id: 'docket',
      stageNumber: '01',
      stageLabel: isZh ? '编码之前' : 'Before Code',
      name: 'Docket',
      statusLabel: isZh
        ? '在线 Web · Apache-2.0 / CC BY-SA 4.0'
        : 'Live Web · Apache-2.0 / CC BY-SA 4.0',
      tagline: isZh ? '面向创意的开放证据案卷。' : 'Open evidence docket for ideas.',
      summary: isZh
        ? '在编写代码前通过结构化 Case、SHA-256 校验 Exhibit、有据可查的 Challenge、多角色 Panel 评审与公开 Kill Log 证伪产品与工程假设。'
        : 'Falsify product and engineering assumptions before writing code using structured Cases, SHA-256 verified Exhibits, evidence-backed Challenges, multi-role Panel Reviews, and a public Kill Log.',
      facts: isZh
        ? ['结构化 Case 与 Exhibit', '证据驱动的 Challenge', '公开 Kill Log']
        : ['Structured Cases & Exhibits', 'Evidence-backed Challenges', 'Public Kill Log'],
      href: SITE_CONFIG.docketUrl,
      external: true,
      primaryCtaLabel: isZh ? '打开 Docket' : 'Open Docket',
      docsUrl: null,
      repoUrl: SITE_CONFIG.docketRepoUrl,
      repoLabel: 'GitHub',
      menuSubtitle: isZh ? '编码之前 · 证据案卷' : 'Before Code · Evidence docket',
    },
    {
      id: 'remand',
      stageNumber: '02',
      stageLabel: isZh ? '交付门禁' : 'At the Gate',
      name: 'Remand',
      statusLabel: `${versions.remand.cli} · MIT`,
      tagline: isZh
        ? '独立运行的 Agent 优先静态校验与格式化门禁。'
        : 'Standalone agent-first lint, format & integrity gate.',
      summary: isZh
        ? `通过单一 remand.toml（v2）在隔离缓存中托管 Oxlint、Oxfmt、Ruff 与 golangci-lint，叠加基于 diff 的 Tree-sitter 完整性守卫、单向熵棘轮、自定义语言扩展、@judexlabs/remand-lint 与 ${remandMcpToolCount} 工具 stdio MCP 服务。`
        : `Manage pinned Oxlint, Oxfmt, Ruff, and golangci-lint from a single remand.toml (v2) with isolated tool caching, diff-aware Tree-sitter guards, unidirectional entropy ratchets, custom language packs, @judexlabs/remand-lint, and an ${remandMcpToolCount}-tool stdio MCP server.`,
      facts: isZh
        ? [
            `${remandRuleCount} 条规范规则`,
            `${remandStackCount} 种内置栈 + 自定义语言`,
            '托管工具链与单向棘轮',
          ]
        : [
            `${remandRuleCount} canonical rules`,
            `${remandStackCount} stacks + custom languages`,
            'Managed tools & ratchets',
          ],
      href: toSitePath('/remand', locale),
      external: false,
      primaryCtaLabel: isZh ? '探索 Remand' : 'Explore Remand',
      docsUrl: toDocsPath('remand', locale),
      repoUrl: SITE_CONFIG.remandRepoUrl,
      repoLabel: 'GitHub',
      menuSubtitle: isZh
        ? '交付门禁 · 静态校验与格式化门禁'
        : 'At the Gate · Static lint & format gate',
    },
    {
      id: 'inquest',
      stageNumber: '03',
      stageLabel: isZh ? '浏览器实景' : 'In the Browser',
      name: 'Inquest',
      statusLabel: getInquestStatusLabel(locale),
      tagline: isZh ? '确定性实时 DOM 裁判。' : 'Deterministic live-DOM judge.',
      summary: isZh
        ? `在 Google Chrome 中以 ${inquestRuleCount} 条 W3C/WCAG 与工艺规则检查真实 localhost 与已登录页面，内置 Element Probe、WCAG 护栏 Theme Sandbox、可选 BYOK AI Critique 与 ${inquestMcpToolCount} 工具 127.0.0.1 本地回环 MCP 桥接。`
        : `Inspect real localhost and authenticated pages in Google Chrome with ${inquestRuleCount} W3C/WCAG & craft rules, Element Probe, WCAG-guarded Theme Sandbox, optional BYOK AI Critique, and a ${inquestMcpToolCount}-tool 127.0.0.1 loopback MCP bridge.`,
      facts: isZh
        ? [
            `${inquestRuleCount} 条 W3C/WCAG 与工艺规则`,
            '零 Token 实时 DOM 审计',
            '127.0.0.1 本地回环 MCP',
          ]
        : [
            `${inquestRuleCount} W3C/WCAG & craft rules`,
            'Zero-token live-DOM audit',
            '127.0.0.1 loopback MCP',
          ],
      href: toSitePath('/inquest', locale),
      external: false,
      primaryCtaLabel: isZh ? '探索 Inquest' : 'Explore Inquest',
      docsUrl: toDocsPath('inquest', locale),
      repoUrl: SITE_CONFIG.mcpRepoUrl,
      repoLabel: 'GitHub',
      menuSubtitle: isZh ? '浏览器实景 · 实时 DOM 审查' : 'In the Browser · Live-DOM judge',
    },
    {
      id: 'assize',
      stageNumber: '04',
      stageLabel: isZh ? '持续评测' : 'Continuous Evals',
      name: 'Assize',
      statusLabel: isZh ? '在线 Web · Apache-2.0 / CC BY 4.0' : 'Live Web · Apache-2.0 / CC BY 4.0',
      tagline: isZh
        ? '面向 Agent 与工具的受控消融评测引擎。'
        : 'Controlled (Driver × SUT) ablation engine.',
      summary: isZh
        ? '针对 Agent、Skill、MCP、CLI 与 SDK 运行受控 (Driver × SUT) 对照消融，输出 SHA-256 不可变评测包、三阶防奉承裁判阶梯、统计置信区间，并提供 CLI、MCP 与 Cloudflare Sandbox 1.0 运行时。'
        : 'Run controlled (Driver × SUT) ablations across Agents, Skills, MCP servers, CLIs, and SDKs with SHA-256 immutable trace bundles, the Three-Tier Judgment Ladder, confidence intervals, CLI, MCP, and Cloudflare Sandbox 1.0.',
      facts: isZh
        ? ['(Driver × SUT) 对照消融', '三阶防奉承裁判阶梯', 'SHA-256 不可变评测包']
        : ['(Driver × SUT) Ablation', 'Three-Tier Judgment Ladder', 'SHA-256 Trace Bundles'],
      href: SITE_CONFIG.assizeUrl,
      external: true,
      primaryCtaLabel: isZh ? '打开 Assize' : 'Open Assize',
      docsUrl: null,
      repoUrl: SITE_CONFIG.assizeRepoUrl,
      repoLabel: 'GitHub',
      menuSubtitle: isZh ? '持续评测 · 消融基准引擎' : 'Continuous Evals · Ablation engine',
    },
  ];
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

export function getProductForPath(pathname: string) {
  const normalized = pathname.replace(/\/+$/, '') || '/';

  if (normalized === '/remand') {
    return PRODUCTS.find((product) => product.id === 'remand') ?? null;
  }

  if (normalized === '/inquest') {
    return PRODUCTS.find((product) => product.id === 'inquest') ?? null;
  }

  return null;
}
