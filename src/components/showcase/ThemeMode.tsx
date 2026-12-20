import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { cn } from '@/lib/utils';
import { THEME_PRESETS } from './fixtures';
import { MockCheckoutPage } from './MockCheckoutPage';

export function ThemeMode() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(THEME_PRESETS[0].id);
  const [comparingOriginal, setComparingOriginal] = useState(false);

  const selectedPreset =
    THEME_PRESETS.find((preset) => preset.id === selectedPresetId) ?? THEME_PRESETS[0];

  function handleSelectPreset(presetId: string) {
    setSelectedPresetId(presetId);

    setComparingOriginal(false);
  }

  return (
    <div className="grid min-w-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 p-4 sm:p-5">
        <MockCheckoutPage
          mode="theme"
          defectsVisible={false}
          focusedDefectId={null}
          scanning={false}
          pinnedProbeId={null}
          hoveredProbeId={null}
          themePreset={selectedPreset}
          comparingOriginal={comparingOriginal}
          fixedLayout={true}
        />
      </div>

      <aside
        aria-label="Theme studio controls"
        className="flex min-w-0 flex-col gap-4 border-t border-hairline bg-surface p-4 lg:border-t-0 lg:border-l"
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium text-ink-muted uppercase">Presets</span>
            <Button
              variant={comparingOriginal ? 'vermilion' : 'secondary'}
              size="sm"
              aria-pressed={comparingOriginal}
              onClick={() => setComparingOriginal((current) => !current)}
            >
              Compare Original
            </Button>
          </div>

          <div className="flex flex-col gap-2">
            {THEME_PRESETS.map((preset) => {
              const isSelected = preset.id === selectedPreset.id;

              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectPreset(preset.id)}
                  className={cn(
                    'flex min-h-[44px] w-full cursor-pointer flex-col gap-1.5 rounded-sm border p-3 text-left transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
                    isSelected
                      ? 'border-vermilion bg-surface-elevated'
                      : 'border-hairline bg-surface hover:border-hairline-strong',
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink">{preset.name}</span>
                    <span className="flex items-center gap-1" aria-hidden="true">
                      {preset.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="h-3.5 w-3.5 rounded-xs border border-hairline-strong"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                  </div>
                  <span className="text-xs text-ink-muted">{preset.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        <section className="flex flex-col gap-2 border-t border-hairline pt-3">
          <h4 className="font-mono text-xs font-medium text-ink-muted uppercase">
            WCAG contrast guards
          </h4>
          <div className="flex flex-col gap-1.5">
            {selectedPreset.contrastBadges.map((badge) => (
              <div
                key={badge.label}
                className="flex items-center justify-between gap-2 rounded-sm border border-hairline bg-surface-elevated px-2.5 py-2 font-mono text-xs tabular-nums"
              >
                <span className="text-ink-muted">{badge.label}</span>
                <span className="font-semibold text-pass">
                  {badge.ratio} · {badge.level}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex min-w-0 flex-col gap-2 border-t border-hairline pt-3">
          <div className="flex items-center justify-between gap-2 pt-2">
            <h4 className="font-mono text-xs font-medium text-ink-muted uppercase">:root CSS</h4>
            <CopyButton text={selectedPreset.rootCss} label="Copy CSS" copiedLabel="Copied" />
          </div>
          <pre
            data-testid="theme-root-css"
            className="overflow-x-auto rounded-sm border border-hairline bg-canvas p-3 font-mono text-xs leading-relaxed text-ink"
          >
            {selectedPreset.rootCss}
          </pre>
        </section>
      </aside>
    </div>
  );
}
