import { UPSTREAM_INQUEST_MCP } from '@/data/upstream';

export type RuleGroup =
  | 'hard-defects'
  | 'visual-order'
  | 'interaction-craft'
  | 'design-drift'
  | 'slop';

export type RuleSeverity = 'veto' | 'warn';

type RuleScope = 'inquest-and-probe' | 'inquest-only' | 'probe-only';

interface RuleStandardRef {
  readonly source: 'W3C' | 'WCAG' | 'MDN' | 'WAI-ARIA';
  readonly code?: string;
  readonly title: string;
  readonly url: string;
}

export interface RuleItem {
  readonly id: string;
  readonly group: RuleGroup;
  readonly severity: RuleSeverity;
  readonly scope: RuleScope;
  readonly title: string;
  readonly summary: string;
  readonly standards: readonly RuleStandardRef[];
}

export const RULE_COPY: Readonly<
  Record<string, { readonly title: string; readonly summary: string }>
> = {
  'layout/horizontal-overflow': {
    title: 'Horizontal Overflow',
    summary: 'Flags content that extends past the viewport width and forces horizontal scrolling.',
  },
  'layout/silent-text-clipping': {
    title: 'Silent Text Clipping',
    summary: 'Catches text cut off inside clipping boxes without ellipsis or clamping cues.',
  },
  'layout/hit-test-occlusion': {
    title: 'Hit-Test Occlusion',
    summary:
      'Detects interactive controls covered by another layer that intercepts pointer clicks.',
  },
  'layout/element-collision': {
    title: 'Element Collision',
    summary:
      'Reports unintended overlap between sibling layout boxes and readable foreground content.',
  },
  'style/low-contrast': {
    title: 'Low Contrast',
    summary:
      'Measures foreground text against rendered backgrounds using WCAG contrast thresholds.',
  },
  'layout/distorted-image': {
    title: 'Distorted Image',
    summary: 'Spots rendered images whose box dimensions warp their natural aspect ratio.',
  },
  'style/palette-disorder': {
    title: 'Palette Disorder',
    summary: 'Surfaces fragmented near-duplicate colors that drift from a cohesive OKLCH palette.',
  },
  'layout/spacing-rhythm': {
    title: 'Spacing Rhythm',
    summary: 'Highlights inconsistent gaps and padding increments across sibling layout sections.',
  },
  'layout/micro-misalignment': {
    title: 'Micro Misalignment',
    summary: 'Flags subtle edge or baseline offsets between elements meant to share an axis.',
  },
  'style/weak-hierarchy': {
    title: 'Weak Hierarchy',
    summary: 'Warns when heading levels and body copy lack clear visual or semantic separation.',
  },
  'layout/small-touch-target': {
    title: 'Small Touch Target',
    summary: 'Identifies interactive controls smaller than WCAG minimum pointer target dimensions.',
  },
  'layout/stacking-z-index': {
    title: 'Stacking & z-index',
    summary:
      'Flags fragile stacking contexts and arbitrary z-index escalations that cause layering bugs.',
  },
  'interaction/missing-state-feedback': {
    title: 'Missing State Feedback',
    summary: 'Checks interactive elements for visible focus and hover feedback cues.',
  },
  'interaction/form-usability': {
    title: 'Form Usability',
    summary: 'Verifies form inputs carry programmatic labels and clear accessible names.',
  },
  'design-drift/color-token-bypass': {
    title: 'Color Token Bypass',
    summary:
      'Detects hard-coded colors that diverge from the bound DesignSpec or :root OKLCH tokens.',
  },
  'design-drift/typography-drift': {
    title: 'Typography Drift',
    summary: 'Flags font families that stray from the declared design token typography stack.',
  },
  'design-drift/radius-scale-drift': {
    title: 'Radius Scale Drift',
    summary: 'Catches border-radius values that fall outside the contracted corner-radius scale.',
  },
  'design-drift/forbidden-pattern': {
    title: 'Forbidden Pattern',
    summary: 'Reports visual effects explicitly disallowed by the bound DesignSpec contract.',
  },
  'slop/placeholder-or-dead-affordance': {
    title: 'Placeholder or Dead Affordance',
    summary: 'Flags empty anchors, stubbed click targets, and non-functional placeholder controls.',
  },
  'slop/fake-live-telemetry': {
    title: 'Fake Live Telemetry',
    summary:
      'Detects decorative pulsing dots and static status badges disguised as live telemetry.',
  },
  'slop/eyebrow-pill-spam': {
    title: 'Eyebrow Pill Spam',
    summary: 'Warns on repetitive uppercase pill labels stacked unnecessarily above headings.',
  },
  'slop/heavy-ai-decoration': {
    title: 'Heavy AI Decoration',
    summary:
      'Surfaces gratuitous backdrop blurs, glowing shadows, and broad transition-all animations.',
  },
};

export const RULE_ITEMS: readonly RuleItem[] = UPSTREAM_INQUEST_MCP.rules.map((rule) => {
  const copy = RULE_COPY[rule.id];

  if (!copy) {
    throw new Error(`Missing RULE_COPY entry for upstream rule "${rule.id}"`);
  }

  return {
    id: rule.id,
    group: rule.group as RuleGroup,
    severity: rule.defaultSeverity as RuleSeverity,
    scope: rule.scope as RuleScope,
    title: copy.title,
    summary: copy.summary,
    standards: rule.standards as readonly RuleStandardRef[],
  };
});
