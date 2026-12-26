import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const distDir = path.join(repoRoot, 'dist/client');

export const CONTRACTS = {
  repoRoot,
  distDir,
  selfFile: path.resolve(fileURLToPath(import.meta.url)),
  locales: [
    { id: 'en', prefix: '', htmlLang: 'en', docsHubTitle: 'Judex Labs Docs' },
    { id: 'zh-cn', prefix: 'zh-cn', htmlLang: 'zh-CN', docsHubTitle: 'Judex Labs 文档目录' },
  ] as const,
  sharedRootEndpoints: new Set(['/llms.txt', '/llms-full.txt', '/ecosystem.json']),
  forbiddenPatterns: [
    'href="#"',
    'javascript:void(0)',
    'docs.judexlabs.com',
    'github.com/judexlabs/docs',
    'litingyes/judex',
    'judexlabs/inquest-private',
    'inquest-private',
    'curia.judexlabs.com',
    '.github-private',
    'github.com/judexlabs/inquest-mcp',
    'raw.githubusercontent.com/judexlabs/inquest-mcp',
    'browser-extension-mcp/blob/main/',
    'inquest-mcp/blob/main/',
    'inquest/blob/main/',
    '/Users/',
    '/home/',
    'file:../',
    'apps/extension',
    'packages/core',
    '@judexlabs/core',
    '@judexlabs/inquest-core',
    '@judexlabs/inquest-extension',
    'normalizeThemePatch',
    'wcag-guard',
    'animate-pulse',
    'optical-crosshair',
    'docs/superpowers/',
    '@hamur/',
  ],
  textExtensions: new Set([
    '.html',
    '.mdx',
    '.md',
    '.txt',
    '.xml',
    '.js',
    '.mjs',
    '.ts',
    '.tsx',
    '.jsx',
    '.css',
    '.svg',
    '.json',
    '.jsonc',
  ]),
} as const;

export function readRepoFile(relativePath: string) {
  return fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');
}

export function readDistFile(relativePath: string) {
  return fs.readFileSync(path.join(distDir, relativePath), 'utf8');
}

export function readRouteHtml(route: string) {
  const clean = route.replace(/^\/+|\/+$/g, '');

  if (clean === '') {
    return readDistFile('index.html');
  }

  if (clean === '404') {
    return readDistFile('404.html');
  }

  return readDistFile(path.join(clean, 'index.html'));
}

export function walkFiles(dir: string, excludedFiles?: Set<string>): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }

  const results: string[] = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (
        entry.name === '.superpowers' ||
        entry.name === '.worktrees' ||
        entry.name === 'node_modules'
      ) {
        continue;
      }

      results.push(...walkFiles(fullPath, excludedFiles));
      continue;
    }

    if (excludedFiles?.has(path.resolve(fullPath))) {
      continue;
    }

    results.push(fullPath);
  }

  return results;
}
