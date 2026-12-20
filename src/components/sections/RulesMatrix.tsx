import { useState } from 'react';
import { RULE_ITEMS, type RuleGroup, type RuleScope } from '@/data/rules';
import { cn } from '@/lib/utils';

type FilterValue = 'all' | RuleGroup;

interface FilterOption {
  readonly value: FilterValue;
  readonly label: string;
  readonly count: number;
}

const SCOPE_LABELS: Record<RuleScope, string> = {
  'inquest-and-probe': 'Inquest & Probe',
  'inquest-only': 'Inquest',
  'probe-only': 'Probe',
};

const COUNT_BY_GROUP: Record<RuleGroup, number> = {
  'hard-defects': RULE_ITEMS.filter((rule) => rule.group === 'hard-defects').length,
  'visual-order': RULE_ITEMS.filter((rule) => rule.group === 'visual-order').length,
  'interaction-craft': RULE_ITEMS.filter((rule) => rule.group === 'interaction-craft').length,
};

const FILTER_OPTIONS: readonly FilterOption[] = [
  { value: 'all', label: `All (${RULE_ITEMS.length})`, count: RULE_ITEMS.length },
  {
    value: 'hard-defects',
    label: `Hard Defects · Veto (${COUNT_BY_GROUP['hard-defects']})`,
    count: COUNT_BY_GROUP['hard-defects'],
  },
  {
    value: 'visual-order',
    label: `Visual Order · Warn (${COUNT_BY_GROUP['visual-order']})`,
    count: COUNT_BY_GROUP['visual-order'],
  },
  {
    value: 'interaction-craft',
    label: `Interaction Craft · Warn (${COUNT_BY_GROUP['interaction-craft']})`,
    count: COUNT_BY_GROUP['interaction-craft'],
  },
];

export function RulesMatrix() {
  const [selectedFilter, setSelectedFilter] = useState<FilterValue>('all');

  const visibleCount =
    selectedFilter === 'all' ? RULE_ITEMS.length : COUNT_BY_GROUP[selectedFilter];

  const firstVisibleRuleId = RULE_ITEMS.find(
    (rule) => selectedFilter === 'all' || rule.group === selectedFilter,
  )?.id;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filter rules by group" className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((option) => {
            const isActive = selectedFilter === option.value;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedFilter(option.value)}
                className={cn(
                  'inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-sm border px-3.5 font-mono text-xs font-medium whitespace-nowrap transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
                  isActive
                    ? 'border-ink bg-ink text-canvas'
                    : 'border-hairline-strong bg-surface text-ink-muted hover:border-ink/40 hover:text-ink',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <p
          role="status"
          aria-live="polite"
          className="shrink-0 font-mono text-xs text-ink-muted tabular-nums"
        >
          Showing {visibleCount} of {RULE_ITEMS.length} rules
        </p>
      </div>

      <div className="overflow-hidden rounded-sm border border-hairline-strong bg-surface">
        <div
          aria-hidden="true"
          className="hidden grid-cols-[minmax(0,1.25fr)_72px_132px_minmax(0,1.45fr)_minmax(0,1.1fr)] items-center gap-4 border-b border-hairline bg-surface-elevated px-4 py-3 font-mono text-xs font-medium text-ink-muted uppercase lg:grid"
        >
          <span>Rule</span>
          <span>Level</span>
          <span>Scope</span>
          <span>Check</span>
          <span>Standards</span>
        </div>

        <ul aria-label="Deterministic UI rules">
          {RULE_ITEMS.map((rule) => {
            const isVisible = selectedFilter === 'all' || rule.group === selectedFilter;
            const isVeto = rule.severity === 'veto';

            return (
              <li
                key={rule.id}
                data-rule-id={rule.id}
                hidden={!isVisible}
                className={
                  isVisible
                    ? rule.id === firstVisibleRuleId
                      ? undefined
                      : 'border-t border-hairline'
                    : 'hidden'
                }
              >
                <div className="grid grid-cols-1 gap-3 px-4 py-4 lg:grid-cols-[minmax(0,1.25fr)_72px_132px_minmax(0,1.45fr)_minmax(0,1.1fr)] lg:items-start lg:gap-4">
                  <div className="flex min-w-0 flex-col gap-1">
                    <code className="font-mono text-xs font-medium break-words text-ink">
                      {rule.id}
                    </code>
                    <span className="text-sm font-medium text-ink">{rule.title}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:contents">
                    <span
                      className={cn(
                        'inline-flex h-5 w-fit shrink-0 items-center rounded-sm px-1.5 font-mono text-xs font-semibold uppercase',
                        isVeto ? 'bg-vermilion text-canvas' : 'bg-warn text-canvas',
                      )}
                    >
                      {rule.severity}
                    </span>
                    <span className="font-mono text-xs text-ink-muted">
                      {SCOPE_LABELS[rule.scope]}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-ink-muted">{rule.summary}</p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    {rule.standards.map((standard) => {
                      const label = standard.code
                        ? `${standard.source} ${standard.code}`
                        : `${standard.source} ${standard.title}`;

                      return (
                        <a
                          key={`${rule.id}-${standard.url}`}
                          href={standard.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[24px] items-center gap-0.5 font-mono text-xs text-ink-muted underline decoration-hairline-strong underline-offset-4 hover:text-ink hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                          <span>{label}</span>
                          <span aria-hidden="true">↗</span>
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
