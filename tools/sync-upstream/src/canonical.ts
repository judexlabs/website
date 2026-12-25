import { createHash, timingSafeEqual } from 'node:crypto';

const SHA256_HEX_RE = /^[0-9a-f]{64}$/i;

function normalizeJsonValue(value: unknown): unknown {
  if (value === null) {
    return null;
  }

  if (typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new Error(`Non-finite number cannot be canonicalized: ${String(value)}`);
    }

    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => (item === undefined ? null : normalizeJsonValue(item)));
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const sorted = Object.create(null) as Record<string, unknown>;
    const keys = Object.keys(record).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

    for (const key of keys) {
      const entry = record[key];

      if (entry === undefined) {
        continue;
      }

      Object.defineProperty(sorted, key, {
        value: normalizeJsonValue(entry),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }

    return sorted;
  }

  throw new Error(`Unsupported JSON value type: ${typeof value}`);
}

export function canonicalizeJson(value: unknown) {
  return `${JSON.stringify(normalizeJsonValue(value), null, 2)}\n`;
}

export function sha256Hex(content: string | Uint8Array) {
  return createHash('sha256').update(content).digest('hex');
}

export function verifySha256Hex(actualHex: string, expectedHex: string) {
  if (!SHA256_HEX_RE.test(actualHex) || !SHA256_HEX_RE.test(expectedHex)) {
    return false;
  }

  const actualBytes = Buffer.from(actualHex.toLowerCase(), 'hex');
  const expectedBytes = Buffer.from(expectedHex.toLowerCase(), 'hex');

  return timingSafeEqual(actualBytes, expectedBytes);
}
