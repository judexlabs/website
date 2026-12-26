import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vite-plus/test';
import inquestLegal from '@/data/inquest-legal.json' with { type: 'json' };
import {
  CHROME_DATA_USE_CERTIFICATIONS,
  EXTENSION_DATA_DISCLOSURES,
  EXTENSION_PERMISSIONS,
  hashLegalSource,
} from '@/data/privacy-extension';
import {
  CHROME_DATA_USE_CERTIFICATIONS_ZH,
  EXTENSION_DATA_DISCLOSURES_ZH,
  EXTENSION_PERMISSIONS_ZH,
  verifyChineseLegalParity,
} from '@/data/privacy-extension-zh';

const EXPECTED_ORDERED_PERMISSIONS = [
  'sidePanel',
  'tabs',
  'activeTab',
  'scripting',
  'storage',
  'alarms',
  'http://*/*',
  'https://*/*',
] as const;

const ZH_LEGAL_BUNDLE = {
  dataDisclosures: EXTENSION_DATA_DISCLOSURES_ZH,
  permissions: EXTENSION_PERMISSIONS_ZH,
  chromeDataUseCertifications: CHROME_DATA_USE_CERTIFICATIONS_ZH,
} as const;

function sha256Hex(value: string) {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

function requireItem<T>(items: readonly T[], index: number): T {
  const item = items[index];

  if (item === undefined) {
    throw new Error(`Expected item at index ${String(index)}.`);
  }

  return item;
}

function cloneLegalPrivacySource() {
  return {
    dataDisclosures: inquestLegal.dataDisclosures.map((row) => ({ ...row })),
    permissions: inquestLegal.permissions.map((row) => ({
      ...row,
      type: row.type as 'permissions' | 'host_permissions',
    })),
    chromeDataUseCertifications: [...inquestLegal.chromeDataUseCertifications],
  };
}

describe('hashLegalSource', () => {
  it('computes standard lowercase SHA-256 hex matching node:crypto for strings and objects', () => {
    expect(hashLegalSource('')).toBe(sha256Hex(''));
    expect(hashLegalSource('abc')).toBe(sha256Hex('abc'));
    expect(hashLegalSource('Data is NOT sold to third parties')).toBe(
      sha256Hex('Data is NOT sold to third parties'),
    );

    const row = requireItem(EXTENSION_DATA_DISCLOSURES, 0);
    const reordered = {
      destination: row.destination,
      transmittedOffDevice: row.transmittedOffDevice,
      featureMode: row.featureMode,
      dataProcessed: row.dataProcessed,
    };

    expect(hashLegalSource(row)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashLegalSource(row)).toBe(hashLegalSource(reordered));
    expect(hashLegalSource({ a: 1, Z: 2 })).toBe(sha256Hex('{"Z":2,"a":1}'));
  });
});

describe('Inquest extension legal source and Chinese translation parity', () => {
  it('exposes 7 disclosures, 8 ordered permissions, and 3 Chrome Data Use certifications', () => {
    expect(EXTENSION_DATA_DISCLOSURES).toHaveLength(7);
    expect(EXTENSION_PERMISSIONS).toHaveLength(8);
    expect(EXTENSION_PERMISSIONS.map((row) => row.permission)).toEqual(
      EXPECTED_ORDERED_PERMISSIONS,
    );
    expect(CHROME_DATA_USE_CERTIFICATIONS).toHaveLength(3);

    expect(EXTENSION_DATA_DISCLOSURES_ZH).toHaveLength(7);
    expect(EXTENSION_PERMISSIONS_ZH).toHaveLength(8);
    expect(EXTENSION_PERMISSIONS_ZH.map((row) => row.permission)).toEqual(
      EXPECTED_ORDERED_PERMISSIONS,
    );
    expect(CHROME_DATA_USE_CERTIFICATIONS_ZH).toHaveLength(3);
  });

  it('keeps technical identifiers verbatim in Chinese disclosures and permissions', () => {
    const disclosuresText = JSON.stringify(EXTENSION_DATA_DISCLOSURES_ZH);
    const permissionsNames = EXTENSION_PERMISSIONS_ZH.map((row) => row.permission);

    expect(disclosuresText).toContain('ws://127.0.0.1:<port>');
    expect(disclosuresText).toContain('websiteContent');
    expect(disclosuresText).toContain('https://id.judexlabs.com');
    expect(permissionsNames).toContain('sidePanel');
    expect(permissionsNames).toContain('http://*/*');
    expect(permissionsNames).toContain('https://*/*');
  });

  it('passes parity verification on the current inquest-legal.json snapshot', () => {
    expect(() =>
      verifyChineseLegalParity(cloneLegalPrivacySource(), ZH_LEGAL_BUNDLE),
    ).not.toThrow();
  });

  it('throws with stale featureMode and hash mismatch when any English disclosure word changes', () => {
    const mutated = cloneLegalPrivacySource();
    const target = requireItem(mutated.dataDisclosures, 3);
    const originalHash = requireItem(EXTENSION_DATA_DISCLOSURES_ZH, 3).sourceSha256;

    target.dataProcessed = target.dataProcessed.replace('screenshot', 'capture');

    const expectedHash = hashLegalSource(target);

    expect(() => verifyChineseLegalParity(mutated, ZH_LEGAL_BUNDLE)).toThrow(
      new RegExp(
        `${target.featureMode}.*(${expectedHash}|${originalHash}).*(${originalHash}|${expectedHash})`,
        's',
      ),
    );

    const mutatedKey = cloneLegalPrivacySource();
    const firstKeyTarget = requireItem(mutatedKey.dataDisclosures, 0);
    firstKeyTarget.featureMode = 'Core Audit, Element Probe, Theme Editor';

    expect(() => verifyChineseLegalParity(mutatedKey, ZH_LEGAL_BUNDLE)).toThrow(
      /Core Audit, Element Probe, Theme Sandbox/,
    );
  });

  it('throws with stale permission and hash mismatch when any English permission justification changes', () => {
    const mutated = cloneLegalPrivacySource();
    const target = requireItem(mutated.permissions, 0);
    const originalHash = requireItem(EXTENSION_PERMISSIONS_ZH, 0).sourceSha256;

    target.justification = target.justification.replace('workspace', 'surface');

    const expectedHash = hashLegalSource(target);

    expect(() => verifyChineseLegalParity(mutated, ZH_LEGAL_BUNDLE)).toThrow(
      new RegExp(
        `${target.permission}.*(${expectedHash}|${originalHash}).*(${originalHash}|${expectedHash})`,
        's',
      ),
    );
  });

  it('throws with certification index and hash mismatch when any Chrome Data Use certification changes', () => {
    const mutated = cloneLegalPrivacySource();
    const originalHash = requireItem(CHROME_DATA_USE_CERTIFICATIONS_ZH, 1).sourceSha256;
    const targetText = requireItem(mutated.chromeDataUseCertifications, 1);

    mutated.chromeDataUseCertifications[1] = targetText.replace(
      'core functionality',
      'primary functionality',
    );

    const expectedHash = hashLegalSource(mutated.chromeDataUseCertifications[1]);

    expect(() => verifyChineseLegalParity(mutated, ZH_LEGAL_BUNDLE)).toThrow(
      new RegExp(
        `\\[1\\].*(${expectedHash}|${originalHash}).*(${originalHash}|${expectedHash})`,
        's',
      ),
    );
  });

  it('throws when disclosures, permissions, or certifications are added, removed, or reordered', () => {
    const removedDisclosure = cloneLegalPrivacySource();
    removedDisclosure.dataDisclosures.pop();
    expect(() => verifyChineseLegalParity(removedDisclosure, ZH_LEGAL_BUNDLE)).toThrow();

    const reorderedPermissions = cloneLegalPrivacySource();
    const first = requireItem(reorderedPermissions.permissions, 0);
    const second = requireItem(reorderedPermissions.permissions, 1);
    reorderedPermissions.permissions[0] = second;
    reorderedPermissions.permissions[1] = first;
    expect(() => verifyChineseLegalParity(reorderedPermissions, ZH_LEGAL_BUNDLE)).toThrow(
      /tabs|sidePanel/,
    );

    const extraCertification = cloneLegalPrivacySource();
    extraCertification.chromeDataUseCertifications.push('Extra claim');
    expect(() => verifyChineseLegalParity(extraCertification, ZH_LEGAL_BUNDLE)).toThrow();
  });

  it('throws when a Chinese permission entry changes its type field', () => {
    const mismatchedZh = {
      ...ZH_LEGAL_BUNDLE,
      permissions: ZH_LEGAL_BUNDLE.permissions.map((row, index) =>
        index === 0 ? { ...row, type: 'host_permissions' as const } : row,
      ),
    };

    expect(() => verifyChineseLegalParity(cloneLegalPrivacySource(), mismatchedZh)).toThrow(
      /type mismatch/i,
    );
  });
});
