import { describe, expect, it } from 'vite-plus/test';
import { getRuleItems, RULE_ITEMS } from '@/data/rules';
import { getRuleGroups } from '@/lib/rule-groups';

const EXPECTED_RULE_IDS = [
  'layout/horizontal-overflow',
  'layout/silent-text-clipping',
  'layout/hit-test-occlusion',
  'layout/element-collision',
  'style/low-contrast',
  'layout/distorted-image',
  'style/palette-disorder',
  'layout/spacing-rhythm',
  'layout/micro-misalignment',
  'style/weak-hierarchy',
  'layout/small-touch-target',
  'layout/stacking-z-index',
  'interaction/missing-state-feedback',
  'interaction/form-usability',
  'design-drift/color-token-bypass',
  'design-drift/typography-drift',
  'design-drift/radius-scale-drift',
  'design-drift/forbidden-pattern',
  'slop/placeholder-or-dead-affordance',
  'slop/fake-live-telemetry',
  'slop/eyebrow-pill-spam',
  'slop/heavy-ai-decoration',
] as const;

describe('RULE_ITEMS catalog contract', () => {
  it('contains all 22 canonical rule IDs with no duplicates', () => {
    const ids = RULE_ITEMS.map((item) => item.id);

    expect(RULE_ITEMS).toHaveLength(22);
    expect(new Set(ids).size).toBe(22);
    expect(ids).toEqual(EXPECTED_RULE_IDS);
  });

  it('matches canonical group counts and severities across all 5 groups', () => {
    const hardDefects = RULE_ITEMS.filter((item) => item.group === 'hard-defects');
    const visualOrder = RULE_ITEMS.filter((item) => item.group === 'visual-order');
    const interactionCraft = RULE_ITEMS.filter((item) => item.group === 'interaction-craft');
    const designDrift = RULE_ITEMS.filter((item) => item.group === 'design-drift');
    const slop = RULE_ITEMS.filter((item) => item.group === 'slop');

    expect(hardDefects).toHaveLength(4);
    expect(hardDefects.every((item) => item.severity === 'veto')).toBe(true);

    expect(visualOrder).toHaveLength(6);
    expect(visualOrder.every((item) => item.severity === 'warn')).toBe(true);

    expect(interactionCraft).toHaveLength(4);
    expect(interactionCraft.every((item) => item.severity === 'warn')).toBe(true);

    expect(designDrift).toHaveLength(4);
    expect(designDrift.every((item) => item.severity === 'warn')).toBe(true);

    expect(slop).toHaveLength(4);
    expect(slop.every((item) => item.severity === 'warn')).toBe(true);
  });

  it('classifies layout/silent-text-clipping as a hard-defect veto', () => {
    const rule = RULE_ITEMS.find((item) => item.id === 'layout/silent-text-clipping');

    expect(rule).toBeDefined();
    expect(rule?.group).toBe('hard-defects');
    expect(rule?.severity).toBe('veto');
  });

  it('provides non-empty titles, summaries, and https standards references for every rule', () => {
    for (const rule of RULE_ITEMS) {
      expect(rule.title.trim().length).toBeGreaterThan(0);
      expect(rule.summary.trim().length).toBeGreaterThan(0);
      expect(rule.standards.length).toBeGreaterThanOrEqual(1);

      for (const standard of rule.standards) {
        expect(standard.url.startsWith('https://')).toBe(true);
        expect(standard.title.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('provides bilingual EN and ZH-CN rule items across all 22 canonical IDs', () => {
    const enItems = getRuleItems('en');
    const zhItems = getRuleItems('zh-cn');

    expect(enItems).toHaveLength(22);
    expect(zhItems).toHaveLength(22);
    expect(enItems.map((rule) => rule.id)).toEqual(EXPECTED_RULE_IDS);
    expect(zhItems.map((rule) => rule.id)).toEqual(EXPECTED_RULE_IDS);

    for (let index = 0; index < enItems.length; index += 1) {
      const enRule = enItems[index];
      const zhRule = zhItems[index];

      expect(zhRule?.group).toBe(enRule?.group);
      expect(zhRule?.severity).toBe(enRule?.severity);
      expect(zhRule?.scope).toBe(enRule?.scope);
      expect(zhRule?.title.trim().length).toBeGreaterThan(0);
      expect(zhRule?.summary.trim().length).toBeGreaterThan(0);
      expect(zhRule?.title).not.toBe(enRule?.title);
      expect(zhRule?.summary).not.toBe(enRule?.summary);
      expect(zhRule?.summary).toMatch(/[\u4e00-\u9fff]/);
    }
  });
});

describe('getRuleGroups bilingual contract', () => {
  it('groups all 22 rules in order with locale-prefixed internal docs links', () => {
    const enGroups = getRuleGroups('en');
    const zhGroups = getRuleGroups('zh-cn');

    const expectedIds = [
      'hard-defects',
      'visual-order',
      'interaction-craft',
      'design-drift',
      'slop',
    ];

    expect(enGroups.map((group) => group.id)).toEqual(expectedIds);
    expect(zhGroups.map((group) => group.id)).toEqual(expectedIds);
    expect(enGroups.map((group) => group.rules.length)).toEqual([4, 6, 4, 4, 4]);
    expect(zhGroups.map((group) => group.rules.length)).toEqual([4, 6, 4, 4, 4]);
    expect(enGroups.map((group) => group.severity)).toEqual([
      'veto',
      'warn',
      'warn',
      'warn',
      'warn',
    ]);
    expect(zhGroups.map((group) => group.severity)).toEqual([
      'veto',
      'warn',
      'warn',
      'warn',
      'warn',
    ]);

    for (const group of enGroups) {
      expect(group.docsUrl).toBe(`/docs/inquest/rules/${group.id}`);
    }

    for (const group of zhGroups) {
      expect(group.docsUrl).toBe(`/zh-cn/docs/inquest/rules/${group.id}`);
      expect(group.title).toMatch(/[\u4e00-\u9fff]/);
      expect(group.description).toMatch(/[\u4e00-\u9fff]/);
    }

    const zhGroupedIds = zhGroups.flatMap((group) => group.rules.map((rule) => rule.id));

    expect(new Set(zhGroupedIds).size).toBe(22);
    expect(new Set(zhGroupedIds)).toEqual(new Set(RULE_ITEMS.map((rule) => rule.id)));
  });
});
