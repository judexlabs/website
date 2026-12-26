import { describe, expect, it } from 'vite-plus/test';
import { SITE_CONFIG } from '@/config/site';
import {
  CHROME_DATA_USE_CERTIFICATIONS,
  EXTENSION_DATA_DISCLOSURES,
  EXTENSION_PERMISSIONS,
} from '@/data/privacy-extension';
import { PRODUCTS } from '@/data/products';

const EXPECTED_PERMISSION_NAMES = [
  'sidePanel',
  'tabs',
  'activeTab',
  'scripting',
  'storage',
  'alarms',
  'http://*/*',
  'https://*/*',
] as const;

describe('SITE_CONFIG contract', () => {
  it('defines canonical subdomain URLs and emails without dead or stale references', () => {
    expect(SITE_CONFIG.siteUrl).toBe('https://judexlabs.com');
    expect(SITE_CONFIG.docketUrl).toBe('https://docket.judexlabs.com');
    expect(SITE_CONFIG.docketRepoUrl).toBe('https://github.com/judexlabs/docket');
    expect(SITE_CONFIG.remandUrl).toBe('https://remand.judexlabs.com');
    expect(SITE_CONFIG.remandRepoUrl).toBe('https://github.com/judexlabs/remand');
    expect(SITE_CONFIG.remandDocsUrl).toBe('https://remand.judexlabs.com/docs');
    expect(SITE_CONFIG.inquestUrl).toBe('https://inquest.judexlabs.com');
    expect(SITE_CONFIG.inquestDocsUrl).toBe('https://inquest.judexlabs.com/docs');
    expect(SITE_CONFIG.rubricUrl).toBe('https://rubric.judexlabs.com');
    expect(SITE_CONFIG.rubricRepoUrl).toBe('https://github.com/judexlabs/rubric');
    expect(SITE_CONFIG.miterUrl).toBe('https://miter.judexlabs.com');
    expect(SITE_CONFIG.miterDocsUrl).toBe('https://miter.judexlabs.com/docs');
    expect(SITE_CONFIG.miterRepoUrl).toBe('https://github.com/judexlabs/miter');
    expect(SITE_CONFIG.assizeRepoUrl).toBe('https://github.com/judexlabs/assize');
    expect(SITE_CONFIG.rostraUrl).toBe('https://rostra.judexlabs.com');
    expect(SITE_CONFIG.rostraDocsUrl).toBe('https://rostra.judexlabs.com/docs');
    expect(SITE_CONFIG.rostraRepoUrl).toBe('https://github.com/judexlabs/rostra');
    expect(SITE_CONFIG.docsUrl).toBe('https://judexlabs.com/docs');
    expect(SITE_CONFIG.mcpInstallUrl).toBe(
      'https://github.com/judexlabs/inquest/blob/release/INSTALL.md',
    );
    expect(SITE_CONFIG.effectiveDate).toBe('December 23, 2026');
    expect(SITE_CONFIG.emails).toEqual({
      privacy: 'privacy@judexlabs.com',
      support: 'support@judexlabs.com',
      social: 'social@judexlabs.com',
    });

    const configuredUrls = [
      SITE_CONFIG.siteUrl,
      SITE_CONFIG.websiteRepoUrl,
      SITE_CONFIG.docketUrl,
      SITE_CONFIG.docketRepoUrl,
      SITE_CONFIG.remandUrl,
      SITE_CONFIG.remandRepoUrl,
      SITE_CONFIG.remandDocsUrl,
      SITE_CONFIG.inquestUrl,
      SITE_CONFIG.inquestDocsUrl,
      SITE_CONFIG.rubricUrl,
      SITE_CONFIG.rubricRepoUrl,
      SITE_CONFIG.miterUrl,
      SITE_CONFIG.miterDocsUrl,
      SITE_CONFIG.miterRepoUrl,
      SITE_CONFIG.assizeRepoUrl,
      SITE_CONFIG.rostraUrl,
      SITE_CONFIG.rostraDocsUrl,
      SITE_CONFIG.rostraRepoUrl,
      SITE_CONFIG.docsUrl,
      SITE_CONFIG.docsLlmsUrl,
      SITE_CONFIG.privacyUrl,
      SITE_CONFIG.privacyExtensionUrl,
      SITE_CONFIG.charterUrl,
      SITE_CONFIG.charterZhUrl,
      SITE_CONFIG.githubOrgUrl,
      SITE_CONFIG.mcpRepoUrl,
      SITE_CONFIG.mcpInstallUrl,
    ];

    for (const url of configuredUrls) {
      expect(url).not.toBe('#');
      expect(url.toLowerCase()).not.toContain('javascript:');
      expect(url).not.toContain('litingyes/judex');
      expect(url).not.toContain('inquest-mcp/blob/main/');
      expect(url).not.toContain('inquest/blob/main/');
    }
  });

  it('registers all 7 ecosystem products in pipeline + foundation order', () => {
    expect(PRODUCTS.map((product) => product.id)).toEqual([
      'docket',
      'remand',
      'inquest',
      'rubric',
      'miter',
      'assize',
      'rostra',
    ]);
  });
});

describe('privacy-extension disclosure contract', () => {
  it('matches Chrome Web Store rows, permissions, and Chrome Data Use certifications', () => {
    expect(EXTENSION_DATA_DISCLOSURES).toHaveLength(7);

    expect(EXTENSION_DATA_DISCLOSURES).toContainEqual({
      featureMode: 'Optional Judex Labs Account & Pro License',
      dataProcessed:
        'OAuth account identifier, email, subscription/license/trial status, and signed entitlement ticket (zero webpage DOM, screenshots, SEO probes, or BYOK keys)',
      transmittedOffDevice: 'Yes — only when user signs in to start a trial or activate Pro',
      destination: 'https://id.judexlabs.com (Judex Labs)',
    });

    expect(EXTENSION_PERMISSIONS.map((row) => row.permission)).toEqual(EXPECTED_PERMISSION_NAMES);
    expect(CHROME_DATA_USE_CERTIFICATIONS).toHaveLength(3);
  });
});
