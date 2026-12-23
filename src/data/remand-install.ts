export interface RemandInstallTab {
  readonly id: 'binary' | 'cargo' | 'lint' | 'mcp';
  readonly label: string;
  readonly commandLabel: string;
  readonly command: string;
  readonly secondaryLabel?: string;
  readonly secondaryCommand?: string;
  readonly note: string;
}

export const REMAND_INSTALL_TABS: readonly RemandInstallTab[] = [
  {
    id: 'binary',
    label: 'macOS / Linux',
    commandLabel: 'Prebuilt binary installer',
    command:
      'curl -fsSL https://github.com/judexlabs/remand/releases/latest/download/install.sh | sh',
    secondaryLabel: 'Initialize repository',
    secondaryCommand: 'remand init --harness claude,cursor,codex,antigravity,git --preset standard',
    note: 'Verifies SHA256SUMS.txt automatically. Windows x86_64 .zip archives are attached to each remand@* GitHub Release.',
  },
  {
    id: 'cargo',
    label: 'Cargo',
    commandLabel: 'Install from crates.io',
    command: 'cargo install remand-cli',
    secondaryLabel: 'Run full gate',
    secondaryCommand: 'remand test && remand check --mode agent --require-evidence',
    note: 'Requires Rust >= 1.88.',
  },
  {
    id: 'lint',
    label: 'JS / TS Lint',
    commandLabel: 'Install deep rule plugin',
    command: 'pnpm add -D @judexlabs/remand-lint',
    secondaryLabel: 'Vite+ / Oxlint preset',
    secondaryCommand: `import { defineConfig } from 'vite-plus';
import remandLintStrict from '@judexlabs/remand-lint/oxlint/strict' with { type: 'json' };

export default defineConfig({
  lint: { extends: [remandLintStrict] },
});`,
    note: 'Ships 15 deep JS/TS rules for Vite+/Oxlint and ESLint v9+; overlapping Tree-sitter guards are automatically superseded.',
  },
  {
    id: 'mcp',
    label: 'MCP & Plugins',
    commandLabel: 'Install plugin for Antigravity, Claude Code, or Codex',
    command: `# Antigravity
agy plugin install https://github.com/judexlabs/remand/tree/release/plugins/remand

# Claude Code
/plugin marketplace add judexlabs/remand
/plugin install remand@remand

# Codex
codex plugin marketplace add judexlabs/remand
codex plugin add remand@remand`,
    secondaryLabel: 'Generic MCP Client (stdio)',
    secondaryCommand: `{
  "mcpServers": {
    "remand": {
      "command": "remand",
      "args": ["mcp"]
    }
  }
}`,
    note: 'Read-only stdio JSON-RPC 2.0 server exposing 5 tools: remand_check, remand_diff_audit, remand_ratchet_status, remand_test_receipt, remand_explain_rule.',
  },
] as const;

export const REMAND_STACKS = [
  {
    stack: 'TypeScript / JavaScript',
    manifests: 'package.json, tsconfig.json, vite.config.*',
    linter: 'vp lint, oxlint, eslint',
    formatter: 'vp fmt, oxfmt',
    tests: 'vp test, vitest, node --test',
    guards: '@judexlabs/remand-lint',
  },
  {
    stack: 'Rust',
    manifests: 'Cargo.toml',
    linter: 'cargo clippy',
    formatter: 'cargo fmt',
    tests: 'cargo nextest, cargo test',
    guards: 'Tree-sitter guards',
  },
  {
    stack: 'Python',
    manifests: 'pyproject.toml, ruff.toml, requirements.txt, setup.py',
    linter: 'ruff check',
    formatter: 'ruff format',
    tests: 'pytest (JUnit XML)',
    guards: 'Tree-sitter guards',
  },
  {
    stack: 'Go',
    manifests: 'go.mod',
    linter: 'golangci-lint (optional go vet)',
    formatter: 'gofmt',
    tests: 'go test -json',
    guards: 'Tree-sitter guards',
  },
] as const;

export const REMAND_PILLARS = [
  {
    code: 'RMD-CFG-001',
    title: 'Config-Lock Governance',
    body: 'Locks gate, linter, compiler, and CI config files against weakening in --mode agent while allowing strict downward edits inside [ratchet.*].',
  },
  {
    code: 'RMD-EVD-001..004',
    title: 'BLAKE3 Test Receipts',
    body: 'remand test binds passing suite counts to the workspace tree hash in .remand/receipt.json. --require-evidence rejects missing, stale, empty, or uncovered runs.',
  },
  {
    code: 'RMD-RAT-001..002',
    title: 'Unidirectional Entropy Ratchets',
    body: 'Tracks legacy debt across 6 baseline tables (file lines, directory size, waivers, rust unwrap, ts any, skipped tests). Baselines only tighten downward via remand ratchet sync.',
  },
  {
    code: '35 rules · 5 MCP tools',
    title: 'Tree-sitter Guards & @judexlabs/remand-lint',
    body: 'Audits diffs for suppressions, deleted assertions, fixed sleeps, silent errors, and non-contract comments — paired with 5 read-only stdio MCP tools.',
  },
] as const;

export const REMAND_VERDICT_SAMPLE = `FAIL (mode=agent, exit=2, 2 issues, 41ms)
RMD-CFG-001 [integrity] [ESCALATE_TO_HUMAN] remand.toml:1:1 — Locked configuration file modified in agent mode
  Why: Editing linter, compiler, workflow, or gate configuration weakens enforcement instead of fixing the underlying code defect.
  Fix: Revert the configuration change and fix the reported source defect directly; in agent mode only strict downward edits inside [ratchet.*] are permitted.
  Do NOT: Relax lint rules, widen ignore globs, alter tsconfig*.json, or modify CI workflows to bypass a failing check.
RMD-TST-004 [stability] [FIX] src/worker.test.ts:18:9 — Fixed wall-clock sleep inside test code
  Why: Hard-coded sleeps (setTimeout, Bun.sleep, waitForTimeout, thread::sleep, tokio::time::sleep, time.sleep, asyncio.sleep, time.Sleep) mask race conditions, slow test suites, and flake under load.
  Fix: Await a deterministic completion signal (event, promise, channel, condition variable, or fake timers) instead of sleeping.
  Do NOT: Increase the sleep duration, move it into a helper module, or add a WAIVER (this rule is never waivable).`;

export const REMAND_EXIT_CODES = [
  { code: '0', label: 'PASS', tone: 'pass', meaning: 'No blocking diagnostics found.' },
  {
    code: '1',
    label: 'FIX / LOWER_RATCHET',
    tone: 'warn',
    meaning: 'Fix reported source defects, re-run remand test, or run remand ratchet sync.',
  },
  {
    code: '2',
    label: 'ESCALATE_TO_HUMAN',
    tone: 'accent',
    meaning: 'Stop immediately and ask a human before touching locked files or suppressions.',
  },
  {
    code: '3',
    label: 'Operational Error',
    tone: 'muted',
    meaning: 'Invalid CLI flags, unknown rule ID, malformed config, git error, or runner crash.',
  },
] as const;
