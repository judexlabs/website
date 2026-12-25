import type { ReactNode } from 'react';

const MARK_SEGMENT_PATTERN = /(<mark>[\s\S]*?<\/mark>)/gi;
const MARK_WRAPPER_PATTERN = /^<mark>([\s\S]*?)<\/mark>$/i;
const HTML_TAG_PATTERN = /<[^>]*>/g;

export function normalizePagefindUrl(rawUrl: string): string {
  const hashIndex = rawUrl.indexOf('#');
  const hash = hashIndex >= 0 ? rawUrl.slice(hashIndex) : '';
  const pathPart = hashIndex >= 0 ? rawUrl.slice(0, hashIndex) : rawUrl;
  const withLeadingSlash = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  const withoutHtml = withLeadingSlash.replace(/\/index\.html$/i, '').replace(/\.html$/i, '');
  const trimmed = withoutHtml.replace(/\/+$/, '');
  const normalizedPath = trimmed === '' ? '/' : trimmed;

  return `${normalizedPath}${hash}`;
}

function decodeBasicEntities(value: string): string {
  return value
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&');
}

function stripTags(value: string): string {
  return decodeBasicEntities(value.replace(HTML_TAG_PATTERN, ''));
}

export function renderPagefindExcerpt(excerpt: string): ReactNode[] {
  const segments = excerpt.split(MARK_SEGMENT_PATTERN);
  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const segment of segments) {
    if (segment.length === 0) {
      continue;
    }

    const markMatch = segment.match(MARK_WRAPPER_PATTERN);

    if (markMatch !== null) {
      const text = stripTags(markMatch[1] ?? '');

      if (text.length > 0) {
        nodes.push(
          <mark key={`m-${cursor}`} className="rounded bg-muted px-0.5 font-medium text-foreground">
            {text}
          </mark>,
        );
      }
    } else {
      const text = stripTags(segment);

      if (text.length > 0) {
        nodes.push(<span key={`t-${cursor}`}>{text}</span>);
      }
    }

    cursor += 1;
  }

  return nodes;
}
