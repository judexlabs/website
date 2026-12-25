import { useLiveVersions } from '@/components/shell/versions-provider';
import { resolveProductVersion } from '@/lib/upstream-markdown';

export interface ProductVersionProps {
  readonly product: 'inquest' | 'remand';
  readonly artifact?: 'extension' | 'liveChrome' | 'mcp' | 'protocol' | 'cli' | 'lint';
}

export function ProductVersion({ product, artifact }: ProductVersionProps) {
  const versions = useLiveVersions();
  const version = resolveProductVersion(product, artifact, versions);

  return <span className="tabular-nums">{version}</span>;
}
