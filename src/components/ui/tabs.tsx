import { Tabs as HamurTabs } from '@hamur/ui-react/tabs';
import type { ComponentPropsWithoutRef } from 'react';
import { mergeBaseClassName } from '@/lib/utils';

export function Tabs({ className, ...props }: ComponentPropsWithoutRef<typeof HamurTabs.Root>) {
  return <HamurTabs.Root className={mergeBaseClassName('w-full min-w-0', className)} {...props} />;
}

export function TabsList({
  className,
  activateOnFocus = true,
  ...props
}: ComponentPropsWithoutRef<typeof HamurTabs.List>) {
  return (
    <HamurTabs.List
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
}: ComponentPropsWithoutRef<typeof HamurTabs.Tab>) {
  return (
    <HamurTabs.Tab
      className={mergeBaseClassName(
        "judex-motion-color relative inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center px-3.5 text-sm font-medium whitespace-nowrap text-ink-muted after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-0 after:border-b-2 after:border-transparent after:content-[''] hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent data-[active]:text-ink data-[active]:after:border-accent disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof HamurTabs.Panel>) {
  return (
    <HamurTabs.Panel
      className={mergeBaseClassName(
        'min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        className,
      )}
      {...props}
    />
  );
}
