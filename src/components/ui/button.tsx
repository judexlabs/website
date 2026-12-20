import { Button as HamurButton } from '@hamur/ui-react/button';
import type { ComponentPropsWithoutRef } from 'react';
import { mergeBaseClassName } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'vermilion';

export type ButtonSize = 'sm' | 'md';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-canvas hover:opacity-90',
  secondary: 'border border-hairline-strong bg-surface/60 text-ink hover:bg-surface-elevated',
  ghost: 'text-ink-muted hover:bg-surface-elevated hover:text-ink',
  vermilion: 'bg-accent-solid text-canvas hover:opacity-90',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-3.5 text-xs',
  md: 'min-h-[44px] px-5 text-sm',
};

const BASE_CLASSES =
  'judex-motion-color inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50';

export interface ButtonProps extends Omit<
  ComponentPropsWithoutRef<typeof HamurButton>,
  'className'
> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: ComponentPropsWithoutRef<typeof HamurButton>['className'];
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <HamurButton
      type={type}
      className={mergeBaseClassName(
        `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]}`,
        className,
      )}
      {...props}
    />
  );
}
