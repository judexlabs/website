import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import type { ComponentPropsWithoutRef } from 'react';
import { mergeBaseClassName } from '@/lib/utils';

export function Tabs({ className, ...props }: ComponentPropsWithoutRef<typeof BaseTabs.Root>) {
  return <BaseTabs.Root className={mergeBaseClassName('w-full min-w-0', className)} {...props} />;
}

export function TabsList({
  className,
  activateOnFocus = true,
  ...props
}: ComponentPropsWithoutRef<typeof BaseTabs.List>) {
  return (
    <BaseTabs.List
      activateOnFocus={activateOnFocus}
      className={mergeBaseClassName(
        'flex w-full flex-nowrap items-stretch gap-1 overflow-x-auto border-b border-hairline',
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof BaseTabs.Tab>) {
  return (
    <BaseTabs.Tab
      className={mergeBaseClassName(
        "relative inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center px-3.5 text-sm font-medium whitespace-nowrap text-ink-muted after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-0 after:border-b-2 after:border-transparent after:content-[''] hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink data-[active]:text-ink data-[active]:after:border-vermilion disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof BaseTabs.Panel>) {
  return (
    <BaseTabs.Panel
      className={mergeBaseClassName(
        'min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
        className,
      )}
      {...props}
    />
  );
}
