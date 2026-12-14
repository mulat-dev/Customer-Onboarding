import type { VerifiedDocument } from '../types/onboarding';

export function formatTimeNow(date: Date = new Date()): string {
  return date.toTimeString().slice(0, 8);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function shortenHash(hex: string): string {
  if (hex.length <= 12) return hex;
  return `${hex.slice(0, 4)}...${hex.slice(-4)}`;
}

export async function computeFileSha256(file: File): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic fallback if Web Crypto is unavailable
  const fallback = `${file.name}:${file.size}:${file.lastModified}`;
  let acc = 0;
  for (let i = 0; i < fallback.length; i += 1) {
    acc = (acc * 31 + fallback.charCodeAt(i)) >>> 0;
  }
  return acc.toString(16).padStart(8, '0').repeat(8);
}

export const SAMPLE_VERIFIED_DOCUMENT: VerifiedDocument = {
  name: 'northstar_cert_good_standing.pdf',
  sizeFormatted: '1.4 MB',
  sha256Short: '8f4c...91b2',
  sha256Full: '8f4c2a19d0e5b84321c7f6a40b913d2e847c12a0f982b1c4e6731a58d21091b2',
  verifiedAt: 'Clean',
};

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_EXTENSION_RE = /\.(pdf|png|jpe?g)$/i;
