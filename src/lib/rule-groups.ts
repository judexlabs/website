import { SITE_CONFIG } from '@/config/site';
import { RULE_ITEMS, type RuleGroup, type RuleItem, type RuleSeverity } from '@/data/rules';

export interface RuleGroupSummary {
  readonly id: RuleGroup;
  readonly title: string;
  readonly severity: RuleSeverity;
  readonly description: string;
  readonly docsUrl: string;
  readonly rules: readonly RuleItem[];
}

const GROUP_METADATA: readonly Omit<RuleGroupSummary, 'rules'>[] = [
  {
    id: 'hard-defects',
    title: 'Hard Defects',
    severity: 'veto',
    description: 'Blocking layout and hit-testing failures that break usability immediately.',
    docsUrl: SITE_CONFIG.docsRuleGroupUrls['hard-defects'],
  },
  {
    id: 'visual-order',
    title: 'Visual Order',
    severity: 'warn',
    description: 'Contrast, proportion, spacing rhythm, alignment, and hierarchy checks.',
    docsUrl: SITE_CONFIG.docsRuleGroupUrls['visual-order'],
  },
  {
    id: 'interaction-craft',
    title: 'Interaction Craft',
    severity: 'warn',
    description: 'Target size, stacking contexts, state feedback, and accessible form labeling.',
    docsUrl: SITE_CONFIG.docsRuleGroupUrls['interaction-craft'],
  },
  {
    id: 'design-drift',
    title: 'Design Drift',
    severity: 'warn',
    description: 'Color token, typography, radius scale, and forbidden pattern contract checks.',
    docsUrl: SITE_CONFIG.docsRuleGroupUrls['design-drift'],
  },
  {
    id: 'slop',
    title: 'Anti-Slop',
    severity: 'warn',
    description:
      'Catches dead affordances, fake telemetry, eyebrow pill spam, and heavy decoration.',
    docsUrl: SITE_CONFIG.docsRuleGroupUrls.slop,
  },
];

export function getRuleGroups() {
  return GROUP_METADATA.map((group) => ({
    ...group,
    rules: RULE_ITEMS.filter((rule) => rule.group === group.id),
  })) satisfies readonly RuleGroupSummary[];
}
