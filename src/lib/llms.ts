import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOCS_PRODUCTS, type DocsProductId } from '../config/products.ts';
import { SITE_CONFIG } from '../config/site.ts';
import { ALL_DOC_SLUGS, getSidebarGroups } from '../i18n/sidebar.ts';
import { getCanonicalUrl, toDocsPath } from '../i18n/urls.ts';
import { normalizeMdxToMarkdown, parseFrontmatter } from './mdx-markdown.ts';

export interface LlmsDocRecord {
  slug: string;
  title: string;
  description: string;
  body: string;
}

export { normalizeMdxToMarkdown };

function resolveEnglishDocsDir() {
  const cwdDir = path.resolve(process.cwd(), 'src/content/docs/en');

  return fs.existsSync(cwdDir)
    ? cwdDir
    : fileURLToPath(new URL('../content/docs/en', import.meta.url));
}

function renderLlmsCorpus(records: readonly LlmsDocRecord[], orderedSlugs: readonly string[]) {
  const slugOrder = new Map(orderedSlugs.map((slug, index) => [slug, index]));
  const slugSet = new Set(orderedSlugs);

  const ordered = records
    .filter((record) => slugSet.has(record.slug))
    .toSorted(
      (a, b) =>
        (slugOrder.get(a.slug) ?? Number.MAX_SAFE_INTEGER) -
        (slugOrder.get(b.slug) ?? Number.MAX_SAFE_INTEGER),
    );

  const sections = ordered.map((record) => {
    const canonicalUrl = getCanonicalUrl(toDocsPath(record.slug, 'en'));
    const markdown = normalizeMdxToMarkdown(record.body);

    return [
      `# ${record.title}`,
      '',
      `URL: ${canonicalUrl}`,
      '',
      `> ${record.description}`,
      '',
      markdown,
    ].join('\n');
  });

  return `${sections.join('\n\n---\n\n')}\n`;
}

export function loadEnglishLlmsRecords() {
  const docsDir = resolveEnglishDocsDir();

  return ALL_DOC_SLUGS.map((slug) => {
    const directPath = path.join(docsDir, `${slug}.mdx`);
    const indexPath = path.join(docsDir, slug, 'index.mdx');
    const filePath = fs.existsSync(directPath) ? directPath : indexPath;

    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing English MDX file for slug "${slug}" under ${docsDir}.`);
    }

    const { title, description, body } = parseFrontmatter(
      fs.readFileSync(filePath, 'utf8'),
      filePath,
    );

    return { slug, title, description, body } satisfies LlmsDocRecord;
  });
}

export function buildLlmsIndex(records: readonly LlmsDocRecord[]) {
  const bySlug = new Map(records.map((record) => [record.slug, record]));

  const sections: string[] = [
    '# Judex Labs',
    `> Official portal and bilingual documentation for Judex Labs products: Docket, Remand (${SITE_CONFIG.remandVersion}), Inquest (${SITE_CONFIG.mcpVersion}) Google Chrome (MV3) browser extension, and Assize controlled ablation evaluation engine, with rule references, MCP servers, and agent plugins.`,
    [
      `For the complete single-file plain-text documentation corpus, see [llms-full.txt](${SITE_CONFIG.siteUrl}/llms-full.txt).`,
      '',
      'Per-product corpora:',
      ...DOCS_PRODUCTS.map(
        (product) =>
          `- [${product.name} (${product.version})](${SITE_CONFIG.siteUrl}${product.llmsFullPath})`,
      ),
    ].join('\n'),
    [
      '## Portal & Product Pages',
      '',
      `- [Judex Labs](${SITE_CONFIG.siteUrl}/): Product overview across Docket, Remand, Inquest, and Assize.`,
      `- [Remand](${SITE_CONFIG.remandUrl}): Agent-first verification gate, CLI installation, rule overview, and MCP server.`,
      `- [Inquest](${SITE_CONFIG.inquestUrl}): Live-DOM auditing Chrome (MV3) extension, Element Probe, Theme Sandbox, and loopback MCP bridge.`,
      `- [Assize](${SITE_CONFIG.assizeUrl}): Controlled (Driver × SUT) ablation evaluation engine for AI agents, skills, MCP servers, CLIs, and libraries.`,
      `- [Documentation Hub](${SITE_CONFIG.docsUrl}): Bilingual documentation index for Remand and Inquest.`,
      `- [Website Privacy Policy](${SITE_CONFIG.privacyUrl}): Privacy commitments for judexlabs.com.`,
      `- [Inquest Privacy Policy](${SITE_CONFIG.privacyExtensionUrl}): Chrome Web Store data disclosure, permissions breakdown, and local-first privacy guarantees.`,
    ].join('\n'),
  ];

  for (const product of DOCS_PRODUCTS) {
    for (const group of getSidebarGroups(product.id)) {
      const lines = group.items
        .map((item) => {
          const record = bySlug.get(item.slug);

          if (record === undefined) {
            return null;
          }

          const canonicalUrl = getCanonicalUrl(toDocsPath(item.slug, 'en'));

          return `- [${record.title}](${canonicalUrl}): ${record.description}`;
        })
        .filter((line): line is string => line !== null);

      if (lines.length > 0) {
        sections.push(`## ${product.name} — ${group.label.en}\n\n${lines.join('\n')}`);
      }
    }
  }

  sections.push(
    [
      '## Optional',
      '',
      `- [Docket Web App](${SITE_CONFIG.docketUrl}): Open evidence docket for falsifying product and engineering ideas.`,
      `- [Docket Repository](${SITE_CONFIG.docketRepoUrl}): Open-source Apache-2.0 Docket code and CC BY-SA 4.0 case archive.`,
      `- [Remand Repository](${SITE_CONFIG.remandRepoUrl}): Open-source MIT-licensed Remand CLI, Tree-sitter guards, native adapters, and @judexlabs/remand-lint.`,
      `- [Inquest MCP Repository](${SITE_CONFIG.mcpRepoUrl}): Open-source MIT-licensed @judexlabs/inquest-mcp transparent relay server and canonical inquest agent skill.`,
    ].join('\n'),
  );

  return `${sections.join('\n\n')}\n`;
}

export function buildLlmsFull(records: readonly LlmsDocRecord[]) {
  return renderLlmsCorpus(records, ALL_DOC_SLUGS);
}

export function buildProductLlmsFull(productId: DocsProductId, records: readonly LlmsDocRecord[]) {
  const orderedSlugs = getSidebarGroups(productId).flatMap((group) =>
    group.items.map((item) => item.slug),
  );

  return renderLlmsCorpus(records, orderedSlugs);
}
