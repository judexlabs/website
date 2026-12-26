import { describe, expect, it } from 'vite-plus/test';
import { DOCKET_PRIVACY_EFFECTIVE_DATE, DOCKET_PRIVACY_EN } from './privacy-docket.ts';
import { DOCKET_PRIVACY_ZH, verifyDocketChineseParity } from './privacy-docket-zh.ts';

describe('Docket privacy policy parity', () => {
  it('passes parity lock between English and Simplified Chinese bundles', () => {
    expect(DOCKET_PRIVACY_EFFECTIVE_DATE).toBe('2026-12-26');
    expect(() => verifyDocketChineseParity(DOCKET_PRIVACY_EN, DOCKET_PRIVACY_ZH)).not.toThrow();
  });

  it('rejects tampered English row or section content', () => {
    const [firstRow] = DOCKET_PRIVACY_EN.dataRows;
    const [firstSection] = DOCKET_PRIVACY_EN.sections;

    if (firstRow === undefined || firstSection === undefined) {
      throw new Error('Expected at least one data row and one section.');
    }

    const tamperedRows = {
      ...DOCKET_PRIVACY_EN,
      dataRows: [
        { ...firstRow, retention: 'Tampered retention.' },
        ...DOCKET_PRIVACY_EN.dataRows.slice(1),
      ],
    };

    expect(() => verifyDocketChineseParity(tamperedRows, DOCKET_PRIVACY_ZH)).toThrow(
      /Stale Chinese privacy translation/,
    );

    const tamperedSections = {
      ...DOCKET_PRIVACY_EN,
      sections: [
        { ...firstSection, heading: '1. Tampered Scope' },
        ...DOCKET_PRIVACY_EN.sections.slice(1),
      ],
    };

    expect(() => verifyDocketChineseParity(tamperedSections, DOCKET_PRIVACY_ZH)).toThrow(
      /Stale Chinese privacy translation/,
    );
  });

  it('contains no empty strings in either locale bundle', () => {
    for (const row of DOCKET_PRIVACY_EN.dataRows) {
      expect(row.dataCategory.trim().length).toBeGreaterThan(0);
      expect(row.whatIsProcessed.trim().length).toBeGreaterThan(0);
      expect(row.purpose.trim().length).toBeGreaterThan(0);
      expect(row.retention.trim().length).toBeGreaterThan(0);
    }

    for (const row of DOCKET_PRIVACY_ZH.dataRows) {
      expect(row.dataCategoryZh.trim().length).toBeGreaterThan(0);
      expect(row.whatIsProcessedZh.trim().length).toBeGreaterThan(0);
      expect(row.purposeZh.trim().length).toBeGreaterThan(0);
      expect(row.retentionZh.trim().length).toBeGreaterThan(0);
    }

    for (const section of DOCKET_PRIVACY_EN.sections) {
      expect(section.id.trim().length).toBeGreaterThan(0);
      expect(section.heading.trim().length).toBeGreaterThan(0);
      expect(section.paragraphs.length).toBeGreaterThan(0);

      for (const paragraph of section.paragraphs) {
        expect(paragraph.trim().length).toBeGreaterThan(0);
      }

      for (const item of section.items ?? []) {
        expect(item.trim().length).toBeGreaterThan(0);
      }
    }

    for (const section of DOCKET_PRIVACY_ZH.sections) {
      expect(section.id.trim().length).toBeGreaterThan(0);
      expect(section.headingZh.trim().length).toBeGreaterThan(0);
      expect(section.paragraphsZh.length).toBeGreaterThan(0);

      for (const paragraph of section.paragraphsZh) {
        expect(paragraph.trim().length).toBeGreaterThan(0);
      }

      for (const item of section.itemsZh ?? []) {
        expect(item.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
