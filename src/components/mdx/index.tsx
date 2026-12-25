import type { MDXComponents } from 'mdx/types';
import type { ComponentPropsWithoutRef } from 'react';
import { Aside } from './aside';
import { Badge } from './badge';
import { Card } from './card';
import { CardGrid } from './card-grid';
import { CodeBlock } from './code-block';
import { ProductVersion } from './product-version';
import { RuleIndexTable } from './rule-index-table';
import { Steps } from './steps';
import { TabItem, Tabs } from './tabs';
import { UpstreamCount } from './upstream-count';

function ResponsiveTable({ className, ...props }: ComponentPropsWithoutRef<'table'>) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Table"
      className="my-5 overflow-x-auto rounded-xl border border-border bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <table className={className ? `my-0 ${className}` : 'my-0'} {...props} />
    </div>
  );
}

export const MDX_COMPONENTS: MDXComponents = {
  Aside,
  Badge,
  Card,
  CardGrid,
  Steps,
  Tabs,
  TabItem,
  ProductVersion,
  UpstreamCount,
  RuleIndexTable,
  pre: CodeBlock,
  table: ResponsiveTable,
};
