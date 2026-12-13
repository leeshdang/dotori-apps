export const HWPUNIT_PER_MM = 283.464567;
export const HWPUNIT_PER_PX = 75;

export function hwpUnitToMm(val: number): number {
  return Math.round((val / HWPUNIT_PER_MM) * 10) / 10;
}

export function mmToHwpUnit(mm: number): number {
  return Math.round(mm * HWPUNIT_PER_MM);
}

export function hwpUnitToPx(val: number): number {
  return Math.max(16, Math.round(val / HWPUNIT_PER_PX));
}

export function pxToHwpUnit(px: number): number {
  return Math.round(px * HWPUNIT_PER_PX);
}

export function uint8ToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function base64ToUint8(base64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(base64, 'base64'));
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function guessImageMimeFromExt(extOrPath: string): string {
  const lower = extOrPath.toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower === 'jpg' || lower === 'jpeg') {
    return 'image/jpeg';
  }
  if (lower.endsWith('.gif') || lower === 'gif') return 'image/gif';
  if (lower.endsWith('.bmp') || lower === 'bmp') return 'image/bmp';
  if (lower.endsWith('.webp') || lower === 'webp') return 'image/webp';
  if (lower.endsWith('.svg') || lower === 'svg') return 'image/svg+xml';
  return 'image/png';
}

export function extFromMime(mime: string): string {
  const lower = mime.toLowerCase();
  if (lower.includes('jpeg') || lower.includes('jpg')) return 'jpg';
  if (lower.includes('gif')) return 'gif';
  if (lower.includes('bmp')) return 'bmp';
  if (lower.includes('webp')) return 'webp';
  if (lower.includes('svg')) return 'svg';
  return 'png';
}

export function parseDataUrl(dataUrl: string): { mimeType: string; bytes: Uint8Array } | null {
  const m = dataUrl.match(/^data:([^;]+);base64,(.+)$/s);
  if (!m) return null;
  return {
    mimeType: m[1],
    bytes: base64ToUint8(m[2].replace(/\s+/g, '')),
  };
}
