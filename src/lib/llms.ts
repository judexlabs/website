import { SITE_CONFIG } from '../config/site.ts';
import inquestLegal from '../data/inquest-legal.json' with { type: 'json' };
import { STATIC_ECOSYSTEM_CATALOG } from './ecosystem/catalog.ts';

const PER_PRODUCT_LLMS: Readonly<Record<string, readonly string[]>> = {
  docket: [
    `docs: ${SITE_CONFIG.docketUrl}/how-it-works`,
    `llms.txt: ${SITE_CONFIG.docketUrl}/llms.txt`,
  ],
  remand: [
    `docs: ${SITE_CONFIG.remandDocsUrl}`,
    `llms.txt: ${SITE_CONFIG.remandUrl}/llms.txt`,
    `llms-full.txt: ${SITE_CONFIG.remandUrl}/llms-full.txt`,
  ],
  inquest: [
    `docs: ${SITE_CONFIG.inquestDocsUrl}`,
    `llms.txt: ${SITE_CONFIG.inquestUrl}/llms.txt`,
    `llms-full.txt: ${SITE_CONFIG.inquestUrl}/llms-full.txt`,
  ],
  miter: [
    `docs: ${SITE_CONFIG.miterDocsUrl}`,
    `llms.txt: ${SITE_CONFIG.miterUrl}/llms.txt`,
    `llms-full.txt: ${SITE_CONFIG.miterUrl}/llms-full.txt`,
  ],
  rubric: [`docs: ${SITE_CONFIG.rubricUrl}/docs`, `llms.txt: ${SITE_CONFIG.rubricUrl}/llms.txt`],
  rostra: [
    `docs: ${SITE_CONFIG.rostraDocsUrl}`,
    `llms.txt: ${SITE_CONFIG.rostraUrl}/llms.txt`,
    `llms-full.txt: ${SITE_CONFIG.rostraUrl}/llms-full.txt`,
  ],
};

function formatProductDirectorySection(): string[] {
  const sections: string[] = [];

  for (const group of STATIC_ECOSYSTEM_CATALOG.groups) {
    const items = STATIC_ECOSYSTEM_CATALOG.items.filter((item) => item.group === group.id);
    const lines = items.map((item) => {
      const stagePrefix = item.stage !== undefined ? `${item.stage} ` : '';
      const statusTag = item.status === 'dev' ? ' (In Dev)' : '';
      const extras = PER_PRODUCT_LLMS[item.id] ?? [];
      const extraText = extras.length > 0 ? ` | ${extras.join(' | ')}` : '';
      const repoText =
        item.repoUrl !== undefined && item.repoUrl !== item.href ? ` | repo: ${item.repoUrl}` : '';

      return `- [${stagePrefix}${item.name}](${item.href})${statusTag}: ${item.subtitle.en}${extraText}${repoText}`;
    });

    sections.push(`## ${group.label.en}\n\n${lines.join('\n')}`);
  }

  return sections;
}

export function buildLlmsIndex(): string {
  const sections: string[] = [
    '# Judex Labs',
    '> Quality and taste infrastructure for the AI era — organization portal, ecosystem directory, privacy disclosures, and links to standalone product documentation sites.',
    [
      '## Machine-Readable Endpoints',
      '',
      `- [Compact Organization Corpus](${SITE_CONFIG.siteUrl}/llms-full.txt): Mission, pillars, 7-product overview, website privacy summary, and Inquest Chrome Web Store disclosure summary.`,
      `- [Ecosystem Catalog JSON](${SITE_CONFIG.siteUrl}/ecosystem.json): Canonical 7-product registry powering cross-site navigation.`,
      `- [Remand llms.txt](${SITE_CONFIG.remandUrl}/llms.txt) / [llms-full.txt](${SITE_CONFIG.remandUrl}/llms-full.txt): Standalone Remand documentation and rules.`,
      `- [Inquest llms.txt](${SITE_CONFIG.inquestUrl}/llms.txt) / [llms-full.txt](${SITE_CONFIG.inquestUrl}/llms-full.txt): Standalone Inquest documentation and rules.`,
      `- [Miter llms.txt](${SITE_CONFIG.miterUrl}/llms.txt) / [llms-full.txt](${SITE_CONFIG.miterUrl}/llms-full.txt): Standalone Miter documentation and SVG geometry rules.`,
      `- [Rubric llms.txt](${SITE_CONFIG.rubricUrl}/llms.txt): Neutral OKLCH React UI registry index.`,
      `- [Docket llms.txt](${SITE_CONFIG.docketUrl}/llms.txt): Open evidence docket index.`,
      `- [Rostra llms.txt](${SITE_CONFIG.rostraUrl}/llms.txt) / [llms-full.txt](${SITE_CONFIG.rostraUrl}/llms-full.txt): Standalone Rostra documentation, Scene IR v1, and continuity gate rules.`,
    ].join('\n'),
    ...formatProductDirectorySection(),
    [
      '## Portal & Legal Pages',
      '',
      `- [Judex Labs Home](${SITE_CONFIG.siteUrl}/): Organization portal and 7-product directory (Simplified Chinese: ${SITE_CONFIG.siteUrl}/zh-cn).`,
      `- [Documentation Directory](${SITE_CONFIG.docsUrl}): Cross-product docs hub linking to standalone subdomains (Simplified Chinese: ${SITE_CONFIG.siteUrl}/zh-cn/docs).`,
      `- [Website Privacy Policy](${SITE_CONFIG.privacyUrl}): Zero-tracking privacy commitments for judexlabs.com.`,
      `- [Inquest Browser Extension Privacy Policy](${SITE_CONFIG.privacyExtensionUrl}): Authoritative Chrome Web Store data disclosures, permissions table, and Limited Use certifications.`,
      `- [Docket Privacy Policy](${SITE_CONFIG.privacyDocketUrl}): Data handling for docket.judexlabs.com, accounts, OAuth tokens, API keys, BYOK keys, exhibit fetches, and CC BY-SA 4.0 contributions.`,
      `- [Organization Charter (EN)](${SITE_CONFIG.charterUrl}) / [(ZH-CN)](${SITE_CONFIG.charterZhUrl})`,
    ].join('\n'),
  ];

  return `${sections.join('\n\n')}\n`;
}

export function buildLlmsFull(): string {
  const productLines = STATIC_ECOSYSTEM_CATALOG.items.map((item) => {
    const stagePrefix = item.stage !== undefined ? `[Stage ${item.stage}] ` : '';
    const statusLabel = item.status === 'live' ? 'Live' : 'In Dev';
    const extras = PER_PRODUCT_LLMS[item.id] ?? [];
    const details = [
      `  - Group: ${item.group}`,
      `  - Status: ${statusLabel}`,
      `  - URL: ${item.href}`,
      ...(item.repoUrl !== undefined ? [`  - Repository: ${item.repoUrl}`] : []),
      ...extras.map((line) => `  - ${line}`),
    ];

    return `### ${stagePrefix}${item.name}\n\n${item.subtitle.en}\n\n${details.join('\n')}`;
  });

  const disclosureLines = inquestLegal.dataDisclosures.map(
    (row) =>
      `- ${row.featureMode}: ${row.dataProcessed} | Off-device: ${row.transmittedOffDevice} | Destination: ${row.destination}`,
  );

  const permissionLines = inquestLegal.permissions.map(
    (row) => `- \`${row.permission}\` (${row.type}): ${row.justification}`,
  );

  const certificationLines = inquestLegal.chromeDataUseCertifications.map((item) => `- ${item}`);

  const sections: string[] = [
    '# Judex Labs — Organization Corpus',
    `URL: ${SITE_CONFIG.siteUrl}/`,
    [
      '## Mission',
      '',
      'Quality and taste infrastructure for the AI era. Judex Labs codifies craft standards and engineering rigor into executable infrastructure across idea falsification, verification gates, live-DOM inspection, and foundation tooling so serious builders and AI coding agents ship reliable work on the first pass.',
    ].join('\n'),
    [
      '## Three Principles',
      '',
      '1. **Deterministic Hard Evidence First:** Anything provable in milliseconds at zero tokens — via specs, live DOMs, git diffs, ASTs, or cryptographic hashes — is never delegated to an LLM guess.',
      '2. **Evidence-Anchored Adversarial Critique:** Higher-order product, aesthetic, and semantic judgment stands on hard evidence — rejecting empty flattery in favor of honest, actionable corrections.',
      '3. **Human Taste Sovereignty & Honest Ethics:** Infrastructure guards the floor without algorithmic dictatorship. Open standards, cost-honest pricing with zero local pseudo-rent, and zero behavioral tracking.',
    ].join('\n'),
    ['## Ecosystem Products (7)', '', productLines.join('\n\n')].join('\n'),
    [
      '## Website Privacy Summary',
      '',
      `- URL: ${SITE_CONFIG.privacyUrl}`,
      `- Effective Date: ${SITE_CONFIG.effectiveDate}`,
      '- Operator: Judex Labs (independent developer project)',
      '- Tracking: Zero third-party tracking scripts, advertising pixels, behavioral telemetry, or tracking cookies. Fonts (Inter and JetBrains Mono) are self-hosted.',
      '- Edge delivery: Served by Cloudflare Workers Static Assets; Cloudflare may process transient network metadata under its own privacy policy.',
      `- Contacts: ${SITE_CONFIG.emails.privacy}, ${SITE_CONFIG.emails.support}, ${SITE_CONFIG.emails.social}`,
      '- Email retention: At most 3 months after resolution (or deleted earlier on request).',
      '- Global user-rights response: Within 30 days.',
    ].join('\n'),
    [
      '## Inquest Chrome Web Store Privacy Summary',
      '',
      `Authoritative disclosure URL: ${SITE_CONFIG.privacyExtensionUrl}`,
      `Effective Date: ${inquestLegal.effectiveDate}`,
      '',
      'Core audits run 100% locally in the browser with zero telemetry or analytics. Optional Judex Labs account sign-in and Pro license verification connect only to https://id.judexlabs.com and never upload webpage DOM, screenshots, SEO probes, or BYOK keys.',
      '',
      `### Data Disclosures (${String(inquestLegal.dataDisclosures.length)})`,
      '',
      disclosureLines.join('\n'),
      '',
      `### Permissions (${String(inquestLegal.permissions.length)})`,
      '',
      permissionLines.join('\n'),
      '',
      `### Chrome Web Store Data Use Certifications (${String(inquestLegal.chromeDataUseCertifications.length)})`,
      '',
      certificationLines.join('\n'),
    ].join('\n'),
  ];

  return `${sections.join('\n\n---\n\n')}\n`;
}
