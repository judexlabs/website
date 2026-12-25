import { Badge as UiBadge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'note' | 'tip' | 'caution' | 'danger' | 'default';

export interface BadgeProps {
  readonly text: string;
  readonly variant?: BadgeVariant;
  readonly className?: string;
}

const BADGE_STYLE_CLASSES: Record<BadgeVariant, string> = {
  default: 'border-border bg-muted/60 text-muted-foreground',
  note: 'border-border bg-secondary text-secondary-foreground',
  tip: 'border-emerald-700/35 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-400/10 dark:text-emerald-300',
  caution:
    'border-amber-700/35 bg-amber-500/10 text-amber-800 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-300',
  danger: 'border-destructive/35 bg-destructive/10 text-destructive dark:bg-destructive/20',
};

export function Badge({ text, variant = 'default', className }: BadgeProps) {
  const uiVariant =
    variant === 'danger' ? 'destructive' : variant === 'note' ? 'secondary' : 'outline';

  return (
    <UiBadge
      variant={uiVariant}
      data-badge-variant={variant}
      className={cn(
        'h-auto min-h-[1.375rem] border px-2 py-0.5 align-middle font-mono text-[0.6875rem] font-semibold tracking-[0.015em] whitespace-nowrap',
        BADGE_STYLE_CLASSES[variant],
        className,
      )}
    >
      {text}
    </UiBadge>
  );
}
