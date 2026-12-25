import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { RULE_ITEMS } from '@/data/rules';
import { cn } from '@/lib/utils';
import { SHOWCASE_DEFECTS, THEME_PRESETS, type ShowcaseDefect } from './fixtures';
import { MockCheckoutPage } from './MockCheckoutPage';

export interface InquestModeProps {
  prefersReducedMotion?: boolean;
}

const DEFAULT_PRESET = THEME_PRESETS[0];
const SCAN_DURATION_MS = 450;

function resolvesReducedMotion(explicit?: boolean) {
  if (explicit !== undefined) {
    return explicit;
  }

  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function FindingRow({
  defect,
  focused,
  onSelect,
}: {
  defect: ShowcaseDefect;
  focused: boolean;
  onSelect: (id: string) => void;
}) {
  const isVeto = defect.severity === 'veto';

  return (
    <button
      type="button"
      onClick={() => onSelect(defect.id)}
      aria-pressed={focused}
      className={cn(
        'judex-motion-color flex min-h-[44px] w-full cursor-pointer flex-col gap-1 rounded-lg border px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        focused
          ? 'border-accent/60 bg-accent-soft'
          : 'border-hairline bg-canvas hover:border-hairline-strong',
      )}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              'inline-flex h-5 shrink-0 items-center rounded-md px-1.5 font-mono text-xs font-semibold tabular-nums',
              isVeto ? 'bg-accent-solid text-canvas' : 'bg-warn text-canvas',
            )}
          >
            #{defect.badgeNumber}
          </span>
          <span className="truncate font-mono text-xs font-medium text-ink">{defect.id}</span>
        </div>
        <span
          className={cn(
            'shrink-0 font-mono text-xs font-semibold uppercase',
            isVeto ? 'text-accent-ink' : 'text-warn',
          )}
        >
          {defect.severity}
        </span>
      </div>
      <span className="font-mono text-xs text-ink-muted tabular-nums">{defect.measurement}</span>
    </button>
  );
}

export function InquestMode({ prefersReducedMotion }: InquestModeProps) {
  const [defectsVisible, setDefectsVisible] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [focusedDefectId, setFocusedDefectId] = useState<string | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  const focusedDefect = SHOWCASE_DEFECTS.find((defect) => defect.id === focusedDefectId) ?? null;

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);

        timerRef.current = undefined;
      }
    };
  }, []);

  function clearPendingTimer() {
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current);

      timerRef.current = undefined;
    }
  }

  function handleClear() {
    clearPendingTimer();

    setScanning(false);

    setDefectsVisible(false);

    setFocusedDefectId(null);
  }

  function handleRunInquest() {
    clearPendingTimer();

    if (resolvesReducedMotion(prefersReducedMotion)) {
      setScanning(false);

      setDefectsVisible(true);

      return;
    }

    setScanning(true);

    setDefectsVisible(false);

    timerRef.current = window.setTimeout(() => {
      setScanning(false);

      setDefectsVisible(true);

      timerRef.current = undefined;
    }, SCAN_DURATION_MS);
  }

  function handleFocusDefect(id: string) {
    clearPendingTimer();

    setScanning(false);

    setDefectsVisible(true);

    setFocusedDefectId(id);
  }

  return (
    <div className="grid min-w-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 p-4 sm:p-5">
        <MockCheckoutPage
          mode="inquest"
          defectsVisible={defectsVisible}
          focusedDefectId={focusedDefectId}
          onFocusDefect={handleFocusDefect}
          scanning={scanning}
          pinnedProbeId={null}
          hoveredProbeId={null}
          themePreset={DEFAULT_PRESET}
          comparingOriginal={false}
          fixedLayout={false}
        />
      </div>

      <aside
        aria-label="Inquest findings panel"
        className="flex min-w-0 flex-col gap-4 border-t border-hairline bg-surface/40 p-4 lg:border-t-0 lg:border-l"
      >
        <div className="flex flex-col gap-2 border-b border-hairline pb-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium text-ink-muted uppercase">Verdict</span>
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              11ms · {RULE_ITEMS.length} rules
            </span>
          </div>
          <p
            data-testid="inquest-verdict"
            aria-live="polite"
            className="font-mono text-sm font-semibold tabular-nums"
          >
            {scanning ? (
              <span className="text-ink">Scanning {RULE_ITEMS.length} rules…</span>
            ) : defectsVisible ? (
              <span className="text-ink">
                <span className="text-accent-ink">3 VETO</span>
                <span className="text-ink-muted"> · </span>
                <span className="text-warn">1 WARN</span>
              </span>
            ) : (
              <span className="text-ink-muted">Overlays cleared</span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="vermilion" size="sm" onClick={handleRunInquest} className="flex-1">
            Run Inquest
          </Button>
          <Button variant="secondary" size="sm" onClick={handleClear}>
            Clear
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          {SHOWCASE_DEFECTS.map((defect) => (
            <FindingRow
              key={defect.id}
              defect={defect}
              focused={focusedDefectId === defect.id}
              onSelect={handleFocusDefect}
            />
          ))}
        </div>

        {focusedDefect ? (
          <div className="flex flex-col gap-2 rounded-lg border border-hairline bg-canvas p-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-ink">{focusedDefect.title}</span>
              <span className="font-mono text-xs text-ink-muted">#{focusedDefect.badgeNumber}</span>
            </div>
            <p className="text-xs leading-relaxed text-ink-muted">{focusedDefect.summary}</p>
            <code className="block truncate font-mono text-xs text-ink">
              {focusedDefect.selector}
            </code>
            <a
              href={focusedDefect.standardUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="judex-motion-color mt-1 inline-flex w-fit items-center gap-1 font-mono text-xs font-medium text-accent-ink underline underline-offset-4 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {focusedDefect.standardLabel} ↗<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        ) : (
          <p className="text-xs text-ink-muted">
            Select any finding or marker badge to inspect the rule evidence and standard citation.
          </p>
        )}
      </aside>
    </div>
  );
}
