import { useEffect, useRef, useState } from 'react';
import { RULE_ITEMS } from '@/data/rules';
import { cn } from '@/lib/utils';
import { MCP_LOOP_STEPS, THEME_PRESETS } from './fixtures';
import { MockCheckoutPage } from './MockCheckoutPage';

export interface McpLoopModeProps {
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

export function McpLoopMode({ prefersReducedMotion }: McpLoopModeProps) {
  const [activeStepId, setActiveStepId] = useState<string>(MCP_LOOP_STEPS[0].id);
  const [scanning, setScanning] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  const activeStep = MCP_LOOP_STEPS.find((step) => step.id === activeStepId) ?? MCP_LOOP_STEPS[0];

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);

        timerRef.current = undefined;
      }
    };
  }, []);

  function handleSelectStep(stepId: string) {
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current);

      timerRef.current = undefined;
    }

    setActiveStepId(stepId);

    if (stepId === 'verify' && !resolvesReducedMotion(prefersReducedMotion)) {
      setScanning(true);

      timerRef.current = window.setTimeout(() => {
        setScanning(false);

        timerRef.current = undefined;
      }, SCAN_DURATION_MS);
    } else {
      setScanning(false);
    }
  }

  return (
    <div className="grid min-w-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 p-4 sm:p-5">
        <MockCheckoutPage
          mode="mcp"
          defectsVisible={activeStep.defectsVisible}
          focusedDefectId={null}
          scanning={scanning}
          pinnedProbeId={null}
          hoveredProbeId={null}
          themePreset={DEFAULT_PRESET}
          comparingOriginal={false}
          fixedLayout={activeStep.fixedLayout}
        />
      </div>

      <aside
        aria-label="MCP agent loop controls"
        className="flex min-w-0 flex-col gap-4 border-t border-hairline bg-surface/40 p-4 lg:border-t-0 lg:border-l"
      >
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs font-medium text-ink-muted uppercase">
            Inspect → Patch → Verify
          </span>
          <div className="flex flex-col gap-2">
            {MCP_LOOP_STEPS.map((step) => {
              const isActive = step.id === activeStep.id;

              return (
                <button
                  key={step.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelectStep(step.id)}
                  className={cn(
                    'judex-motion-color flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left font-mono text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                    isActive
                      ? 'border-accent bg-canvas font-semibold text-ink'
                      : 'border-hairline bg-canvas/70 text-ink-muted hover:border-hairline-strong hover:text-ink',
                  )}
                >
                  <span className="tabular-nums">
                    0{step.stepNumber} {step.label}
                  </span>
                  <span
                    className={cn(
                      'text-xs uppercase',
                      isActive
                        ? step.verdictTone === 'pass'
                          ? scanning
                            ? 'text-ink-muted'
                            : 'text-ink'
                          : step.verdictTone === 'warn'
                            ? 'text-warn'
                            : 'text-accent-ink'
                        : 'text-ink-muted',
                    )}
                  >
                    {isActive ? 'active' : 'step'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <section className="flex flex-col gap-2 border-t border-hairline pt-3">
          <p className="font-mono text-xs font-medium text-ink">{activeStep.toolCall}</p>
          <p className="text-xs leading-relaxed text-ink-muted">{activeStep.summary}</p>
          <p
            data-testid="mcp-verdict"
            aria-live="polite"
            className={cn(
              'rounded-lg border border-hairline bg-canvas px-3 py-2 font-mono text-xs font-semibold tabular-nums',
              scanning
                ? 'text-ink'
                : activeStep.verdictTone === 'pass'
                  ? 'text-pass'
                  : activeStep.verdictTone === 'warn'
                    ? 'text-warn'
                    : 'text-accent-ink',
            )}
          >
            {scanning ? `Scanning ${RULE_ITEMS.length} rules…` : activeStep.verdictLabel}
          </p>
        </section>

        <pre className="overflow-x-auto rounded-lg border border-hairline bg-canvas p-3 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-ink">
          {activeStep.codeSnippet}
        </pre>
      </aside>
    </div>
  );
}
