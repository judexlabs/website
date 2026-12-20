import { Button as BaseButton } from '@base-ui/react/button';
import type { ComponentPropsWithoutRef } from 'react';
import { mergeBaseClassName } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'vermilion';

export type ButtonSize = 'sm' | 'md';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-canvas hover:opacity-90',
  secondary:
    'border border-hairline-strong bg-surface-elevated text-ink hover:border-ink/40 hover:opacity-95',
  ghost: 'text-ink-muted hover:bg-surface-elevated hover:text-ink',
  vermilion: 'bg-vermilion text-canvas hover:opacity-90',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-3.5 text-xs',
  md: 'min-h-[44px] px-5 text-sm',
};

const BASE_CLASSES =
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm font-medium whitespace-nowrap transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50';

export interface ButtonProps extends Omit<
  ComponentPropsWithoutRef<typeof BaseButton>,
  'className'
> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: ComponentPropsWithoutRef<typeof BaseButton>['className'];
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      type={type}
      className={mergeBaseClassName(
        `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]}`,
        className,
      )}
      {...props}
    />
  );
}
