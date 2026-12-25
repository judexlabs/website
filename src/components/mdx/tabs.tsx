import type { ReactNode } from 'react';
import { Tabs as UiTabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export interface TabDefinition {
  readonly value: string;
  readonly label: string;
}

export interface TabsProps {
  readonly items: readonly TabDefinition[];
  readonly defaultValue?: string;
  readonly children?: ReactNode;
}

export interface TabItemProps {
  readonly value: string;
  readonly children?: ReactNode;
}

export function Tabs({ items, defaultValue, children }: TabsProps) {
  const initialValue = defaultValue ?? items[0]?.value ?? '';

  return (
    <UiTabs defaultValue={initialValue} className="my-6 min-w-0 gap-3">
      <TabsList className="min-h-8 max-w-full flex-wrap justify-start gap-1 group-data-horizontal/tabs:h-auto">
        {items.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            className="h-7 px-2.5 text-xs sm:text-sm"
          >
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
      <div className="min-w-0">{children}</div>
    </UiTabs>
  );
}

export function TabItem({ value, children }: TabItemProps) {
  return (
    <TabsContent
      value={value}
      keepMounted
      className="min-w-0 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
    >
      {children}
    </TabsContent>
  );
}
