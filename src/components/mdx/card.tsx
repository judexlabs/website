import {
  BookOpenIcon,
  CircleCheckIcon,
  FileTextIcon,
  LaptopIcon,
  PuzzleIcon,
  RocketIcon,
  SearchIcon,
  SettingsIcon,
  SunIcon,
  TriangleAlertIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Card as UiCard, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const CARD_ICONS = [
  'rocket',
  'open-book',
  'puzzle',
  'setting',
  'warning',
  'approve-check',
  'magnifier',
  'laptop',
  'document',
  'sun',
] as const;

export type CardIcon = (typeof CARD_ICONS)[number];

export interface CardProps {
  readonly title: string;
  readonly icon?: CardIcon;
  readonly children?: ReactNode;
}

const VALID_CARD_ICONS = new Set<string>(CARD_ICONS);

function renderCardIcon(icon: CardIcon) {
  switch (icon) {
    case 'rocket':
      return <RocketIcon className="size-4" aria-hidden="true" />;
    case 'open-book':
      return <BookOpenIcon className="size-4" aria-hidden="true" />;
    case 'puzzle':
      return <PuzzleIcon className="size-4" aria-hidden="true" />;
    case 'setting':
      return <SettingsIcon className="size-4" aria-hidden="true" />;
    case 'warning':
      return <TriangleAlertIcon className="size-4" aria-hidden="true" />;
    case 'approve-check':
      return <CircleCheckIcon className="size-4" aria-hidden="true" />;
    case 'magnifier':
      return <SearchIcon className="size-4" aria-hidden="true" />;
    case 'laptop':
      return <LaptopIcon className="size-4" aria-hidden="true" />;
    case 'document':
      return <FileTextIcon className="size-4" aria-hidden="true" />;
    case 'sun':
      return <SunIcon className="size-4" aria-hidden="true" />;
  }
}

export function Card({ title, icon, children }: CardProps) {
  const hasValidIcon = icon !== undefined && VALID_CARD_ICONS.has(icon);

  return (
    <UiCard className="h-full gap-3 border border-border bg-card py-5 ring-0">
      <CardHeader className="flex flex-row items-center gap-2.5 px-5 py-0">
        {hasValidIcon && (
          <span
            data-card-icon={icon}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-foreground"
            aria-hidden="true"
          >
            {renderCardIcon(icon)}
          </span>
        )}
        <CardTitle className="min-w-0">
          <h3 className="m-0 border-0 p-0 text-base leading-snug font-semibold tracking-[-0.015em] text-foreground">
            {title}
          </h3>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5 text-[0.9375rem] leading-[1.6] text-muted-foreground [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:mb-3">
        {children}
      </CardContent>
    </UiCard>
  );
}
