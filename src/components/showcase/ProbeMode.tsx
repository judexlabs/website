import { useState } from 'react';
import { cn } from '@/lib/utils';
import { PROBE_TARGETS, THEME_PRESETS } from './fixtures';
import { MockCheckoutPage } from './MockCheckoutPage';

const DEFAULT_PRESET = THEME_PRESETS[0];

function formatContrastBadge(ratio: string, status: 'pass' | 'warn') {
  if (status !== 'pass') {
    return 'WARN';
  }

  const numericRatio = Number.parseFloat(ratio);

  if (numericRatio >= 7) {
    return 'AAA';
  }

  if (numericRatio >= 4.5) {
    return 'AA';
  }

  return 'WARN';
}

export function ProbeMode() {
  const [pinnedProbeId, setPinnedProbeId] = useState<string>('probe-heading');
  const [hoveredProbeId, setHoveredProbeId] = useState<string | null>(null);

  const activeId = hoveredProbeId ?? pinnedProbeId;
  const activeTarget = PROBE_TARGETS.find((target) => target.id === activeId) ?? PROBE_TARGETS[0];
  const isPinnedView = activeTarget.id === pinnedProbeId && hoveredProbeId === null;

  return (
    <div className="grid min-w-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 p-4 sm:p-5">
        <MockCheckoutPage
          mode="probe"
          defectsVisible={false}
          focusedDefectId={null}
          scanning={false}
          pinnedProbeId={pinnedProbeId}
          hoveredProbeId={hoveredProbeId}
          onHoverProbe={setHoveredProbeId}
          onPinProbe={setPinnedProbeId}
          themePreset={DEFAULT_PRESET}
          comparingOriginal={false}
          fixedLayout={false}
        />
      </div>

      <aside
        data-testid="probe-side-panel"
        aria-label="Probe diagnostics panel"
        className="flex min-w-0 flex-col gap-3.5 border-t border-hairline bg-surface p-4 lg:border-t-0 lg:border-l"
      >
        <div className="flex flex-col gap-1 border-b border-hairline pb-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium text-ink-muted uppercase">
              {isPinnedView ? 'Pinned element' : 'Hover preview'}
            </span>
            <span className="font-mono text-xs text-ink-muted">{activeTarget.role}</span>
          </div>
          <p className="text-sm font-semibold text-ink">{activeTarget.label}</p>
          <code className="truncate font-mono text-xs text-ink-muted">{activeTarget.selector}</code>
        </div>

        <section className="flex flex-col gap-1.5 rounded-sm border border-hairline bg-surface-elevated p-3">
          <h4 className="font-mono text-xs font-medium text-ink-muted uppercase">Box model</h4>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-xs tabular-nums">
            <dt className="text-ink-muted">Size</dt>
            <dd className="text-right text-ink">
              {activeTarget.boxModel.width} × {activeTarget.boxModel.height}
            </dd>
            <dt className="text-ink-muted">Padding</dt>
            <dd className="text-right text-ink">{activeTarget.boxModel.padding}</dd>
            <dt className="text-ink-muted">Margin</dt>
            <dd className="text-right text-ink">{activeTarget.boxModel.margin}</dd>
            <dt className="text-ink-muted">Border</dt>
            <dd className="text-right text-ink">{activeTarget.boxModel.border}</dd>
          </dl>
        </section>

        <section className="flex flex-col gap-1.5 rounded-sm border border-hairline bg-surface-elevated p-3">
          <h4 className="font-mono text-xs font-medium text-ink-muted uppercase">Spacing</h4>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 font-mono text-xs tabular-nums">
            <dt className="text-ink-muted">Gap</dt>
            <dd className="text-right text-ink">{activeTarget.spacing.gap}</dd>
            <dt className="text-ink-muted">Next</dt>
            <dd className="text-right text-ink">{activeTarget.spacing.toNext}</dd>
            <dt className="text-ink-muted">Grid</dt>
            <dd className="text-right text-ink">{activeTarget.spacing.rhythm}</dd>
          </dl>
        </section>

        <section className="flex flex-col gap-1.5 rounded-sm border border-hairline bg-surface-elevated p-3">
          <h4 className="font-mono text-xs font-medium text-ink-muted uppercase">Typography</h4>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 font-mono text-xs tabular-nums">
            <dt className="text-ink-muted">Family</dt>
            <dd className="truncate text-right text-ink">{activeTarget.typography.font}</dd>
            <dt className="text-ink-muted">Size</dt>
            <dd className="text-right text-ink">
              {activeTarget.typography.size} / {activeTarget.typography.weight}
            </dd>
            <dt className="text-ink-muted">Line</dt>
            <dd className="text-right text-ink">{activeTarget.typography.lineHeight}</dd>
          </dl>
        </section>

        <section className="flex flex-col gap-1.5 rounded-sm border border-hairline bg-surface-elevated p-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-mono text-xs font-medium text-ink-muted uppercase">Contrast</h4>
            <span
              className={cn(
                'font-mono text-xs font-semibold tabular-nums',
                activeTarget.contrast.status === 'pass' ? 'text-pass' : 'text-warn',
              )}
            >
              {activeTarget.contrast.ratio} ·{' '}
              {formatContrastBadge(activeTarget.contrast.ratio, activeTarget.contrast.status)}
            </span>
          </div>
          <p className="font-mono text-xs text-ink-muted tabular-nums">
            {activeTarget.contrast.foreground} on {activeTarget.contrast.background}
          </p>
          <p className="text-xs leading-relaxed text-ink">{activeTarget.diagnostic}</p>
        </section>
      </aside>
    </div>
  );
}
