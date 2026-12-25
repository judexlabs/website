import { isValidElement, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { CopyButton } from '@/components/shell/copy-button';
import { cn } from '@/lib/utils';

export interface CodeBlockProps extends ComponentPropsWithoutRef<'pre'> {
  readonly 'data-title'?: string;
  readonly 'data-lang'?: string;
}

function extractTextContent(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map((item) => extractTextContent(item)).join('');
  }

  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractTextContent(node.props.children);
  }

  return '';
}

export function CodeBlock({
  className,
  children,
  'data-title': title,
  'data-lang': lang,
  ...props
}: CodeBlockProps) {
  const codeText = extractTextContent(children).replace(/\n$/, '');
  const headerLabel = title ?? (lang && lang !== 'text' ? lang : undefined);
  const regionLabel = headerLabel ?? 'Code block';

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/40 px-3 py-1.5">
        <span className="min-w-0 truncate font-mono text-xs text-muted-foreground">
          {headerLabel ?? 'text'}
        </span>
        <CopyButton text={codeText} size="xs" variant="ghost" />
      </div>
      <pre
        tabIndex={0}
        role="region"
        aria-label={regionLabel}
        data-title={title}
        data-lang={lang}
        className={cn(
          'm-0 overflow-x-auto bg-card p-3.5 font-mono text-[0.8125rem] leading-relaxed text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&>code]:block [&>code]:bg-transparent [&>code]:p-0',
          className,
        )}
        {...props}
      >
        {children}
      </pre>
    </div>
  );
}
