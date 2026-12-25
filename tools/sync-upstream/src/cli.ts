import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { SourceId } from './manifest-types.ts';
import { resolveGithubManifestUrl, syncSourceFromData, verifyDataDir } from './sync.ts';

interface CliArgs {
  source?: SourceId;
  fromFile?: string;
  repo?: string;
  tag?: string;
  asset?: string;
  dataDir: string;
  syncedAt: string;
  sha256?: string;
  allowDowngrade: boolean;
  check: boolean;
}

const VALID_SOURCES = new Set<SourceId>(['inquest-mcp', 'inquest-extension', 'remand']);

function parseArgs(argv: readonly string[]) {
  const args: CliArgs = {
    dataDir: path.resolve(import.meta.dirname, '../../../src/data/upstream'),
    syncedAt: new Date().toISOString().slice(0, 10),
    allowDowngrade: false,
    check: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    const next = argv[index + 1];

    if (flag === '--allow-downgrade') {
      args.allowDowngrade = true;
    } else if (flag === '--check') {
      args.check = true;
    } else if (flag === '--source' && next) {
      if (!VALID_SOURCES.has(next as SourceId)) {
        throw new Error(`Invalid --source value: "${next}"`);
      }

      args.source = next as SourceId;

      index += 1;
    } else if (flag === '--from-file' && next) {
      args.fromFile = next;

      index += 1;
    } else if (flag === '--repo' && next) {
      args.repo = next;

      index += 1;
    } else if (flag === '--tag' && next) {
      args.tag = next;

      index += 1;
    } else if (flag === '--asset' && next) {
      args.asset = next;

      index += 1;
    } else if (flag === '--data-dir' && next) {
      args.dataDir = path.resolve(next);

      index += 1;
    } else if (flag === '--synced-at' && next) {
      args.syncedAt = next;

      index += 1;
    } else if (flag === '--sha256' && next) {
      args.sha256 = next;

      index += 1;
    } else {
      throw new Error(`Unknown or incomplete flag: "${String(flag)}"`);
    }
  }

  return args;
}

async function run() {
  const args = parseArgs(process.argv.slice(2));

  if (args.check && !args.source) {
    verifyDataDir(args.dataDir);

    process.stdout.write(`Verified upstream snapshots in ${args.dataDir}\n`);

    return;
  }

  if (!args.source) {
    throw new Error('Missing required --source flag');
  }

  let rawManifest: string;

  if (args.fromFile) {
    rawManifest = readFileSync(args.fromFile, 'utf8');
  } else if (args.repo && args.tag && args.asset) {
    const url = resolveGithubManifestUrl(args.repo, args.tag, args.asset);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Failed to fetch manifest (${response.status}): ${url}`);
    }

    rawManifest = await response.text();
  } else {
    throw new Error('Provide either --from-file <path> or --repo <r> --tag <t> --asset <a>');
  }

  const result = syncSourceFromData({
    dataDir: args.dataDir,
    sourceId: args.source,
    rawManifest,
    syncedAt: args.syncedAt,
    expectedSha256: args.sha256,
    allowDowngrade: args.allowDowngrade,
    checkOnly: args.check,
  });

  process.stdout.write(
    `${args.check ? 'Checked' : 'Synced'} ${result.sourceId}@${result.version} (${result.sha256})\n`,
  );
}

run().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);

  process.stderr.write(`sync-upstream error: ${message}\n`);

  process.exitCode = 1;
});
