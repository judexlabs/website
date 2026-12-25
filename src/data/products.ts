import { SITE_CONFIG } from '@/config/site';
import { UPSTREAM_INQUEST_MCP, UPSTREAM_REMAND } from '@/data/upstream';
import type { Locale } from '@/i18n/locales';
import { toDocsPath, toSitePath } from '@/i18n/urls';
import { STATIC_LIVE_VERSIONS, type LiveVersions } from '@/lib/live-versions';

export type ProductId = 'docket' | 'remand' | 'inquest';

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
const inquestRuleCount = UPSTREAM_INQUEST_MCP.rules.length;
const inquestMcpToolCount = UPSTREAM_INQUEST_MCP.mcpTools.length;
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
      tagline: isZh ? 'Agent 优先的验证门禁。' : 'Agent-first verification gate.',
      summary: isZh
        ? `包裹 Oxlint、Clippy、Ruff 与 golangci-lint，叠加基于 diff 的 Tree-sitter 完整性守卫、BLAKE3 测试凭证、单向熵棘轮、@judexlabs/remand-lint 与 ${remandMcpToolCount} 工具只读 stdio MCP 服务。`
        : `Wrap Oxlint, Clippy, Ruff, and golangci-lint with diff-aware Tree-sitter integrity guards, BLAKE3-hashed test receipts, unidirectional entropy ratchets, @judexlabs/remand-lint, and a ${remandMcpToolCount}-tool read-only stdio MCP server.`,
      facts: isZh
        ? [`${remandRuleCount} 条规范规则`, `${remandStackCount} 种语言栈`, 'BLAKE3 凭证与单向棘轮']
        : [
            `${remandRuleCount} canonical rules`,
            `${remandStackCount} language stacks`,
            'BLAKE3 receipts & ratchets',
          ],
      href: toSitePath('/remand', locale),
      external: false,
      primaryCtaLabel: isZh ? '探索 Remand' : 'Explore Remand',
      docsUrl: toDocsPath('remand', locale),
      repoUrl: SITE_CONFIG.remandRepoUrl,
      repoLabel: 'GitHub',
      menuSubtitle: isZh ? '交付门禁 · 验证门禁' : 'At the Gate · Verification gate',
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
      repoLabel: 'inquest-mcp',
      menuSubtitle: isZh ? '浏览器实景 · 实时 DOM 审查' : 'In the Browser · Live-DOM judge',
    },
  ];
}

export function getPhilosophyPillars(locale: Locale): readonly PhilosophyPillar[] {
  if (locale === 'zh-cn') {
    return [
      {
        index: '01',
        title: '确定性先于概率性',
        body: '在向 LLM 征询意见前，先以毫秒级速度运行零 Token、基于规范的检查。',
      },
      {
        index: '02',
        title: '锚定真实运行环境',
        body: '基于真实的 localhost 标签页、git diff、工作区树哈希与可溯源外部证据进行校验，而非凭空猜测。',
      },
      {
        index: '03',
        title: '开放协议，零追踪隐私',
        body: '采用 MIT 与 Apache-2.0 协议、本地回环 MCP 桥接与本地优先工作流，绝不采集 Judex Labs 追踪遥测。',
      },
    ];
  }

  return [
    {
      index: '01',
      title: 'Deterministic before Probabilistic',
      body: 'Run zero-token, spec-backed checks in milliseconds before asking an LLM for opinion.',
    },
    {
      index: '02',
      title: 'Grounded in Real Environments',
      body: 'Verify against real localhost tabs, git diffs, workspace tree hashes, and attributed external exhibits instead of synthetic guesses.',
    },
    {
      index: '03',
      title: 'Open Protocols, Zero-Tracking Privacy',
      body: 'MIT and Apache-2.0 protocols, loopback MCP bridges, and local-first workflows with zero Judex Labs tracking telemetry.',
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
