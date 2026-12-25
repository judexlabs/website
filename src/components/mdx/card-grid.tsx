import type { ReactNode } from 'react';

export interface CardGridProps {
  readonly children?: ReactNode;
}

export function CardGrid({ children }: CardGridProps) {
  return <div className="my-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">{children}</div>;
}
