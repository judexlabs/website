export interface ParsedSemver {
  readonly major: number;
  readonly minor: number;
  readonly patch: number;
  readonly prerelease: readonly string[];
  readonly build: string | null;
}

const SEMVER_RE =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

const NUMERIC_RE = /^\d+$/;

export function parseSemver(input: string) {
  if (typeof input !== 'string') {
    throw new TypeError('SemVer value must be a string');
  }

  const match = SEMVER_RE.exec(input);

  if (!match) {
    throw new Error(`Invalid SemVer string: "${input}"`);
  }

  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  const prerelease = match[4] ? match[4].split('.') : [];
  const build = match[5] ?? null;

  return { major, minor, patch, prerelease, build } satisfies ParsedSemver;
}

function comparePrereleaseId(left: string, right: string) {
  const leftNumeric = NUMERIC_RE.test(left);
  const rightNumeric = NUMERIC_RE.test(right);

  if (leftNumeric && rightNumeric) {
    const leftValue = BigInt(left);
    const rightValue = BigInt(right);

    return leftValue < rightValue ? -1 : leftValue > rightValue ? 1 : 0;
  }

  if (leftNumeric) {
    return -1;
  }

  if (rightNumeric) {
    return 1;
  }

  return left < right ? -1 : left > right ? 1 : 0;
}

export function compareSemver(left: string, right: string) {
  const a = parseSemver(left);
  const b = parseSemver(right);

  if (a.major !== b.major) {
    return a.major < b.major ? -1 : 1;
  }

  if (a.minor !== b.minor) {
    return a.minor < b.minor ? -1 : 1;
  }

  if (a.patch !== b.patch) {
    return a.patch < b.patch ? -1 : 1;
  }

  if (a.prerelease.length === 0 && b.prerelease.length === 0) {
    return 0;
  }

  if (a.prerelease.length === 0) {
    return 1;
  }

  if (b.prerelease.length === 0) {
    return -1;
  }

  const limit = Math.min(a.prerelease.length, b.prerelease.length);

  for (let index = 0; index < limit; index += 1) {
    const cmp = comparePrereleaseId(a.prerelease[index] ?? '', b.prerelease[index] ?? '');

    if (cmp !== 0) {
      return cmp;
    }
  }

  return a.prerelease.length < b.prerelease.length
    ? -1
    : a.prerelease.length > b.prerelease.length
      ? 1
      : 0;
}

export function majorMinorOf(version: string) {
  const parsed = parseSemver(version);

  return `${parsed.major}.${parsed.minor}`;
}
