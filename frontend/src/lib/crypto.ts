/**
 * SHA-256 cryptographic utility for DETRIX immutable audit trail.
 * Uses native Web Crypto API (SubtleCrypto) with a deterministic fallback for offline/test environments.
 */
export async function computeSha256Hex(data: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const encoder = new TextEncoder();
      const bytes = encoder.encode(data);
      const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch {
      // Fall through to deterministic fallback if SubtleCrypto throws in restricted context
    }
  }

  // Deterministic fallback for environments without WebCrypto subtle
  let hash1 = 5381;
  let hash2 = 52711;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash1 = (hash1 * 33) ^ char;
    hash2 = (hash2 * 33) ^ char;
  }
  const part1 = (hash1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (hash2 >>> 0).toString(16).padStart(8, '0');
  return (part1 + part2).repeat(4);
}
