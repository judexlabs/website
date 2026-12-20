import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import {
  SHOWCASE_DEFECTS,
  THEME_PRESETS,
  type ShowcaseDefect,
  type ShowcaseModeId,
} from './fixtures';

type ThemePreset = (typeof THEME_PRESETS)[number];

export interface MockCheckoutPageProps {
  mode: ShowcaseModeId;
  defectsVisible: boolean;
  focusedDefectId: string | null;
  onFocusDefect?: (id: string) => void;
  scanning: boolean;
  pinnedProbeId: string | null;
  hoveredProbeId: string | null;
  onHoverProbe?: (id: string | null) => void;
  onPinProbe?: (id: string) => void;
  themePreset: ThemePreset;
  comparingOriginal: boolean;
  fixedLayout: boolean;
}

const DEFAULT_PRESET = THEME_PRESETS[0];

const SCAN_KEYFRAMES = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes judex-optical-scan {
    0% { transform: translateY(-100%); opacity: 0.95; }
    85% { transform: translateY(0%); opacity: 0.95; }
    100% { transform: translateY(100%); opacity: 0; }
  }
  .judex-scan-beam {
    animation: judex-optical-scan 450ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
}
`;

function getDefectByKey(key: ShowcaseDefect['targetKey']) {
  const defect = SHOWCASE_DEFECTS.find((item) => item.targetKey === key);

  if (!defect) {
    throw new Error(`Missing defect definition for key: ${key}`);
  }

  return defect;
}

interface DefectFrameProps {
  defect: ShowcaseDefect;
  active: boolean;
  focused: boolean;
  onFocus?: (id: string) => void;
  badgeClassName?: string;
  children: ReactNode;
}

function DefectFrame({
  defect,
  active,
  focused,
  onFocus,
  badgeClassName,
  children,
}: DefectFrameProps) {
  const isVeto = defect.severity === 'veto';
  const borderColor = isVeto ? 'border-[#ea5444]' : 'border-[#e5a93c]';
  const tintColor = isVeto ? 'bg-[#ea5444]/12' : 'bg-[#e5a93c]/12';
  const badgeColor = isVeto ? 'bg-[#ea5444] text-[#0f1013]' : 'bg-[#e5a93c] text-[#0f1013]';

  return (
    <div className="relative min-w-0">
      {children}
      {active ? (
        <div
          data-testid={`defect-overlay-${defect.targetKey}`}
          data-focused={focused ? 'true' : 'false'}
          className={cn(
            'judex-motion-fade pointer-events-none absolute -inset-1 rounded-md border',
            borderColor,
            focused ? cn('z-20 border-2', tintColor) : 'z-10 opacity-90',
          )}
        >
          <button
            type="button"
            onClick={() => onFocus?.(defect.id)}
            aria-label={`Inspect finding #${defect.badgeNumber}: ${defect.id}`}
            className={cn(
              'pointer-events-auto absolute -top-3 right-1 inline-flex min-h-[24px] min-w-[24px] items-center justify-center rounded-md px-1.5 font-mono text-xs font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#f3f2ee]',
              badgeColor,
              badgeClassName,
            )}
          >
            #{defect.badgeNumber}
          </button>
        </div>
      ) : null}
    </div>
  );
}

interface ProbeSurfaceProps {
  id: string;
  label: string;
  enabled: boolean;
  pinnedId: string | null;
  hoveredId: string | null;
  onHover?: (id: string | null) => void;
  onPin?: (id: string) => void;
  className?: string;
  children: ReactNode;
}

function ProbeSurface({
  id,
  label,
  enabled,
  pinnedId,
  hoveredId,
  onHover,
  onPin,
  className,
  children,
}: ProbeSurfaceProps) {
  if (!enabled) {
    return <div className={className}>{children}</div>;
  }

  const isPinned = pinnedId === id;
  const isHovered = hoveredId === id && !isPinned;

  return (
    <div className={cn('relative min-w-0 rounded-md', className)}>
      {children}
      <button
        type="button"
        data-testid={`probe-target-${id}`}
        data-probe-target={id}
        data-pinned={isPinned ? 'true' : 'false'}
        aria-pressed={isPinned}
        aria-label={`Pin probe target: ${label}`}
        onMouseEnter={() => onHover?.(id)}
        onMouseLeave={() => onHover?.(null)}
        onFocus={() => onHover?.(id)}
        onBlur={() => onHover?.(null)}
        onClick={() => onPin?.(id)}
        className={cn(
          'judex-motion-fade absolute inset-0 z-10 cursor-crosshair rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea5444]',
          isPinned ? 'ring-2 ring-[#ea5444] ring-offset-1 ring-offset-transparent' : '',
          isHovered ? 'ring-1 ring-dashed ring-[#a0a3ad]' : '',
        )}
      />
      {isPinned ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 right-1 z-20 rounded-md bg-[#ea5444] px-1.5 font-mono text-xs font-semibold text-[#0f1013]"
        >
          PIN
        </span>
      ) : null}
    </div>
  );
}

export function MockCheckoutPage({
  mode,
  defectsVisible,
  focusedDefectId,
  onFocusDefect,
  scanning,
  pinnedProbeId,
  hoveredProbeId,
  onHoverProbe,
  onPinProbe,
  themePreset,
  comparingOriginal,
  fixedLayout,
}: MockCheckoutPageProps) {
  const activePreset = comparingOriginal ? DEFAULT_PRESET : themePreset;
  const showOverlays = defectsVisible && !fixedLayout && (mode === 'inquest' || mode === 'mcp');
  const probeEnabled = mode === 'probe';
  const showContrastDefect = !fixedLayout && mode !== 'theme';

  const overflowDefect = getDefectByKey('overflow');
  const occlusionDefect = getDefectByKey('occlusion');
  const clippingDefect = getDefectByKey('clipping');
  const contrastDefect = getDefectByKey('contrast');

  const scopedStyle: CSSProperties = {
    colorScheme: activePreset.id === 'editorial-paper' ? 'light' : 'dark',
    backgroundColor: 'var(--mc-bg)',
    color: 'var(--mc-ink)',
    ...(activePreset.cssVars as CSSProperties),
  };

  return (
    <div
      data-testid="mock-checkout-viewport"
      data-theme-preset={activePreset.id}
      data-comparing-original={comparingOriginal ? 'true' : 'false'}
      data-fixed={fixedLayout ? 'true' : 'false'}
      style={scopedStyle}
      className="relative min-w-0 overflow-hidden rounded-lg border border-hairline p-4 sm:p-5"
    >
      <style>{SCAN_KEYFRAMES}</style>

      {scanning ? (
        <div
          aria-hidden="true"
          data-testid="inquest-scan-line"
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        >
          <div className="judex-scan-beam h-full w-full border-b-2 border-[#ea5444]" />
        </div>
      ) : null}

      <div
        className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b pb-3"
        style={{ borderColor: 'var(--mc-border)' }}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs"
            style={{ backgroundColor: 'var(--mc-accent)' }}
          />
          <span className="font-mono text-xs font-medium tracking-wider whitespace-nowrap uppercase">
            Meridian Store
          </span>
        </div>
        <span className="font-mono text-xs whitespace-nowrap" style={{ color: 'var(--mc-muted)' }}>
          Shipping · Payment · Review
        </span>
      </div>

      <div
        className="grid min-w-0 grid-cols-1 gap-4 rounded-lg border p-4 md:grid-cols-[minmax(0,1fr)_220px]"
        style={{
          backgroundColor: 'var(--mc-surface)',
          borderColor: 'var(--mc-border)',
        }}
      >
        <div className="flex min-w-0 flex-col gap-3.5">
          <ProbeSurface
            id="probe-heading"
            label="Checkout heading"
            enabled={probeEnabled}
            pinnedId={pinnedProbeId}
            hoveredId={hoveredProbeId}
            onHover={onHoverProbe}
            onPin={onPinProbe}
          >
            <h3 className="checkout-title text-xl font-semibold tracking-tight">
              Complete your order
            </h3>
            <p className="mt-1 text-xs" style={{ color: 'var(--mc-muted)' }}>
              Workspace seat renewal for Studio Team
            </p>
          </ProbeSurface>

          <ProbeSurface
            id="probe-email"
            label="Billing email field"
            enabled={probeEnabled}
            pinnedId={pinnedProbeId}
            hoveredId={hoveredProbeId}
            onHover={onHoverProbe}
            onPin={onPinProbe}
          >
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium" style={{ color: 'var(--mc-muted)' }}>
                Billing email
              </span>
              <div
                className="flex min-h-[44px] items-center rounded-md border px-3 font-mono text-xs"
                style={{
                  backgroundColor: 'var(--mc-elevated)',
                  borderColor: 'var(--mc-border)',
                  color: 'var(--mc-ink)',
                }}
              >
                billing@studio.example
              </div>
            </div>
          </ProbeSurface>

          <DefectFrame
            defect={clippingDefect}
            active={showOverlays}
            focused={focusedDefectId === clippingDefect.id}
            onFocus={onFocusDefect}
          >
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium" style={{ color: 'var(--mc-muted)' }}>
                Applied coupon
              </span>
              <div
                className={cn(
                  'promo-code-chip rounded-md border px-2.5 py-1.5 font-mono text-xs',
                  fixedLayout
                    ? 'max-w-full break-words'
                    : 'max-w-[168px] overflow-hidden whitespace-nowrap',
                )}
                style={{
                  backgroundColor: 'var(--mc-elevated)',
                  borderColor: 'var(--mc-border)',
                  color: 'var(--mc-ink)',
                }}
              >
                SPRING-LAUNCH-2026-EARLYBIRD
              </div>
            </div>
          </DefectFrame>

          <DefectFrame
            defect={contrastDefect}
            active={showOverlays}
            focused={focusedDefectId === contrastDefect.id}
            onFocus={onFocusDefect}
          >
            <ProbeSurface
              id="probe-tax-note"
              label="VAT billing notice"
              enabled={probeEnabled}
              pinnedId={pinnedProbeId}
              hoveredId={hoveredProbeId}
              onHover={onHoverProbe}
              onPin={onPinProbe}
            >
              <p
                className="tax-billing-note text-xs leading-relaxed"
                style={{
                  color: showContrastDefect ? '#5C606B' : 'var(--mc-muted)',
                }}
              >
                Billed annually · VAT calculated from billing address
              </p>
            </ProbeSurface>
          </DefectFrame>

          <DefectFrame
            defect={occlusionDefect}
            active={showOverlays}
            focused={focusedDefectId === occlusionDefect.id}
            onFocus={onFocusDefect}
            badgeClassName="right-2"
          >
            <div className="relative pt-1">
              <ProbeSurface
                id="probe-cta"
                label="Complete Purchase CTA"
                enabled={probeEnabled}
                pinnedId={pinnedProbeId}
                hoveredId={hoveredProbeId}
                onHover={onHoverProbe}
                onPin={onPinProbe}
              >
                <span
                  className="checkout-cta inline-flex min-h-[44px] w-full items-center justify-center rounded-md px-5 text-sm font-semibold sm:w-auto"
                  style={{
                    backgroundColor: 'var(--mc-accent)',
                    color: 'var(--mc-accent-ink)',
                  }}
                >
                  Complete Purchase · $240
                </span>
              </ProbeSurface>

              <div
                className={cn(
                  'support-toast rounded-md border px-2.5 py-1.5 font-mono text-xs',
                  fixedLayout
                    ? 'mt-2 inline-flex items-center gap-1.5'
                    : 'pointer-events-none absolute right-0 -bottom-2.5 z-10 inline-flex items-center gap-1.5',
                )}
                style={{
                  backgroundColor: 'var(--mc-elevated)',
                  borderColor: 'var(--mc-border)',
                  color: 'var(--mc-ink)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--mc-muted)' }}
                />
                <span>Support online</span>
              </div>
            </div>
          </DefectFrame>
        </div>

        <DefectFrame
          defect={overflowDefect}
          active={showOverlays}
          focused={focusedDefectId === overflowDefect.id}
          onFocus={onFocusDefect}
        >
          <ProbeSurface
            id="probe-summary"
            label="Order summary card"
            enabled={probeEnabled}
            pinnedId={pinnedProbeId}
            hoveredId={hoveredProbeId}
            onHover={onHoverProbe}
            onPin={onPinProbe}
            className="h-full"
          >
            <div
              className="order-summary flex h-full min-w-0 flex-col justify-between gap-4 rounded-lg border p-4"
              style={{
                backgroundColor: 'var(--mc-elevated)',
                borderColor: 'var(--mc-border)',
              }}
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 text-xs font-medium">
                  <span>Order summary</span>
                  <span className="font-mono tabular-nums" style={{ color: 'var(--mc-muted)' }}>
                    2 seats
                  </span>
                </div>

                <div
                  className={cn(
                    'sku-badge rounded-md border px-2 py-1 font-mono text-xs whitespace-nowrap',
                    fixedLayout ? 'max-w-full truncate' : 'w-max translate-x-7',
                  )}
                  style={{
                    backgroundColor: 'var(--mc-surface)',
                    borderColor: 'var(--mc-border)',
                    color: 'var(--mc-muted)',
                  }}
                >
                  SKU-PRO-ANNUAL-2026-USD
                </div>

                <div className="mt-1 flex flex-col gap-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span style={{ color: 'var(--mc-muted)' }}>Seat × 2</span>
                    <span className="font-mono tabular-nums">$240.00</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span style={{ color: 'var(--mc-muted)' }}>Estimated tax</span>
                    <span className="font-mono tabular-nums">$0.00</span>
                  </div>
                </div>
              </div>

              <div
                className="flex items-baseline justify-between gap-2 border-t pt-3"
                style={{ borderColor: 'var(--mc-border)' }}
              >
                <span className="text-xs font-medium">Total</span>
                <span className="font-mono text-sm font-semibold tabular-nums">$240.00</span>
              </div>
            </div>
          </ProbeSurface>
        </DefectFrame>
      </div>
    </div>
  );
}
