import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { SITE_CONFIG } from '@/config/site';
import {
  CHROME_DATA_USE_CERTIFICATIONS,
  EXTENSION_DATA_DISCLOSURES,
  EXTENSION_PERMISSIONS,
} from '@/data/privacy-extension';
import { PRODUCTS } from '@/data/products';
import { RULE_COPY, RULE_ITEMS } from '@/data/rules';
import {
  UPSTREAM_INQUEST_EXTENSION,
  UPSTREAM_INQUEST_MCP,
  UPSTREAM_REMAND,
  UPSTREAM_SYNC_STATE,
} from '@/data/upstream';
import { verifyDataDir } from '../../tools/sync-upstream/src/sync.ts';
import {
  CONTRACTS,
  readDistFile,
  readRepoFile,
  readRouteHtml,
  toLocalizedRoute,
  walkFiles,
} from './contracts.fixture';

const UPSTREAM_DIR = path.resolve(import.meta.dirname, '../data/upstream');

function parseMajorMinor(raw: string) {
  const match = raw.match(/^(\d+)\.(\d+)(?:\.\d+)?/);

  if (match === null) {
    throw new Error(`Invalid version or major.minor string: "${raw}".`);
  }

  return { major: Number(match[1]), minor: Number(match[2]), label: `${match[1]}.${match[2]}` };
}

function compareMajorMinor(left: string, right: string) {
  const a = parseMajorMinor(left);
  const b = parseMajorMinor(right);

  return a.major !== b.major ? a.major - b.major : a.minor - b.minor;
}

function stripFencedCodeBlocks(markdown: string) {
  const out: string[] = [];
  let fenceChar: '`' | '~' | null = null;
  let fenceLength = 0;

  for (const line of markdown.split('\n')) {
    if (fenceChar === null) {
      const openMatch = line.match(/^[ \t]*(`{3,}|~{3,})/);

      if (openMatch?.[1] !== undefined) {
        fenceChar = openMatch[1][0] as '`' | '~';
        fenceLength = openMatch[1].length;
        continue;
      }

      out.push(line);
      continue;
    }

    if (new RegExp(`^[ \\t]*${fenceChar}{${fenceLength},}[ \\t]*$`).test(line)) {
      fenceChar = null;
      fenceLength = 0;
    }
  }

  return out.join('\n');
}

function stripHtmlText(html: string) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&#39;', "'")
    .replaceAll('\u2019', "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function listLocaleMdxFiles(locale: 'en' | 'zh-cn') {
  const root = path.join(CONTRACTS.repoRoot, 'src/content/docs', locale);

  return walkFiles(root)
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => path.relative(root, file).replaceAll(path.sep, '/'))
    .toSorted();
}

describe('upstream snapshot, protocol export, and bilingual MDX parity', () => {
  it('verifies canonical snapshots and aligns sync-state major.minor watermarks', () => {
    const state = verifyDataDir(UPSTREAM_DIR);

    expect(state.sources['inquest-mcp'].syncedMajorMinor).toBe(
      parseMajorMinor(UPSTREAM_INQUEST_MCP.artifacts.mcp.version).label,
    );
    expect(
      compareMajorMinor(
        UPSTREAM_INQUEST_MCP.artifacts.protocol.version,
        state.sources['inquest-mcp'].syncedMajorMinor,
      ),
    ).toBeLessThanOrEqual(0);
    expect(state.sources['inquest-extension'].syncedMajorMinor).toBe(
      parseMajorMinor(UPSTREAM_INQUEST_EXTENSION.version).label,
    );
    expect(state.sources.remand.syncedMajorMinor).toBe(
      parseMajorMinor(UPSTREAM_REMAND.artifacts.cli.version).label,
    );
    expect(
      compareMajorMinor(
        UPSTREAM_REMAND.artifacts.lint.version,
        state.sources.remand.syncedMajorMinor,
      ),
    ).toBeLessThanOrEqual(0);
    expect(UPSTREAM_SYNC_STATE).toEqual(state);
  });

  it('matches RULE_COPY, SITE_CONFIG, PRODUCTS, privacy exports, and protocolExports', () => {
    const upstreamIds = UPSTREAM_INQUEST_MCP.rules.map((rule) => rule.id).toSorted();

    expect(upstreamIds).toHaveLength(22);
    expect(Object.keys(RULE_COPY).toSorted()).toEqual(upstreamIds);
    expect(RULE_ITEMS.map((rule) => rule.id)).toEqual(
      UPSTREAM_INQUEST_MCP.rules.map((rule) => rule.id),
    );
    expect(SITE_CONFIG.version).toBe('0.3.0');
    expect(SITE_CONFIG.remandVersion).toBe('0.1.0');
    expect(SITE_CONFIG.stores.chrome.status).toBe('live');
    expect(SITE_CONFIG.stores.chrome.liveVersion).toBe('0.1.0');
    expect(SITE_CONFIG.stores.chrome.url).toBe(UPSTREAM_INQUEST_EXTENSION.stores.chrome.url);
    expect(EXTENSION_DATA_DISCLOSURES).toBe(UPSTREAM_INQUEST_EXTENSION.dataDisclosures);
    expect(EXTENSION_PERMISSIONS).toBe(UPSTREAM_INQUEST_EXTENSION.permissions);
    expect(CHROME_DATA_USE_CERTIFICATIONS).toBe(
      UPSTREAM_INQUEST_EXTENSION.chromeDataUseCertifications,
    );

    const remand = PRODUCTS.find((product) => product.id === 'remand');
    const inquest = PRODUCTS.find((product) => product.id === 'inquest');

    expect(remand?.facts).toContain(`${UPSTREAM_REMAND.rules.length} canonical rules`);
    expect(inquest?.facts).toContain(`${UPSTREAM_INQUEST_MCP.rules.length} W3C/WCAG & craft rules`);
    expect(inquest?.summary).toContain(
      `${UPSTREAM_INQUEST_MCP.mcpTools.length}-tool 127.0.0.1 loopback MCP bridge`,
    );

    const allowedSymbols = new Set([
      ...UPSTREAM_INQUEST_MCP.protocol.runtimeExports,
      ...UPSTREAM_INQUEST_MCP.protocol.typeExports,
    ]);

    expect(CONTRACTS.protocolExports.filter((symbol) => !allowedSymbols.has(symbol))).toEqual([]);
  });

  it('keeps EN and ZH-CN MDX route sets identical with matching H2 heading counts', () => {
    const enFiles = listLocaleMdxFiles('en');
    const zhFiles = listLocaleMdxFiles('zh-cn');

    expect(zhFiles).toEqual(enFiles);
    expect(enFiles).toHaveLength(CONTRACTS.allDocPageSlugs.length);

    const mismatches: string[] = [];

    for (const rel of enFiles) {
      const enBody = stripFencedCodeBlocks(
        readRepoFile(`src/content/docs/en/${rel}`)
          .replaceAll('\r\n', '\n')
          .replace(/^---\n[\s\S]*?\n---\n?/, ''),
      );
      const zhBody = stripFencedCodeBlocks(
        readRepoFile(`src/content/docs/zh-cn/${rel}`)
          .replaceAll('\r\n', '\n')
          .replace(/^---\n[\s\S]*?\n---\n?/, ''),
      );
      const enH2 = (enBody.match(/^##\s+/gm) ?? []).length;
      const zhH2 = (zhBody.match(/^##\s+/gm) ?? []).length;

      if (enH2 !== zhH2) {
        mismatches.push(`${rel}: EN=${enH2}, ZH-CN=${zhH2}`);
      }
    }

    expect(mismatches).toEqual([]);
  });
});

describe('Inquest and Remand parity across EN/ZH-CN built HTML and LLM corpora', () => {
  it('documents all 22 Inquest rules, 5 themes, 8 permissions, 7 disclosures, and 3 certifications', () => {
    for (const locale of CONTRACTS.locales) {
      const overviewHtml = readRouteHtml(toLocalizedRoute('inquest/rules', locale.id));

      for (const group of CONTRACTS.rulePages) {
        const route = toLocalizedRoute(group.slug, locale.id);
        const html = readRouteHtml(route);

        expect(html, `${route} severity`).toContain(group.severity);

        for (const rule of group.rules) {
          expect(html, `${route} rule ${rule.id}`).toContain(rule.id);
          expect(overviewHtml, `${locale.id} overview rule ${rule.id}`).toContain(rule.id);

          for (const url of rule.urls) {
            expect(html, `${route} standard ${url}`).toContain(url);
          }
        }
      }

      const themeHtml = readRouteHtml(
        toLocalizedRoute('inquest/workflows/theme-sandbox', locale.id),
      );

      for (const preset of CONTRACTS.themePresets) {
        expect(themeHtml, `${locale.id} theme preset ${preset}`).toContain(preset);
      }

      const secHtml = readRouteHtml(
        toLocalizedRoute('inquest/security-and-permissions', locale.id),
      );
      const secText = stripHtmlText(secHtml);

      for (const permission of CONTRACTS.requiredPermissions) {
        expect(secHtml, `${locale.id} permission ${permission}`).toContain(permission);
      }

      const dataRows =
        secHtml.match(/<table\b[^>]*>[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/)?.[1]?.match(/<tr\b/g) ??
        [];

      expect(dataRows).toHaveLength(7);

      for (const token of [
        'websiteContent',
        'ws://127.0.0.1:<port>',
        '/robots.txt',
        '/llms.txt',
        '/llms-full.txt',
        "credentials: 'omit'",
        "cache: 'no-store'",
        'https://id.judexlabs.com',
      ]) {
        expect(secText, `${locale.id} security ${token}`).toContain(token);
      }

      const installHtml = readRouteHtml(toLocalizedRoute('inquest/installation', locale.id));

      expect(installHtml).toContain(UPSTREAM_INQUEST_EXTENSION.stores.chrome.liveVersion as string);
      expect(installHtml).toContain(UPSTREAM_INQUEST_EXTENSION.version);
      expect(installHtml).toContain(UPSTREAM_INQUEST_EXTENSION.stores.chrome.url as string);
      expect(installHtml).not.toContain('Store Review Pending');
      expect(installHtml).not.toContain('pnpm build');
    }

    const enSecText = stripHtmlText(
      readRouteHtml(toLocalizedRoute('inquest/security-and-permissions', 'en')),
    );
    const zhSecText = stripHtmlText(
      readRouteHtml(toLocalizedRoute('inquest/security-and-permissions', 'zh-cn')),
    );

    for (const disclosure of UPSTREAM_INQUEST_EXTENSION.dataDisclosures) {
      expect(enSecText).toContain(disclosure.featureMode);
    }

    for (const cert of UPSTREAM_INQUEST_EXTENSION.chromeDataUseCertifications) {
      expect(enSecText).toContain(cert);
    }

    expect(zhSecText).toContain('出售');
    expect(zhSecText).toContain('无关');
    expect(zhSecText).toMatch(/信用|贷款/);
  });

  it('documents 17 SEO/GEO checks, 16 MCP tools, 16 error codes (incl. PRO_REQUIRED), and 5 harnesses', () => {
    expect(UPSTREAM_INQUEST_MCP.seoGeoChecks).toHaveLength(17);
    expect(UPSTREAM_INQUEST_MCP.mcpTools).toHaveLength(16);
    expect(UPSTREAM_INQUEST_MCP.protocol.errorCodes).toHaveLength(16);
    expect(UPSTREAM_INQUEST_MCP.protocol.errorCodes).toContain('PRO_REQUIRED');

    for (const locale of CONTRACTS.locales) {
      const seoHtml = readRouteHtml(toLocalizedRoute('inquest/workflows/seo-geo', locale.id));

      for (const check of UPSTREAM_INQUEST_MCP.seoGeoChecks) {
        expect(seoHtml, `${locale.id} seo-geo ${check.id}`).toContain(check.id);
      }

      const mcpInstall = readRouteHtml(toLocalizedRoute('inquest/mcp/installation', locale.id));

      for (const expected of [
        CONTRACTS.universalInstallUrl,
        CONTRACTS.fallbackInstallUrl,
        'Antigravity',
        'Claude Code',
        'Codex',
        'DeepSeek Harness',
        'Other MCP Clients',
        'mcpServers',
      ]) {
        expect(mcpInstall, `${locale.id} mcp/installation ${expected}`).toContain(expected);
      }

      const pairingHtml = readRouteHtml(toLocalizedRoute('inquest/mcp/pairing', locale.id));

      expect(pairingHtml).toMatch(
        /<meta name="description" content="[^"]*Options #mcp[^"]*~\/\.inquest\/mcp-bridge\.json/,
      );

      for (const token of ['#mcp', '~/.inquest/mcp-bridge.json', '--reset-pairing', '127.0.0.1']) {
        expect(pairingHtml, `${locale.id} pairing ${token}`).toContain(token);
      }

      const toolsHtml = readRouteHtml(toLocalizedRoute('inquest/mcp/tools', locale.id));

      for (const tool of CONTRACTS.mcpTools) {
        expect(toolsHtml, `${locale.id} tools ${tool}`).toContain(tool);
      }

      const troubleHtml = readRouteHtml(toLocalizedRoute('inquest/mcp/troubleshooting', locale.id));

      for (const code of CONTRACTS.mcpErrorCodes) {
        expect(troubleHtml, `${locale.id} errorCode ${code}`).toContain(code);
      }

      for (const cap of UPSTREAM_INQUEST_MCP.protocol.capabilities) {
        expect(troubleHtml, `${locale.id} capability ${cap}`).toContain(cap);
      }

      for (const symbol of [
        '4002',
        'MCP_WS_CLOSE_PAIRING_LOCKED',
        'Protocol v2',
        ...CONTRACTS.protocolExports,
      ]) {
        expect(troubleHtml, `${locale.id} troubleshooting ${symbol}`).toContain(symbol);
      }

      const mcpCombined = CONTRACTS.mcpSlugs
        .map((slug) => {
          const html = readRouteHtml(toLocalizedRoute(slug, locale.id));

          expect(html, `${locale.id} ${slug} Google Chrome`).toContain('Google Chrome');

          return html;
        })
        .join('\n');

      for (const scheme of ['chrome://', 'chrome-extension://', 'about:']) {
        expect(mcpCombined, `${locale.id} restricted scheme ${scheme}`).toContain(scheme);
      }
    }
  });

  it('documents all 35 Remand rules, 7 CLI subcommands, receipts/ratchets, 5 MCP tools, and Pagefind meta', () => {
    expect(CONTRACTS.remandRuleIds).toHaveLength(35);
    expect(CONTRACTS.remandBuiltInRuleIds).toHaveLength(20);
    expect(CONTRACTS.remandLintRuleIds).toHaveLength(15);
    expect(CONTRACTS.remandMcpTools).toHaveLength(5);

    for (const locale of CONTRACTS.locales) {
      const rulesIndex = readRouteHtml(toLocalizedRoute('remand/rules', locale.id));
      const builtIn = readRouteHtml(toLocalizedRoute('remand/rules/built-in', locale.id));
      const lint = readRouteHtml(toLocalizedRoute('remand/rules/remand-lint', locale.id));

      for (const id of CONTRACTS.remandRuleIds) {
        expect(rulesIndex, `${locale.id} remand rules ${id}`).toContain(id);
      }

      for (const id of CONTRACTS.remandBuiltInRuleIds) {
        expect(builtIn, `${locale.id} built-in ${id}`).toContain(id);
      }

      for (const id of CONTRACTS.remandLintRuleIds) {
        expect(lint, `${locale.id} remand-lint ${id}`).toContain(id);
      }

      for (const name of CONTRACTS.remandLintRuleNames) {
        expect(lint, `${locale.id} lint name ${name}`).toContain(name);
      }

      const cli = readRouteHtml(toLocalizedRoute('remand/cli-and-modes', locale.id));

      for (const token of [
        ...CONTRACTS.remandCliSubcommands,
        'compact',
        'json',
        'sarif',
        'ESCALATE_TO_HUMAN',
      ]) {
        expect(cli, `${locale.id} cli ${token}`).toContain(token);
      }

      const config = readRouteHtml(toLocalizedRoute('remand/configuration', locale.id));

      for (const token of ['remand.toml', 'lock_configs', 'standard', 'strict', 'WAIVER']) {
        expect(config, `${locale.id} config ${token}`).toContain(token);
      }

      const receipts = readRouteHtml(toLocalizedRoute('remand/receipts-and-ratchets', locale.id));

      for (const token of [
        '.remand/receipt.json',
        'BLAKE3',
        'max_file_lines',
        'max_files_per_dir',
        'legacy_waivers',
        'rust_unwrap',
        'ts_any',
        'skipped_tests',
      ]) {
        expect(receipts, `${locale.id} receipts ${token}`).toContain(token);
      }

      const mcp = readRouteHtml(toLocalizedRoute('remand/mcp', locale.id));

      for (const token of [
        ...CONTRACTS.remandMcpTools,
        'Antigravity',
        'Claude Code',
        'Codex',
        'Cursor',
        'mcpServers',
      ]) {
        expect(mcp, `${locale.id} remand mcp ${token}`).toContain(token);
      }

      for (const slug of CONTRACTS.remandDocSlugs) {
        expect(readRouteHtml(toLocalizedRoute(slug, locale.id))).toContain(
          'data-pagefind-meta="product:Remand"',
        );
      }

      for (const slug of CONTRACTS.extensionDocSlugs) {
        expect(readRouteHtml(toLocalizedRoute(slug, locale.id))).toContain(
          'data-pagefind-meta="product:Inquest"',
        );
      }
    }
  });

  it('ships clean, isolated LLM corpora covering all routes, rules, SEO/GEO checks, tools, and error codes', () => {
    const llms = readDistFile('llms.txt');
    const llmsFull = readDistFile('llms-full.txt');
    const inquestFull = readDistFile('docs/inquest/llms-full.txt');
    const remandFull = readDistFile('docs/remand/llms-full.txt');

    expect(llms).toContain('https://judexlabs.com/llms-full.txt');
    expect(llms).toContain('https://judexlabs.com/docs/inquest/llms-full.txt');
    expect(llms).toContain('https://judexlabs.com/docs/remand/llms-full.txt');

    for (const slug of CONTRACTS.allDocPageSlugs) {
      expect(llms, `llms.txt missing ${slug}`).toContain(`https://judexlabs.com/docs/${slug}`);
    }

    for (const corpus of [llmsFull, inquestFull, remandFull]) {
      expect(stripFencedCodeBlocks(corpus)).not.toContain('import {');
    }

    expect(inquestFull).not.toContain('URL: https://judexlabs.com/docs/remand');
    expect(remandFull).not.toContain('URL: https://judexlabs.com/docs/inquest');

    for (const ruleId of CONTRACTS.allRuleIds) {
      expect(llmsFull).toContain(ruleId);
      expect(inquestFull).toContain(ruleId);
    }

    for (const check of UPSTREAM_INQUEST_MCP.seoGeoChecks) {
      expect(inquestFull).toContain(check.id);
    }

    for (const token of [...CONTRACTS.mcpTools, ...CONTRACTS.mcpErrorCodes]) {
      expect(llmsFull).toContain(token);
      expect(inquestFull).toContain(token);
    }

    for (const token of [
      ...CONTRACTS.remandRuleIds,
      ...CONTRACTS.remandLintRuleNames,
      ...CONTRACTS.remandMcpTools,
    ]) {
      expect(remandFull).toContain(token);
    }

    const stalePattern = /\b14 (?:deterministic )?rules\b|14 条(?:确定性)?规则/i;

    expect(llmsFull).not.toMatch(stalePattern);
    expect(inquestFull).not.toMatch(stalePattern);
  });
});
