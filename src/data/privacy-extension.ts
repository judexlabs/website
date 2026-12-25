import { UPSTREAM_INQUEST_EXTENSION } from '@/data/upstream';

export interface DataDisclosureRow {
  readonly featureMode: string;
  readonly dataProcessed: string;
  readonly transmittedOffDevice: string;
  readonly destination: string;
}

export interface PermissionRow {
  readonly permission: string;
  readonly type: 'permissions' | 'host_permissions';
  readonly justification: string;
}

export const EXTENSION_DATA_DISCLOSURES: readonly DataDisclosureRow[] =
  UPSTREAM_INQUEST_EXTENSION.dataDisclosures;

export const EXTENSION_PERMISSIONS: readonly PermissionRow[] =
  UPSTREAM_INQUEST_EXTENSION.permissions as readonly PermissionRow[];

export const CHROME_DATA_USE_CERTIFICATIONS: readonly string[] =
  UPSTREAM_INQUEST_EXTENSION.chromeDataUseCertifications;

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

const SHA256_INIT = new Uint32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]);

function rotr(value: number, shift: number) {
  return (value >>> shift) | (value << (32 - shift));
}

function u32At(arr: Uint32Array, index: number) {
  return arr[index] ?? 0;
}

function sha256Hex(bytes: Uint8Array): string {
  const paddedLength = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLength);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const bitLenHi = Math.floor(bytes.length / 0x20000000);
  const bitLenLo = (bytes.length << 3) >>> 0;
  view.setUint32(paddedLength - 8, bitLenHi, false);
  view.setUint32(paddedLength - 4, bitLenLo, false);

  const hash = new Uint32Array(SHA256_INIT);
  const schedule = new Uint32Array(64);

  for (let offset = 0; offset < paddedLength; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      schedule[i] = view.getUint32(offset + i * 4, false);
    }

    for (let i = 16; i < 64; i += 1) {
      const w15 = u32At(schedule, i - 15);
      const w2 = u32At(schedule, i - 2);
      const s0 = rotr(w15, 7) ^ rotr(w15, 18) ^ (w15 >>> 3);
      const s1 = rotr(w2, 17) ^ rotr(w2, 19) ^ (w2 >>> 10);
      schedule[i] = (u32At(schedule, i - 16) + s0 + u32At(schedule, i - 7) + s1) >>> 0;
    }

    let a = u32At(hash, 0);
    let b = u32At(hash, 1);
    let c = u32At(hash, 2);
    let d = u32At(hash, 3);
    let e = u32At(hash, 4);
    let f = u32At(hash, 5);
    let g = u32At(hash, 6);
    let h = u32At(hash, 7);

    for (let i = 0; i < 64; i += 1) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + s1 + ch + u32At(SHA256_K, i) + u32At(schedule, i)) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    hash[0] = (u32At(hash, 0) + a) >>> 0;
    hash[1] = (u32At(hash, 1) + b) >>> 0;
    hash[2] = (u32At(hash, 2) + c) >>> 0;
    hash[3] = (u32At(hash, 3) + d) >>> 0;
    hash[4] = (u32At(hash, 4) + e) >>> 0;
    hash[5] = (u32At(hash, 5) + f) >>> 0;
    hash[6] = (u32At(hash, 6) + g) >>> 0;
    hash[7] = (u32At(hash, 7) + h) >>> 0;
  }

  return Array.from(hash, (word) => word.toString(16).padStart(8, '0')).join('');
}

function canonicalizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeValue(item));
  }

  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value).sort(([left], [right]) =>
      left < right ? -1 : left > right ? 1 : 0,
    );
    const normalized: Record<string, unknown> = {};

    for (const [key, entryValue] of entries) {
      normalized[key] = canonicalizeValue(entryValue);
    }

    return normalized;
  }

  return value;
}

const textEncoder = new TextEncoder();

export function hashLegalSource(input: unknown): string {
  const serialized = typeof input === 'string' ? input : JSON.stringify(canonicalizeValue(input));

  return sha256Hex(textEncoder.encode(serialized));
}
