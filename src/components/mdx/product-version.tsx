import { resolveProductVersion } from '@/lib/upstream-markdown';

export interface ProductVersionProps {
  readonly product: 'inquest' | 'remand';
  readonly artifact?: 'extension' | 'liveChrome' | 'mcp' | 'protocol' | 'cli' | 'lint';
}

export function ProductVersion({ product, artifact }: ProductVersionProps) {
  const version = resolveProductVersion(product, artifact);

  return <span className="tabular-nums">{version}</span>;
}
