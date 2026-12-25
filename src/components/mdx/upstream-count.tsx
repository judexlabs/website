import { resolveUpstreamCount } from '@/lib/upstream-markdown';

export interface UpstreamCountProps {
  readonly source: 'inquest-mcp' | 'remand';
  readonly metric:
    | 'rules'
    | 'seoGeoChecks'
    | 'mcpTools'
    | 'errorCodes'
    | 'remandBuiltInRules'
    | 'remandLintRules';
}

export function UpstreamCount({ source, metric }: UpstreamCountProps) {
  const count = resolveUpstreamCount(source, metric);

  return <span className="tabular-nums">{count}</span>;
}
