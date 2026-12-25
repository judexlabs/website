import type { ReactNode } from 'react';

export interface StepsProps {
  readonly children?: ReactNode;
}

export function Steps({ children }: StepsProps) {
  return <div className="judex-steps">{children}</div>;
}
