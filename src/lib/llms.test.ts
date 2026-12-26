import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { DOCS_PRODUCTS } from '@/config/products';
import { ALL_CANONICAL_ROUTES } from '@/config/routes';
import { SITE_CONFIG } from '@/config/site';
import { UPSTREAM_INQUEST_EXTENSION, UPSTREAM_INQUEST_MCP, UPSTREAM_REMAND } from '@/data/upstream';
import { ALL_DOC_SLUGS, getSidebarGroups } from '@/i18n/sidebar';
import { getCanonicalUrl, toDocsPath } from '@/i18n/urls';
import {
  buildLlmsFull,
  buildLlmsIndex,
  buildProductLlmsFull,
  loadEnglishLlmsRecords,
  normalizeMdxToMarkdown,
} from './llms';
import { parseFrontmatter } from './mdx-markdown';
import { buildSitemapXml } from './sitemap';

function stripFencedCodeBlocks(markdown: string) {
  const lines = markdown.split('\n');
  const outsideLines: string[] = [];
  let fenceChar: '`' | '~' | null = null;
  let fenceLength = 0;

  for (const line of lines) {
    if (fenceChar === null) {
      const openMatch = line.match(/^[ \t]*(`{3,}|~{3,})/);

      if (openMatch?.[1] !== undefined) {
        fenceChar = openMatch[1][0] as '`' | '~';
        fenceLength = openMatch[1].length;
        continue;
      }

      outsideLines.push(line);
      continue;
    }

    const closePattern = new RegExp(`^[ \\t]*${fenceChar}{${fenceLength},}[ \\t]*$`);

    if (closePattern.test(line)) {
      fenceChar = null;
      fenceLength = 0;
    }
  }

  return outsideLines.join('\n');
}

function collectMdxFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }

  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        return collectMdxFiles(fullPath);
      }

      return entry.name.endsWith('.mdx') ? [fullPath] : [];
    })
    .toSorted();
}

describe('normalizeMdxToMarkdown', () => {
  it('strips top-level ESM imports outside fences while preserving fenced imports', () => {
    const input = [
      "import Aside from '../../../../components/mdx/Aside.astro';",
      'import {',
      '  Card,',
      '  CardGrid,',
      "} from '../../../../components/mdx/cards';",
      '',
      'Intro paragraph.',
      '',
      '```ts',
      "import { createBridge } from '@judexlabs/inquest-mcp';",
      'console.log(createBridge);',
      '```',
      '',
      '~~~js',
      "import Aside from './keep-me';",
      '~~~',
    ].join('\n');

    const output = normalizeMdxToMarkdown(input);
    const outside = stripFencedCodeBlocks(output);

    expect(outside).not.toContain('import Aside');
    expect(outside).not.toContain('CardGrid');
    expect(output).toContain("import { createBridge } from '@judexlabs/inquest-mcp';");
    expect(output).toContain("import Aside from './keep-me';");
  });

  it('unwraps MDX layout components while preserving tables and code blocks', () => {
    const input = [
      '<Badge text="0.1.0" />',
      '',
      '<Aside type="note" title="Browser compatibility">',
      '  The Inquest extension targets **Google Chrome** using Manifest V3.',
      '</Aside>',
      '',
      '<CardGrid>',
      '  <Card title="Popup" icon="rocket">',
      '    Quick actions from the toolbar. <Badge text="Veto" variant="danger" />',
      '  </Card>',
      '</CardGrid>',
      '',
      '<Steps>',
      '',
      '1. **First step**',
      '',
      '   Step details.',
      '',
      '</Steps>',
      '',
      '<Tabs',
      '  items={[',
      "    { value: 'antigravity', label: 'Antigravity' },",
      "    { value: 'other', label: 'Other' },",
      '  ]}',
      '>',
      '  <TabItem value="antigravity">',
      '    Run the CLI:',
      '',
      '    ```bash',
      '    agy plugin install inquest',
      '    ```',
      '  </TabItem>',
      '</Tabs>',
      '',
      '| Rule | Severity |',
      '| --- | --- |',
      '| `layout/horizontal-overflow` | <Badge text="Veto" variant="danger" /> |',
    ].join('\n');

    const output = normalizeMdxToMarkdown(input);

    expect(output).toContain('`0.1.0`');
    expect(output).toContain(
      '> **Browser compatibility:** The Inquest extension targets **Google Chrome** using Manifest V3.',
    );
    expect(output).toContain('### Popup\n\nQuick actions from the toolbar. `Veto`');
    expect(output).toContain('1. **First step**');
    expect(output).toContain('### Antigravity\n\nRun the CLI:');
    expect(output).not.toContain('### Other');
    expect(output).toContain('```bash\nagy plugin install inquest\n```');
    expect(output).toContain('| `layout/horizontal-overflow` | `Veto` |');
    expect(output).not.toMatch(/<\/?(Aside|Badge|Card|CardGrid|Steps|Tabs|TabItem)\b/);
  });

  it('keeps Aside title on its own blockquote line when content starts with a fenced code block', () => {
    const input = ['<Aside title="Example">', '```bash', 'echo hi', '```', '</Aside>'].join('\n');
    const output = normalizeMdxToMarkdown(input);

    expect(output).toBe('> **Example:**\n> ```bash\n> echo hi\n> ```');
  });

  it('expands ProductVersion, UpstreamCount, and RuleIndexTable outside code fences', () => {
    const input = [
      'MCP: <ProductVersion product="inquest" artifact="mcp" />',
      'Live Chrome: <ProductVersion product="inquest" artifact="liveChrome"></ProductVersion>',
      'Remand CLI: <ProductVersion product="remand" artifact="cli" />',
      'Inquest Rules: <UpstreamCount source="inquest-mcp" metric="rules" />',
      'SEO/GEO Checks: <UpstreamCount source="inquest-mcp" metric="seoGeoChecks"></UpstreamCount>',
      'MCP Tools: <UpstreamCount source="inquest-mcp" metric="mcpTools" />',
      'Error Codes: <UpstreamCount source="inquest-mcp" metric="errorCodes" />',
      'Remand Built-in: <UpstreamCount source="remand" metric="remandBuiltInRules" />',
      'Remand Lint: <UpstreamCount source="remand" metric="remandLintRules" />',
      '',
      '<RuleIndexTable source="inquest-mcp" locale="en" />',
      '',
      '<RuleIndexTable source="remand" locale="en"></RuleIndexTable>',
      '',
      '```mdx',
      '<ProductVersion product="inquest" artifact="mcp" />',
      '```',
    ].join('\n');

    const output = normalizeMdxToMarkdown(input);
    const outside = stripFencedCodeBlocks(output);

    expect(outside).not.toMatch(/<\/?(ProductVersion|UpstreamCount|RuleIndexTable)\b/);
    expect(outside).toContain(`MCP: ${UPSTREAM_INQUEST_MCP.artifacts.mcp.version}`);
    expect(outside).toContain(`Remand CLI: ${UPSTREAM_REMAND.artifacts.cli.version}`);
    expect(outside).toContain(`Inquest Rules: ${UPSTREAM_INQUEST_EXTENSION.rules.length}`);
    expect(outside).toContain(`SEO/GEO Checks: ${UPSTREAM_INQUEST_EXTENSION.seoGeoChecks.length}`);
    expect(outside).toContain(`MCP Tools: ${UPSTREAM_INQUEST_EXTENSION.mcpTools.length}`);
    expect(outside).toContain(`Error Codes: ${UPSTREAM_INQUEST_EXTENSION.errorCodes.length}`);
    expect(outside).toContain('/docs/inquest/rules/hard-defects#layouthorizontal-overflow');
    expect(outside).toContain('/docs/remand/rules/built-in#rmd-cfg-001');
    expect(output).toContain('```mdx\n<ProductVersion product="inquest" artifact="mcp" />\n```');
  });
});

describe('migrated bilingual MDX corpus', () => {
  it('contains all 66 MDX files with zero .astro imports and only /docs/* prefixed doc links', () => {
    const contentRoot = path.resolve(process.cwd(), 'src/content/docs');
    const files = collectMdxFiles(contentRoot);

    expect(files).toHaveLength(66);

    for (const filePath of files) {
      const rel = path.relative(contentRoot, filePath);
      const raw = fs.readFileSync(filePath, 'utf8');
      const outside = stripFencedCodeBlocks(raw);

      expect(outside, `${rel} must not contain .astro imports`).not.toMatch(
        /^import\s+.*\.astro['"]/m,
      );
      expect(outside, `${rel} must not contain unprefixed /inquest links`).not.toMatch(
        /\]\(\/inquest(?:[/?#)]|$)/,
      );
      expect(outside, `${rel} must not contain unprefixed /remand links`).not.toMatch(
        /\]\(\/remand(?:[/?#)]|$)/,
      );
      expect(outside, `${rel} must not contain unprefixed /zh-cn/inquest links`).not.toMatch(
        /\]\(\/zh-cn\/inquest(?:[/?#)]|$)/,
      );
      expect(outside, `${rel} must not contain unprefixed /zh-cn/remand links`).not.toMatch(
        /\]\(\/zh-cn\/remand(?:[/?#)]|$)/,
      );
      expect(outside, `${rel} must not reference legacy docs.judexlabs.com`).not.toContain(
        'https://docs.judexlabs.com',
      );
      expect(outside, `${rel} must not reference legacy judexlabs/docs repo`).not.toContain(
        'github.com/judexlabs/docs',
      );
    }

    const zhSecurity = fs.readFileSync(
      path.join(contentRoot, 'zh-cn/inquest/security-and-permissions.mdx'),
      'utf8',
    );

    expect(zhSecurity).toContain('/zh-cn/privacy/inquest');
    expect(zhSecurity).toContain('https://judexlabs.com/privacy/inquest');
  });
});

describe('unified LLM corpora and sitemap', () => {
  it('loads all 33 English MDX files in canonical ALL_DOC_SLUGS order', () => {
    const records = loadEnglishLlmsRecords();

    expect(records).toHaveLength(33);
    expect(records.map((record) => record.slug)).toEqual(ALL_DOC_SLUGS);
  });

  it('builds /llms.txt with portal, product pages, privacy, and 33 https://judexlabs.com/docs/* URLs', () => {
    const records = loadEnglishLlmsRecords();
    const index = buildLlmsIndex(records);

    expect(index.startsWith('# Judex Labs\n')).toBe(true);
    expect(index).not.toContain('https://docs.judexlabs.com');
    expect(index).toContain(`${SITE_CONFIG.siteUrl}/llms-full.txt`);
    expect(index).toContain(`${SITE_CONFIG.siteUrl}/docs/remand/llms-full.txt`);
    expect(index).toContain(`${SITE_CONFIG.siteUrl}/docs/inquest/llms-full.txt`);
    expect(index).toContain(`${SITE_CONFIG.siteUrl}/remand`);
    expect(index).toContain(`${SITE_CONFIG.siteUrl}/inquest`);
    expect(index).toContain(`${SITE_CONFIG.siteUrl}/docs`);
    expect(index).toContain(`${SITE_CONFIG.siteUrl}/privacy`);
    expect(index).toContain(`${SITE_CONFIG.siteUrl}/privacy/inquest`);

    for (const product of DOCS_PRODUCTS) {
      for (const group of getSidebarGroups(product.id)) {
        expect(index).toContain(`## ${product.name} — ${group.label.en}`);

        for (const item of group.items) {
          const canonicalUrl = getCanonicalUrl(toDocsPath(item.slug, 'en'));

          expect(canonicalUrl.startsWith('https://judexlabs.com/docs/')).toBe(true);
          expect(index).toContain(`](${canonicalUrl})`);
        }
      }
    }
  });

  it('builds /llms-full.txt and isolated per-product corpora with zero leaked MDX tags', () => {
    const records = loadEnglishLlmsRecords();
    const full = buildLlmsFull(records);
    const remandFull = buildProductLlmsFull('remand', records);
    const inquestFull = buildProductLlmsFull('inquest', records);

    let previousOffset = -1;

    for (const slug of ALL_DOC_SLUGS) {
      const url = getCanonicalUrl(toDocsPath(slug, 'en'));
      const offset = full.indexOf(`URL: ${url}`);

      expect(offset, `missing ${url}`).toBeGreaterThan(previousOffset);
      previousOffset = offset;
    }

    for (const corpus of [full, remandFull, inquestFull]) {
      const outside = stripFencedCodeBlocks(corpus);

      expect(outside).not.toMatch(/^import\s+/m);
      expect(outside).not.toMatch(
        /<\/?(Aside|Badge|Card|CardGrid|Steps|Tabs|TabItem|ProductVersion|UpstreamCount|RuleIndexTable)\b/,
      );
      expect(outside).not.toContain('https://docs.judexlabs.com');
    }

    expect(remandFull).not.toContain('URL: https://judexlabs.com/docs/inquest');
    expect(inquestFull).not.toContain('URL: https://judexlabs.com/docs/remand');
  });

  it('builds sitemap.xml with all 78 canonical slashless URLs and bilingual hreflang alternates', () => {
    const xml = buildSitemapXml();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    expect(locs).toHaveLength(ALL_CANONICAL_ROUTES.length);
    expect(locs).toHaveLength(78);

    for (const route of ALL_CANONICAL_ROUTES) {
      const expected = getCanonicalUrl(route);

      expect(locs, `missing sitemap loc ${expected}`).toContain(expected);
      expect(expected).not.toMatch(/\/404$/);
    }

    expect(xml).toContain('hreflang="en" href="https://judexlabs.com/docs/inquest"');
    expect(xml).toContain('hreflang="zh-Hans" href="https://judexlabs.com/zh-cn/docs/inquest"');
    expect(xml).toContain('hreflang="x-default" href="https://judexlabs.com/docs/inquest"');
    expect(xml).not.toContain('/404');
  });
});

describe('parseFrontmatter', () => {
  it('unescapes double-quoted YAML backslashes and quotes in a single pass', () => {
    const parsed = parseFrontmatter(
      '---\ntitle: "Path C:\\\\dir\\\\\\"name\\""\ndescription: "Literal \\\\\\"quoted\\\\\\""\n---\nBody',
      'test.mdx',
    );

    expect(parsed.title).toBe('Path C:\\dir\\"name"');
    expect(parsed.description).toBe('Literal \\"quoted\\"');
  });
});
