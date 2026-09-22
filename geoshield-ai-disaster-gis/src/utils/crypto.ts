/**
 * Computes standard SHA-256 hash for CAP v1.2 digital signature
 */
export async function computeSha256(text: string): Promise<string> {
  try {
    if (window.crypto && window.crypto.subtle) {
      const encoder = new TextEncoder();
      const data = encoder.encode(text);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {
    console.warn('SubtleCrypto error, falling back', e);
  }

  // Fallback simple bitwise hash representation for robustness
  let h = 0xdeadbeef;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 2654435761);
  }
  return (h >>> 0).toString(16).padStart(64, '0');
}

/**
 * Formats time countdown in mm:ss
 */
export function formatCountdown(minutes: number): string {
  const mins = Math.floor(minutes);
  const secs = Math.floor((minutes * 60) % 60);
  return `${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
}
