import { cn } from 'cn';

export { cn };

export function mergeBaseClassName<TState>(
  baseClasses: string,
  className?: string | ((state: TState) => string | undefined),
) {
  if (typeof className === 'function') {
    return (state: TState) => cn(baseClasses, className(state));
  }

  return cn(baseClasses, className);
}
