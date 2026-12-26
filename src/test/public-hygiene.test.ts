import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { EDGE_REDIRECT_RULES, SAME_HOST_REDIRECTS } from '@/lib/redirects';
import { CONTRACTS, readRepoFile, walkFiles } from './contracts.fixture';

const { distDir, repoRoot } = CONTRACTS;

// WHY: Legacy redirect rules and negative unit-test assertions intentionally cite retired hosts.
const PATTERN_ALLOWLIST: Readonly<Record<string, ReadonlySet<string>>> = {
  'docs.judexlabs.com': new Set([
    'src/lib/redirects.ts',
    'src/lib/redirects.test.ts',
    'src/server.test.ts',
    'src/lib/llms.test.ts',
    'docs/cloudflare-redirects.md',
  ]),
  'litingyes/judex': new Set(['src/test/site-contracts.test.ts']),
  'inquest-mcp/blob/main/': new Set(['src/test/site-contracts.test.ts']),
  'inquest/blob/main/': new Set(['src/test/site-contracts.test.ts']),
};

const ROOT_GOVERNANCE_AND_CONFIG_FILES = [
  'README.md',
  'AGENTS.md',
  'package.json',
  'vite.config.ts',
  'wrangler.jsonc',
  'tsconfig.json',
  'components.json',
  'remand.toml',
] as const;

describe('dual licensing and governance files', () => {
  it('uses official CC BY 4.0 in LICENSE without CC0 1.0', () => {
    const license = readRepoFile('LICENSE');

    expect(license).toContain('Attribution 4.0 International');
    expect(license).not.toContain('CC0 1.0');
  });

  it('ships MIT License in LICENSE-MIT', () => {
    const mit = readRepoFile('LICENSE-MIT');

    expect(mit).toContain('MIT License');
    expect(mit).toContain('Copyright (c) 2026 Judex Labs');
  });

  it('reserves trademarks and documents dual licensing and OFL fonts in NOTICE', () => {
    const notice = readRepoFile('NOTICE');

    expect(notice).toMatch(/trademarks?.*All rights in these marks are reserved/is);
    expect(notice).toContain('CC BY 4.0');
    expect(notice).toContain('MIT License');
    expect(notice).toContain('OFL-1.1');
  });

  it('documents public dual licensing, trademark reservation, and slimmed portal stack in README.md and AGENTS.md', () => {
    const readme = readRepoFile('README.md');
    const agents = readRepoFile('AGENTS.md');

    for (const doc of [readme, agents]) {
      expect(doc).toContain('PUBLIC, dual-licensed');
      expect(doc).toContain('CC BY 4.0');
      expect(doc).toContain('MIT');
      expect(doc).toContain('LICENSE');
      expect(doc).toContain('LICENSE-MIT');
      expect(doc).toContain('NOTICE');
      expect(doc).toContain('All Rights Reserved');
      expect(doc).toContain('TanStack Start');
      expect(doc).toContain('Rubric');
      expect(doc).toContain('11 HTML files');
      expect(doc).toContain('inquest-legal.json');
      expect(doc).toContain('ecosystem.json');
      expect(doc).toContain('docs/cloudflare-redirects.md');
      expect(doc).not.toContain('build-pagefind.mjs');
    }

    expect(agents).toContain('remand.toml');
    expect(agents).toContain('vite.config.ts');
    expect(agents).toContain('src/components/ui/**');
    expect(agents).toContain('components.json');
    expect(agents).toContain('sourceSha256');
    expect(agents).not.toMatch(/\*\*PRIVATE\*\*/);
  });

  it('keeps docs/cloudflare-redirects.md synchronized with all 9 EDGE_REDIRECT_RULES and 26 SAME_HOST_REDIRECTS', () => {
    const runbook = readRepoFile('docs/cloudflare-redirects.md');

    expect(runbook).toContain('100::');
    expect(runbook).toContain('judexlabs-docs');
    expect(runbook).toContain('curl -I');
    expect(runbook).not.toContain('20 Bulk Redirects');

    let previousIndex = -1;

    for (let i = 0; i < EDGE_REDIRECT_RULES.length; i += 1) {
      const rule = EDGE_REDIRECT_RULES[i];

      if (rule === undefined) {
        continue;
      }

      const heading = `### Rule ${String(i + 1)} — \`${rule.id}\``;
      const start = runbook.indexOf(heading);

      expect(start, `missing ${heading}`).toBeGreaterThan(previousIndex);
      previousIndex = start;

      const nextHeading = runbook.indexOf('\n### ', start + heading.length);
      const section = nextHeading === -1 ? runbook.slice(start) : runbook.slice(start, nextHeading);

      expect(section).toContain(rule.expression);
      expect(section).toContain(rule.targetExpression);
      expect(section).toContain(`**Status code:** \`${String(rule.statusCode)}\``);
      expect(section).toContain(
        `**Preserve query string:** \`${String(rule.preserveQueryString)}\``,
      );
    }

    for (const rule of SAME_HOST_REDIRECTS) {
      expect(runbook).toContain(`${rule.from} ${rule.to} ${String(rule.status)}`);
    }
  });

  it('removes stale static public/llms.txt so build-static-endpoints owns /llms.txt', () => {
    expect(fs.existsSync(path.join(repoRoot, 'public/llms.txt'))).toBe(false);
  });
});

describe('public-repo hygiene across source, configs, public assets, and dist/client', () => {
  it('contains zero forbidden patterns or private references', () => {
    const filesToScan = [
      ...['src', 'scripts', 'public'].flatMap((dir) => walkFiles(path.join(repoRoot, dir))),
      ...ROOT_GOVERNANCE_AND_CONFIG_FILES.map((name) => path.join(repoRoot, name)),
      path.join(repoRoot, 'docs/cloudflare-redirects.md'),
      ...walkFiles(distDir),
    ].filter((file) => CONTRACTS.textExtensions.has(path.extname(file)));

    const selfPath = path.resolve(import.meta.filename);
    const violations: string[] = [];

    for (const file of filesToScan) {
      const absPath = path.resolve(file);
      const rawContent = fs.readFileSync(absPath, 'utf8');
      let content = rawContent;

      if (absPath === CONTRACTS.selfFile) {
        content = rawContent.replace(/forbiddenPatterns:\s*\[[\s\S]*?\],/, '');
      } else if (absPath === selfPath) {
        content = rawContent.replace(/const PATTERN_ALLOWLIST:[\s\S]*?=\s*\{[\s\S]*?\n\};/, '');
      }

      const rel = path.relative(repoRoot, absPath).replaceAll(path.sep, '/');

      for (const pattern of CONTRACTS.forbiddenPatterns) {
        if (PATTERN_ALLOWLIST[pattern]?.has(rel)) {
          continue;
        }

        if (content.includes(pattern)) {
          violations.push(`${rel}: contains forbidden pattern "${pattern}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
