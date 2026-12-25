import { SITE_CONFIG } from '@/config/site';
import { UPSTREAM_INQUEST_MCP, UPSTREAM_REMAND } from '@/data/upstream';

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

const remandRuleCount = UPSTREAM_REMAND.rules.length;
const remandStackCount = UPSTREAM_REMAND.supportedStacks.length;
const remandMcpToolCount = UPSTREAM_REMAND.mcpTools.length;
const inquestRuleCount = UPSTREAM_INQUEST_MCP.rules.length;
const inquestMcpToolCount = UPSTREAM_INQUEST_MCP.mcpTools.length;
const chromeStore = SITE_CONFIG.stores.chrome;

const inquestStatusLabel =
  chromeStore.status !== 'live'
    ? `${SITE_CONFIG.version} · Store Review Pending`
    : chromeStore.liveVersion && chromeStore.liveVersion !== SITE_CONFIG.version
      ? `${SITE_CONFIG.version} · Chrome Web Store (live ${chromeStore.liveVersion})`
      : `${SITE_CONFIG.version} · Chrome Web Store`;

export const PRODUCTS: readonly ProductEntry[] = [
  {
    id: 'docket',
    stageNumber: '01',
    stageLabel: 'Before Code',
    name: 'Docket',
    statusLabel: 'Live Web · Apache-2.0 / CC BY-SA 4.0',
    tagline: 'Open evidence docket for ideas.',
    summary:
      'Falsify product and engineering assumptions before writing code using structured Cases, SHA-256 verified Exhibits, evidence-backed Challenges, multi-role Panel Reviews, and a public Kill Log.',
    facts: ['Structured Cases & Exhibits', 'Evidence-backed Challenges', 'Public Kill Log'],
    href: SITE_CONFIG.docketUrl,
    external: true,
    primaryCtaLabel: 'Open Docket',
    docsUrl: null,
    repoUrl: SITE_CONFIG.docketRepoUrl,
    repoLabel: 'GitHub',
    menuSubtitle: 'Before Code · Evidence docket',
  },
  {
    id: 'remand',
    stageNumber: '02',
    stageLabel: 'At the Gate',
    name: 'Remand',
    statusLabel: `${SITE_CONFIG.remandVersion} · MIT`,
    tagline: 'Agent-first verification gate.',
    summary: `Wrap Oxlint, Clippy, Ruff, and golangci-lint with diff-aware Tree-sitter integrity guards, BLAKE3-hashed test receipts, unidirectional entropy ratchets, @judexlabs/remand-lint, and a ${remandMcpToolCount}-tool read-only stdio MCP server.`,
    facts: [
      `${remandRuleCount} canonical rules`,
      `${remandStackCount} language stacks`,
      'BLAKE3 receipts & ratchets',
    ],
    href: '/remand',
    external: false,
    primaryCtaLabel: 'Explore Remand',
    docsUrl: SITE_CONFIG.remandDocsUrl,
    repoUrl: SITE_CONFIG.remandRepoUrl,
    repoLabel: 'GitHub',
    menuSubtitle: 'At the Gate · Verification gate',
  },
  {
    id: 'inquest',
    stageNumber: '03',
    stageLabel: 'In the Browser',
    name: 'Inquest',
    statusLabel: inquestStatusLabel,
    tagline: 'Deterministic live-DOM judge.',
    summary: `Inspect real localhost and authenticated pages in Google Chrome with ${inquestRuleCount} W3C/WCAG & craft rules, Element Probe, WCAG-guarded Theme Sandbox, optional BYOK AI Critique, and a ${inquestMcpToolCount}-tool 127.0.0.1 loopback MCP bridge.`,
    facts: [
      `${inquestRuleCount} W3C/WCAG & craft rules`,
      'Zero-token live-DOM audit',
      '127.0.0.1 loopback MCP',
    ],
    href: '/inquest',
    external: false,
    primaryCtaLabel: 'Explore Inquest',
    docsUrl: SITE_CONFIG.inquestDocsUrl,
    repoUrl: SITE_CONFIG.mcpRepoUrl,
    repoLabel: 'inquest-mcp',
    menuSubtitle: 'In the Browser · Live-DOM judge',
  },
] as const;

export const PHILOSOPHY_PILLARS = [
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
] as const;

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
