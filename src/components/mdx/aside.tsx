import { InfoIcon, LightbulbIcon, OctagonAlertIcon, TriangleAlertIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

export type AsideType = 'note' | 'tip' | 'caution' | 'danger';

export interface AsideProps {
  readonly type?: AsideType;
  readonly title?: string;
  readonly children?: ReactNode;
  readonly className?: string;
}

const DEFAULT_TITLES: Record<AsideType, string> = {
  note: 'Note',
  tip: 'Tip',
  caution: 'Caution',
  danger: 'Danger',
};

const ASIDE_TONE_CLASSES: Record<AsideType, string> = {
  note: 'border-border border-l-foreground/70 bg-muted/40 text-foreground [&_[data-slot=alert-title]]:text-foreground',
  tip: 'border-emerald-700/35 border-l-emerald-700 bg-emerald-500/5 text-foreground [&_[data-slot=alert-title]]:text-emerald-800 [&>svg]:text-emerald-700 dark:border-emerald-400/30 dark:border-l-emerald-400 dark:bg-emerald-400/10 dark:[&_[data-slot=alert-title]]:text-emerald-300 dark:[&>svg]:text-emerald-300',
  caution:
    'border-amber-700/35 border-l-amber-700 bg-amber-500/5 text-foreground [&_[data-slot=alert-title]]:text-amber-800 [&>svg]:text-amber-700 dark:border-amber-400/30 dark:border-l-amber-400 dark:bg-amber-400/10 dark:[&_[data-slot=alert-title]]:text-amber-300 dark:[&>svg]:text-amber-300',
  danger:
    'border-destructive/40 border-l-destructive bg-destructive/5 text-foreground [&_[data-slot=alert-title]]:text-destructive [&>svg]:text-destructive dark:border-destructive/50 dark:bg-destructive/10',
};

function renderAsideIcon(type: AsideType) {
  switch (type) {
    case 'tip':
      return <LightbulbIcon aria-hidden="true" />;
    case 'caution':
      return <TriangleAlertIcon aria-hidden="true" />;
    case 'danger':
      return <OctagonAlertIcon aria-hidden="true" />;
    case 'note':
      return <InfoIcon aria-hidden="true" />;
  }
}

export function Aside({ type = 'note', title, children, className }: AsideProps) {
  const resolvedTitle = title ?? DEFAULT_TITLES[type];

  return (
    <Alert
      role="note"
      aria-label={resolvedTitle}
      data-aside-type={type}
      className={cn(
        'my-5 gap-1.5 border-l-[3px] px-4 py-3.5 text-[0.9375rem] leading-relaxed',
        ASIDE_TONE_CLASSES[type],
        className,
      )}
    >
      {renderAsideIcon(type)}
      <AlertTitle className="text-sm font-semibold text-balance">{resolvedTitle}</AlertTitle>
      <AlertDescription className="text-[0.9375rem] leading-relaxed text-foreground [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_ol]:mb-2 [&_p]:mb-2 [&_ul]:mb-2">
        {children}
      </AlertDescription>
    </Alert>
  );
}
