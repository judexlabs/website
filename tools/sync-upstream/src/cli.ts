import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { SourceId } from './schema-types.ts';
import { SOURCE_IDS } from './schema.ts';
import {
  pollPublicReleases,
  resolveGithubManifestUrl,
  syncFromEvent,
  syncSourceFromData,
  verifyDataDir,
} from './sync.ts';

type PublicSourceFilter = 'all' | 'inquest-mcp' | 'remand';

interface CliArgs {
  mode?: 'verify' | 'ingest' | 'poll-public';
  source?: SourceId | 'all';
  fromFile?: string;
  fromEvent?: string;
  repo?: string;
  tag?: string;
  asset?: string;
  dataDir: string;
  sha256?: string;
  allowDowngrade: boolean;
  check: boolean;
}

const VALID_SOURCES = new Set<string>(SOURCE_IDS);
const VALID_PUBLIC_FILTERS = new Set<string>(['all', 'inquest-mcp', 'remand']);

function setMode(args: CliArgs, next: NonNullable<CliArgs['mode']>) {
  if (args.mode !== undefined && args.mode !== next) {
    throw new Error('Specify only one mode: --verify, --ingest, or --poll-public');
  }

  args.mode = next;
}

function requireValue(argv: readonly string[], index: number, flag: string) {
  const value = argv[index + 1];

  if (!value) {
    throw new Error(`${flag} requires a value`);
  }

  return value;
}

function parseArgs(argv: readonly string[]) {
  const args: CliArgs = {
    dataDir: path.resolve(import.meta.dirname, '../../../src/data/upstream'),
    allowDowngrade: false,
    check: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];

    if (flag === '--verify') {
      setMode(args, 'verify');
    } else if (flag === '--ingest') {
      setMode(args, 'ingest');
    } else if (flag === '--poll-public') {
      setMode(args, 'poll-public');
    } else if (flag === '--allow-downgrade') {
      args.allowDowngrade = true;
    } else if (flag === '--check') {
      args.check = true;
    } else if (flag === '--source') {
      const value = requireValue(argv, index, flag);

      if (!VALID_SOURCES.has(value) && value !== 'all') {
        throw new Error(`Invalid --source value: "${value}"`);
      }

      args.source = value as SourceId | 'all';
      index += 1;
    } else if (flag === '--from-file') {
      setMode(args, 'ingest');
      args.fromFile = path.resolve(requireValue(argv, index, flag));
      index += 1;
    } else if (flag === '--from-event') {
      setMode(args, 'ingest');
      args.fromEvent = path.resolve(requireValue(argv, index, flag));
      index += 1;
    } else if (flag === '--repo') {
      setMode(args, 'ingest');
      args.repo = requireValue(argv, index, flag);
      index += 1;
    } else if (flag === '--tag') {
      setMode(args, 'ingest');
      args.tag = requireValue(argv, index, flag);
      index += 1;
    } else if (flag === '--asset') {
      setMode(args, 'ingest');
      args.asset = requireValue(argv, index, flag);
      index += 1;
    } else if (flag === '--data-dir') {
      args.dataDir = path.resolve(requireValue(argv, index, flag));
      index += 1;
    } else if (flag === '--sha256') {
      args.sha256 = requireValue(argv, index, flag);
      index += 1;
    } else {
      throw new Error(`Unknown or incomplete flag: "${String(flag)}"`);
    }
  }

  return args;
}

async function run() {
  const args = parseArgs(process.argv.slice(2));

  if (args.mode === 'verify' || (args.mode === undefined && args.check && !args.source)) {
    verifyDataDir(args.dataDir);
    process.stdout.write(`Verified upstream snapshots in ${args.dataDir}\n`);

    return;
  }

  if (args.mode === 'poll-public') {
    const sourceFilter = args.source ?? 'all';

    if (!VALID_PUBLIC_FILTERS.has(sourceFilter)) {
      throw new Error(`Invalid --source for --poll-public: "${sourceFilter}"`);
    }

    const result = await pollPublicReleases({
      dataDir: args.dataDir,
      sourceFilter: sourceFilter as PublicSourceFilter,
      allowDowngrade: args.allowDowngrade,
    });

    process.stdout.write(`${JSON.stringify(result)}\n`);

    return;
  }

  if (args.mode === 'ingest' && args.fromEvent) {
    const rawEvent = readFileSync(args.fromEvent, 'utf8');

    const result = await syncFromEvent({
      dataDir: args.dataDir,
      payload: JSON.parse(rawEvent) as unknown,
      allowDowngrade: args.allowDowngrade,
    });

    process.stdout.write(`${JSON.stringify(result)}\n`);

    return;
  }

  if (!args.source || args.source === 'all') {
    throw new Error(
      'Usage: node tools/sync-upstream/src/cli.ts (--verify | --ingest (--from-event <path> | --source <id> (--from-file <path> | --repo <r> --tag <t> --asset <a>)) | --poll-public [--source <all|inquest-mcp|remand>]) [--data-dir <dir>] [--allow-downgrade]',
    );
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
    throw new Error('Provide --from-event <path>, --from-file <path>, or --repo/--tag/--asset');
  }

  const result = syncSourceFromData({
    dataDir: args.dataDir,
    sourceId: args.source,
    rawManifest,
    expectedSha256: args.sha256,
    allowDowngrade: args.allowDowngrade,
    checkOnly: args.check,
  });

  process.stdout.write(`${JSON.stringify(result)}\n`);
}

run().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);

  process.stderr.write(`sync-upstream error: ${message}\n`);
  process.exitCode = 1;
});
