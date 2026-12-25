import { SITE_CONFIG } from '@/config/site';
import { UPSTREAM_REMAND } from '@/data/upstream';
import type { Locale } from '@/i18n/locales';
import { STATIC_LIVE_VERSIONS, type LiveVersions } from '@/lib/live-versions';

const ruleCount = UPSTREAM_REMAND.rules.length;
const stackCount = UPSTREAM_REMAND.supportedStacks.length;
const mcpToolCount = UPSTREAM_REMAND.mcpTools.length;

export interface RemandDictionary {
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly hero: {
    readonly heading: string;
    readonly lead: string;
    readonly installCta: string;
    readonly docsCta: string;
    readonly metaLine: string;
  };
  readonly protocol: {
    readonly heading: string;
    readonly leadBeforeCode: string;
    readonly leadCode: string;
    readonly leadAfterCode: string;
    readonly terminalCommand: string;
    readonly terminalExit: string;
    readonly sampleAria: string;
    readonly exitCodes: {
      readonly '0': { readonly label: string; readonly meaning: string };
      readonly '1': { readonly label: string; readonly meaning: string };
      readonly '2': { readonly label: string; readonly meaning: string };
      readonly '3': { readonly label: string; readonly meaning: string };
    };
  };
  readonly capabilities: {
    readonly heading: string;
    readonly pillars: {
      readonly 'RMD-CFG-001': {
        readonly badge: string;
        readonly title: string;
        readonly body: string;
      };
      readonly 'RMD-EVD-001..004': {
        readonly badge: string;
        readonly title: string;
        readonly body: string;
      };
      readonly 'RMD-RAT-001..002': {
        readonly badge: string;
        readonly title: string;
        readonly body: string;
      };
      readonly '35 rules · 5 MCP tools': {
        readonly badge: string;
        readonly title: string;
        readonly body: string;
      };
    };
    readonly stacksHeading: string;
    readonly stackColumns: {
      readonly stack: string;
      readonly linter: string;
      readonly formatter: string;
      readonly tests: string;
      readonly guards: string;
    };
    readonly treeSitterGuardsLabel: string;
  };
  readonly install: {
    readonly heading: string;
    readonly leadBeforeCli: string;
    readonly cliCode: string;
    readonly leadBetween: string;
    readonly lintCode: string;
    readonly leadAfterLint: string;
    readonly docsNavAria: string;
    readonly docsLinks: {
      readonly overview: string;
      readonly rules: string;
      readonly config: string;
      readonly mcp: string;
    };
  };
  readonly installer: {
    readonly tabsAria: string;
    readonly copyCommand: string;
    readonly copySnippet: string;
    readonly tabCommandAriaSuffix: string;
    readonly tabSecondaryAriaSuffix: string;
    readonly footerNotice: string;
    readonly docsLinkLabel: string;
    readonly tabs: {
      readonly binary: {
        readonly label: string;
        readonly commandLabel: string;
        readonly secondaryLabel: string;
        readonly note: string;
      };
      readonly cargo: {
        readonly label: string;
        readonly commandLabel: string;
        readonly secondaryLabel: string;
        readonly note: string;
      };
      readonly lint: {
        readonly label: string;
        readonly commandLabel: string;
        readonly secondaryLabel: string;
        readonly note: string;
      };
      readonly mcp: {
        readonly label: string;
        readonly commandLabel: string;
        readonly secondaryLabel: string;
        readonly note: string;
      };
    };
  };
}

export const REMAND_DICTIONARY: Readonly<Record<Locale, RemandDictionary>> = {
  en: {
    metaTitle: 'Remand — Agent-First Verification Gate | Judex Labs',
    metaDescription:
      'Wrap Oxlint, Clippy, Ruff, and golangci-lint with diff-aware Tree-sitter integrity guards, BLAKE3 test receipts, unidirectional entropy ratchets, and a read-only MCP server.',
    hero: {
      heading: 'The agent-first verification gate.',
      lead: 'Wrap Oxlint, Clippy, Ruff, and golangci-lint without replacing them. Remand blocks inline suppressions, weakened configs, test tampering, and stale passing claims using diff-aware guards, BLAKE3 receipts, and unidirectional entropy ratchets.',
      installCta: 'Install Remand',
      docsCta: 'Read Remand Docs',
      metaLine: `${SITE_CONFIG.remandVersion} · MIT · ${ruleCount} rules · ${stackCount} language stacks · BLAKE3 receipts · ${mcpToolCount} read-only MCP tools`,
    },
    protocol: {
      heading: 'Deterministic verdicts. Clear stop signals.',
      leadBeforeCode: 'Every diagnostic carries canonical ',
      leadCode: 'Why / Fix / Do NOT',
      leadAfterCode:
        ' guidance across Compact, JSON schema v1, SARIF 2.1.0, and read-only MCP output.',
      terminalCommand: 'remand check --mode agent',
      terminalExit: 'exit 2',
      sampleAria: 'Sample remand check verdict output',
      exitCodes: {
        '0': { label: 'PASS', meaning: 'No blocking diagnostics found.' },
        '1': {
          label: 'FIX / LOWER_RATCHET',
          meaning: 'Fix reported source defects, re-run remand test, or run remand ratchet sync.',
        },
        '2': {
          label: 'ESCALATE_TO_HUMAN',
          meaning: 'Stop immediately and ask a human before touching locked files or suppressions.',
        },
        '3': {
          label: 'Operational Error',
          meaning:
            'Invalid CLI flags, unknown rule ID, malformed config, git error, or runner crash.',
        },
      },
    },
    capabilities: {
      heading: 'Close the loop linters leave open.',
      pillars: {
        'RMD-CFG-001': {
          badge: 'RMD-CFG-001',
          title: 'Config-Lock Governance',
          body: 'Locks gate, linter, compiler, and CI config files against weakening in --mode agent while allowing strict downward edits inside [ratchet.*].',
        },
        'RMD-EVD-001..004': {
          badge: 'RMD-EVD-001..004',
          title: 'BLAKE3 Test Receipts',
          body: 'remand test binds passing suite counts to the workspace tree hash in .remand/receipt.json. --require-evidence rejects missing, stale, empty, or uncovered runs.',
        },
        'RMD-RAT-001..002': {
          badge: 'RMD-RAT-001..002',
          title: 'Unidirectional Entropy Ratchets',
          body: 'Tracks legacy debt across 6 baseline tables (file lines, directory size, waivers, rust unwrap, ts any, skipped tests). Baselines only tighten downward via remand ratchet sync.',
        },
        '35 rules · 5 MCP tools': {
          badge: `${ruleCount} rules · ${mcpToolCount} MCP tools`,
          title: 'Tree-sitter Guards & @judexlabs/remand-lint',
          body: `Audits diffs for suppressions, deleted assertions, fixed sleeps, silent errors, and non-contract comments — paired with ${mcpToolCount} read-only stdio MCP tools.`,
        },
      },
      stacksHeading: 'Supported Stacks',
      stackColumns: {
        stack: 'Stack',
        linter: 'Linter',
        formatter: 'Formatter',
        tests: 'Tests',
        guards: 'Guards / Plugin',
      },
      treeSitterGuardsLabel: 'Tree-sitter guards',
    },
    install: {
      heading: 'Install Remand.',
      leadBeforeCli: 'Shipped as two independent MIT-licensed artifacts: ',
      cliCode: 'remand',
      leadBetween: ' (CLI + MCP server) and ',
      lintCode: '@judexlabs/remand-lint',
      leadAfterLint: ' (15 JS/TS rules).',
      docsNavAria: 'Remand documentation',
      docsLinks: {
        overview: 'Remand Overview',
        rules: `${ruleCount} Canonical Rules`,
        config: 'remand.toml Reference',
        mcp: 'MCP & Agent Plugins',
      },
    },
    installer: {
      tabsAria: 'Remand installation methods',
      copyCommand: 'Copy command',
      copySnippet: 'Copy snippet',
      tabCommandAriaSuffix: 'install command',
      tabSecondaryAriaSuffix: 'secondary command',
      footerNotice: 'MIT-licensed · SHA256SUMS.txt verified · zero Judex Labs telemetry',
      docsLinkLabel: 'judexlabs.com/docs/remand',
      tabs: {
        binary: {
          label: 'macOS / Linux',
          commandLabel: 'Prebuilt binary installer',
          secondaryLabel: 'Initialize repository',
          note: 'Verifies SHA256SUMS.txt automatically. Windows x86_64 .zip archives are attached to each remand@* GitHub Release.',
        },
        cargo: {
          label: 'Cargo',
          commandLabel: 'Install from crates.io',
          secondaryLabel: 'Run full gate',
          note: 'Requires Rust >= 1.88.',
        },
        lint: {
          label: 'JS / TS Lint',
          commandLabel: 'Install deep rule plugin',
          secondaryLabel: 'Vite+ / Oxlint preset',
          note: 'Ships 15 deep JS/TS rules for Vite+/Oxlint and ESLint v9+; overlapping Tree-sitter guards are automatically superseded.',
        },
        mcp: {
          label: 'MCP & Plugins',
          commandLabel: 'Install plugin for Antigravity, Claude Code, or Codex',
          secondaryLabel: 'Generic MCP Client (stdio)',
          note: 'Read-only stdio JSON-RPC 2.0 server exposing 5 tools: remand_check, remand_diff_audit, remand_ratchet_status, remand_test_receipt, remand_explain_rule.',
        },
      },
    },
  },
  'zh-cn': {
    metaTitle: 'Remand — Agent 优先的验证门禁 | Judex Labs',
    metaDescription:
      '包裹 Oxlint、Clippy、Ruff 与 golangci-lint，叠加基于 diff 的 Tree-sitter 完整性守卫、BLAKE3 测试凭证、单向熵棘轮与只读 MCP 服务。',
    hero: {
      heading: 'Agent 优先的验证门禁。',
      lead: '包裹 Oxlint、Clippy、Ruff 与 golangci-lint，而非替代它们。Remand 通过基于 diff 的完整性守卫、BLAKE3 凭证与单向熵棘轮，拦截行内豁免、配置弱化、测试篡改与过期通过声明。',
      installCta: '安装 Remand',
      docsCta: '阅读 Remand 文档',
      metaLine: `${SITE_CONFIG.remandVersion} · MIT · ${ruleCount} 条规则 · ${stackCount} 种语言栈 · BLAKE3 凭证 · ${mcpToolCount} 个只读 MCP 工具`,
    },
    protocol: {
      heading: '确定性裁决，清晰的停机信号。',
      leadBeforeCode:
        '每条诊断均在 Compact、JSON schema v1、SARIF 2.1.0 与只读 MCP 输出中附带规范的 ',
      leadCode: 'Why / Fix / Do NOT',
      leadAfterCode: ' 指引。',
      terminalCommand: 'remand check --mode agent',
      terminalExit: 'exit 2',
      sampleAria: 'remand check 裁决输出示例',
      exitCodes: {
        '0': { label: 'PASS', meaning: '无阻断性诊断。' },
        '1': {
          label: 'FIX / LOWER_RATCHET',
          meaning: '修复源码缺陷、重跑 remand test，或执行 remand ratchet sync。',
        },
        '2': {
          label: 'ESCALATE_TO_HUMAN',
          meaning: '立即停机并请求人工介入，不得擅自修改锁定配置或添加豁免。',
        },
        '3': {
          label: '运行错误',
          meaning: '排查无效 CLI 参数、未知规则 ID、配置语法错误、Git 错误或子进程崩溃。',
        },
      },
    },
    capabilities: {
      heading: '补全原生 Linter 留下的闭环缺口。',
      pillars: {
        'RMD-CFG-001': {
          badge: 'RMD-CFG-001',
          title: '配置锁定治理',
          body: '在 --mode agent 下锁定门禁、Linter、编译器与 CI 配置文件，防止被削弱；仅允许对 [ratchet.*] 执行严格向下收紧。',
        },
        'RMD-EVD-001..004': {
          badge: 'RMD-EVD-001..004',
          title: 'BLAKE3 测试凭证',
          body: 'remand test 将通过的测试数量与工作区树哈希绑定写入 .remand/receipt.json。启用 --require-evidence 时拒绝缺失、过期、空跑或未覆盖作用域的凭证。',
        },
        'RMD-RAT-001..002': {
          badge: 'RMD-RAT-001..002',
          title: '单向熵棘轮',
          body: '在 6 张基线表（文件行数、目录大小、存量豁免、Rust unwrap、TS any、跳过测试）中追踪技术债，基线只能通过 remand ratchet sync 单向收紧。',
        },
        '35 rules · 5 MCP tools': {
          badge: `${ruleCount} 条规则 · ${mcpToolCount} 个 MCP 工具`,
          title: 'Tree-sitter 守卫与 @judexlabs/remand-lint',
          body: `审计 diff 中的行内豁免、删断言、固定睡眠、静默吞错与非契约注释，并配套 ${mcpToolCount} 个只读 stdio MCP 工具。`,
        },
      },
      stacksHeading: '支持的语言栈',
      stackColumns: {
        stack: '语言栈',
        linter: 'Linter',
        formatter: 'Formatter',
        tests: '测试器',
        guards: '守卫 / 插件',
      },
      treeSitterGuardsLabel: 'Tree-sitter 守卫',
    },
    install: {
      heading: '安装 Remand。',
      leadBeforeCli: '以两个独立版本化的 MIT 许可产物发布：',
      cliCode: 'remand',
      leadBetween: '（CLI 与 MCP 服务）和 ',
      lintCode: '@judexlabs/remand-lint',
      leadAfterLint: '（15 条 JS/TS 规则）。',
      docsNavAria: 'Remand 文档导航',
      docsLinks: {
        overview: 'Remand 概览',
        rules: `${ruleCount} 条规范规则`,
        config: 'remand.toml 配置参考',
        mcp: 'MCP 与 Agent 插件',
      },
    },
    installer: {
      tabsAria: 'Remand 安装方式',
      copyCommand: '复制命令',
      copySnippet: '复制片段',
      tabCommandAriaSuffix: '安装命令',
      tabSecondaryAriaSuffix: '后续命令',
      footerNotice: 'MIT 许可 · SHA256SUMS.txt 校验 · 零 Judex Labs 遥测',
      docsLinkLabel: 'judexlabs.com/zh-cn/docs/remand',
      tabs: {
        binary: {
          label: 'macOS / Linux',
          commandLabel: '预编译二进制安装脚本',
          secondaryLabel: '初始化仓库',
          note: '自动校验 SHA256SUMS.txt。Windows x86_64 .zip 压缩包随每个 remand@* GitHub Release 一起发布。',
        },
        cargo: {
          label: 'Cargo',
          commandLabel: '从 crates.io 安装',
          secondaryLabel: '运行完整门禁',
          note: '需要 Rust >= 1.88。',
        },
        lint: {
          label: 'JS / TS Lint',
          commandLabel: '安装深度规则插件',
          secondaryLabel: 'Vite+ / Oxlint 预设',
          note: '提供 15 条面向 Vite+/Oxlint 与 ESLint v9+ 的深度 JS/TS 规则；启用后自动取代重叠的 Tree-sitter 守卫。',
        },
        mcp: {
          label: 'MCP 与插件',
          commandLabel: '为 Antigravity、Claude Code 或 Codex 安装插件',
          secondaryLabel: '通用 MCP 客户端 (stdio)',
          note: '只读 stdio JSON-RPC 2.0 服务，暴露 5 个工具：remand_check、remand_diff_audit、remand_ratchet_status、remand_test_receipt、remand_explain_rule。',
        },
      },
    },
  },
};

export function getRemandDictionary(
  locale: Locale,
  versions: LiveVersions = STATIC_LIVE_VERSIONS,
): RemandDictionary {
  const base = REMAND_DICTIONARY[locale];
  if (versions.remand.cli === SITE_CONFIG.remandVersion) {
    return base;
  }

  const metaLine =
    locale === 'zh-cn'
      ? `${versions.remand.cli} · MIT · ${ruleCount} 条规则 · ${stackCount} 种语言栈 · BLAKE3 凭证 · ${mcpToolCount} 个只读 MCP 工具`
      : `${versions.remand.cli} · MIT · ${ruleCount} rules · ${stackCount} language stacks · BLAKE3 receipts · ${mcpToolCount} read-only MCP tools`;

  return {
    ...base,
    hero: {
      ...base.hero,
      metaLine,
    },
  };
}
