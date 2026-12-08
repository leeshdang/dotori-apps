/**
 * Copyright 2026 Dotori Tools
 *
 * Lightweight WebM Duration & Seeking Fixer (Zero-dependency EBML patcher)
 * Resolves the Chromium MediaRecorder duration bug (where recorded videos show 0:00 / 0:01 in HTML5 video & external players).
 */

/**
 * Injects duration directly into WebM EBML Segment Info.
 * @param blob Input WebM Blob
 * @param durationInSeconds Measured duration from performance.now()
 * @returns Repaired Blob with valid duration metadata
 */
export async function fixWebmDuration(blob: Blob, durationInSeconds: number): Promise<Blob> {
  // If not webm or duration invalid, return original blob
  if (!blob.type.includes('webm') && !blob.type.includes('matroska')) {
    return blob;
  }

  const durationMs = Math.round(durationInSeconds * 1000);
  if (durationMs <= 0) return blob;

  try {
    const buffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // Look for EBML Segment (0x18, 0x53, 0x80, 0x67)
    let segmentOffset = -1;
    for (let i = 0; i < Math.min(bytes.length - 4, 1024 * 64); i++) {
      if (bytes[i] === 0x18 && bytes[i + 1] === 0x53 && bytes[i + 2] === 0x80 && bytes[i + 3] === 0x67) {
        segmentOffset = i;
        break;
      }
    }

    if (segmentOffset === -1) {
      return blob;
    }

    // Look for Segment Info (0x15, 0x49, 0xa9, 0x66) inside Segment
    let infoOffset = -1;
    for (let i = segmentOffset; i < Math.min(bytes.length - 4, segmentOffset + 1024 * 64); i++) {
      if (bytes[i] === 0x15 && bytes[i + 1] === 0x49 && bytes[i + 2] === 0xa9 && bytes[i + 3] === 0x66) {
        infoOffset = i;
        break;
      }
    }

    if (infoOffset === -1) {
      return blob;
    }

    // Look for Duration element (0x44, 0x89) inside Segment Info
    let durationOffset = -1;
    for (let i = infoOffset; i < Math.min(bytes.length - 2, infoOffset + 1024); i++) {
      if (bytes[i] === 0x44 && bytes[i + 1] === 0x89) {
        durationOffset = i;
        break;
      }
    }

    // If duration element already exists (usually 4 or 8 byte float)
    if (durationOffset !== -1) {
      const lengthByte = bytes[durationOffset + 2];
      const dataOffset = durationOffset + 3;

      if (lengthByte === 0x84 || lengthByte === 4) {
        // 4-byte float (Float32)
        const dv = new DataView(buffer, dataOffset, 4);
        dv.setFloat32(0, durationMs, false); // Big endian
        return new Blob([buffer], { type: blob.type });
      } else if (lengthByte === 0x88 || lengthByte === 8) {
        // 8-byte float (Float64)
        const dv = new DataView(buffer, dataOffset, 8);
        dv.setFloat64(0, durationMs, false); // Big endian
        return new Blob([buffer], { type: blob.type });
      }
    }

    // If duration element is missing from Segment Info, insert Duration element (0x44, 0x89, 0x84, [Float32])
    // Length of Info header: ID (4 bytes) + VINT length
    let cursor = infoOffset + 4;
    const firstLengthByte = bytes[cursor];
    let infoHeaderLen = 1;
    if (firstLengthByte & 0x80) {
      infoHeaderLen = 1;
    } else if (firstLengthByte & 0x40) {
      infoHeaderLen = 2;
    } else if (firstLengthByte & 0x20) {
      infoHeaderLen = 3;
    } else if (firstLengthByte & 0x10) {
      infoHeaderLen = 4;
    }

    const insertPos = cursor + infoHeaderLen;

    // Create 7-byte Duration element: [0x44, 0x89, 0x84, Float32 (4 bytes)]
    const elem = new Uint8Array(7);
    elem[0] = 0x44;
    elem[1] = 0x89;
    elem[2] = 0x84; // VINT 4 bytes
    const dv = new DataView(elem.buffer, 3, 4);
    dv.setFloat32(0, durationMs, false);

    // Merge into new Uint8Array
    const newBytes = new Uint8Array(bytes.length + elem.length);
    newBytes.set(bytes.subarray(0, insertPos), 0);
    newBytes.set(elem, insertPos);
    newBytes.set(bytes.subarray(insertPos), insertPos + elem.length);

    // Adjust Segment Info length if it's 1-byte VINT
    if (infoHeaderLen === 1 && (firstLengthByte & 0x80)) {
      const origLen = firstLengthByte & 0x7f;
      const newLen = origLen + elem.length;
      if (newLen <= 0x7f) {
        newBytes[cursor] = 0x80 | newLen;
      }
    }

    return new Blob([newBytes], { type: blob.type });
  } catch (err) {
    console.warn('[DSR] fixWebmDuration fallback to original blob:', err);
    return blob;
  }
}
