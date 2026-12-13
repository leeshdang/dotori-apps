/**
 * Clean-room pure TypeScript OLE2 / Compound File Binary (CFB) reader.
 * Parses standard Microsoft Compound File Binary structures (magic D0 CF 11 E0 A1 B1 1A E1)
 * without external dependencies.
 */

const OLE2_MAGIC = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const FREE_SECT = 0xffffffff;
const END_OF_CHAIN = 0xfffffffe;
const FAT_SECT = 0xfffffffd;
const DIF_SECT = 0xfffffffc;
const NO_STREAM = 0xffffffff;

interface DirEntry {
  index: number;
  name: string;
  type: number; // 1 = storage, 2 = stream, 5 = root
  leftSiblingId: number;
  rightSiblingId: number;
  childId: number;
  startSector: number;
  size: number;
}

function readUint16LE(buf: Uint8Array, offset: number): number {
  return buf[offset] | (buf[offset + 1] << 8);
}

function readUint32LE(buf: Uint8Array, offset: number): number {
  return (
    (buf[offset] |
      (buf[offset + 1] << 8) |
      (buf[offset + 2] << 16) |
      (buf[offset + 3] << 24)) >>>
    0
  );
}

function decodeUtf16Le(buf: Uint8Array, offset: number, byteLen: number): string {
  const chars: number[] = [];
  const end = Math.min(buf.length, offset + byteLen);
  for (let i = offset; i + 1 < end; i += 2) {
    const code = buf[i] | (buf[i + 1] << 8);
    if (code === 0) break;
    chars.push(code);
  }
  return String.fromCharCode(...chars);
}

export function isOle2Buffer(buf: Uint8Array): boolean {
  if (buf.length < 512) return false;
  for (let i = 0; i < OLE2_MAGIC.length; i += 1) {
    if (buf[i] !== OLE2_MAGIC[i]) return false;
  }
  return true;
}

export function readOle2Streams(buf: Uint8Array): Map<string, Uint8Array> {
  if (!isOle2Buffer(buf)) {
    throw new Error('올바른 OLE2 복합 문서(.hwp) 시그니처가 아닙니다.');
  }

  const sectorShift = readUint16LE(buf, 30);
  const miniSectorShift = readUint16LE(buf, 32);
  const sectorSize = 1 << sectorShift;
  const miniSectorSize = 1 << miniSectorShift;

  if (sectorSize < 512 || sectorSize > 65536 || miniSectorSize < 32 || miniSectorSize > sectorSize) {
    throw new Error('OLE2 섹터 크기 정보가 유효하지 않습니다.');
  }

  const numFatSectors = readUint32LE(buf, 44);
  const firstDirSector = readUint32LE(buf, 48);
  const miniStreamCutoff = readUint32LE(buf, 56);
  const firstMiniFatSector = readUint32LE(buf, 60);
  const numMiniFatSectors = readUint32LE(buf, 64);
  const firstDifatSector = readUint32LE(buf, 68);
  const numDifatSectors = readUint32LE(buf, 72);

  const sectorOffset = (secId: number) => 512 + secId * sectorSize;

  // 1. Collect FAT sector IDs from DIFAT
  const fatSectorIds: number[] = [];
  for (let i = 0; i < 109; i += 1) {
    const secId = readUint32LE(buf, 76 + i * 4);
    if (secId === FREE_SECT || secId >= END_OF_CHAIN) break;
    fatSectorIds.push(secId);
  }

  let difatSec = firstDifatSector;
  let difatGuard = 0;
  const intsPerSector = sectorSize / 4;
  while (
    difatSec !== END_OF_CHAIN &&
    difatSec !== FREE_SECT &&
    difatGuard < Math.max(16, numDifatSectors + 4)
  ) {
    difatGuard += 1;
    const base = sectorOffset(difatSec);
    if (base + sectorSize > buf.length) break;
    for (let i = 0; i < intsPerSector - 1; i += 1) {
      const secId = readUint32LE(buf, base + i * 4);
      if (secId !== FREE_SECT && secId !== END_OF_CHAIN && secId !== FAT_SECT && secId !== DIF_SECT) {
        fatSectorIds.push(secId);
      }
    }
    difatSec = readUint32LE(buf, base + (intsPerSector - 1) * 4);
  }

  // 2. Build FAT table
  const fatCount = Math.min(fatSectorIds.length, numFatSectors || fatSectorIds.length);
  const fat = new Uint32Array(fatCount * intsPerSector);
  for (let i = 0; i < fatCount; i += 1) {
    const base = sectorOffset(fatSectorIds[i]);
    if (base + sectorSize > buf.length) continue;
    for (let j = 0; j < intsPerSector; j += 1) {
      fat[i * intsPerSector + j] = readUint32LE(buf, base + j * 4);
    }
  }

  const readChainBytes = (startSec: number, expectedSize?: number): Uint8Array => {
    const chunks: Uint8Array[] = [];
    const visited = new Set<number>();
    let cur = startSec;
    let total = 0;

    while (cur !== END_OF_CHAIN && cur !== FREE_SECT && cur !== NO_STREAM) {
      if (visited.has(cur)) break;
      visited.add(cur);

      const off = sectorOffset(cur);
      if (off < 512 || off >= buf.length) break;
      const avail = Math.min(sectorSize, buf.length - off);
      chunks.push(buf.subarray(off, off + avail));
      total += avail;

      if (expectedSize !== undefined && total >= expectedSize) break;
      if (cur >= fat.length) break;
      cur = fat[cur];
    }

    const targetLen = expectedSize !== undefined ? Math.min(expectedSize, total) : total;
    const out = new Uint8Array(targetLen);
    let pos = 0;
    for (const c of chunks) {
      const take = Math.min(c.length, targetLen - pos);
      if (take <= 0) break;
      out.set(c.subarray(0, take), pos);
      pos += take;
    }
    return out;
  };

  // 3. Read Directory Stream
  const dirBytes = readChainBytes(firstDirSector);
  const numEntries = Math.floor(dirBytes.length / 128);
  const entries: DirEntry[] = [];

  for (let i = 0; i < numEntries; i += 1) {
    const base = i * 128;
    const nameByteLen = readUint16LE(dirBytes, base + 64);
    const type = dirBytes[base + 66];
    const name = nameByteLen >= 2 ? decodeUtf16Le(dirBytes, base, Math.min(64, nameByteLen)) : '';
    const leftSiblingId = readUint32LE(dirBytes, base + 68);
    const rightSiblingId = readUint32LE(dirBytes, base + 72);
    const childId = readUint32LE(dirBytes, base + 76);
    const startSector = readUint32LE(dirBytes, base + 116);
    const size = readUint32LE(dirBytes, base + 120);

    entries.push({
      index: i,
      name,
      type,
      leftSiblingId,
      rightSiblingId,
      childId,
      startSector,
      size,
    });
  }

  if (entries.length === 0) {
    throw new Error('OLE2 디렉토리 엔트리를 찾을 수 없습니다.');
  }

  // 4. Read MiniFAT and MiniStream
  const rootEntry = entries[0];
  const miniStream =
    rootEntry.startSector !== END_OF_CHAIN && rootEntry.size > 0
      ? readChainBytes(rootEntry.startSector, rootEntry.size)
      : new Uint8Array(0);

  const miniFatBytes =
    firstMiniFatSector !== END_OF_CHAIN && numMiniFatSectors > 0
      ? readChainBytes(firstMiniFatSector, numMiniFatSectors * sectorSize)
      : new Uint8Array(0);
  const miniFat = new Uint32Array(Math.floor(miniFatBytes.length / 4));
  for (let i = 0; i < miniFat.length; i += 1) {
    miniFat[i] = readUint32LE(miniFatBytes, i * 4);
  }

  const readMiniChainBytes = (startSec: number, expectedSize: number): Uint8Array => {
    const out = new Uint8Array(expectedSize);
    const visited = new Set<number>();
    let cur = startSec;
    let pos = 0;

    while (cur !== END_OF_CHAIN && cur !== FREE_SECT && cur !== NO_STREAM && pos < expectedSize) {
      if (visited.has(cur)) break;
      visited.add(cur);

      const off = cur * miniSectorSize;
      if (off >= miniStream.length) break;
      const take = Math.min(miniSectorSize, expectedSize - pos, miniStream.length - off);
      out.set(miniStream.subarray(off, off + take), pos);
      pos += take;

      if (cur >= miniFat.length) break;
      cur = miniFat[cur];
    }
    return pos === expectedSize ? out : out.subarray(0, pos);
  };

  // 5. Traverse Red-Black directory tree starting from Root's childId
  const streams = new Map<string, Uint8Array>();
  const visitedNodes = new Set<number>();

  const walkSiblingTree = (nodeId: number, prefix: string) => {
    if (nodeId === NO_STREAM || nodeId >= entries.length || visitedNodes.has(nodeId)) return;
    visitedNodes.add(nodeId);

    const entry = entries[nodeId];
    walkSiblingTree(entry.leftSiblingId, prefix);

    const fullPath = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.type === 1) {
      // Storage
      walkSiblingTree(entry.childId, fullPath);
    } else if (entry.type === 2) {
      // Stream
      if (entry.size === 0 || entry.startSector === END_OF_CHAIN) {
        streams.set(fullPath, new Uint8Array(0));
      } else if (entry.size < miniStreamCutoff) {
        streams.set(fullPath, readMiniChainBytes(entry.startSector, entry.size));
      } else {
        streams.set(fullPath, readChainBytes(entry.startSector, entry.size));
      }
    }

    walkSiblingTree(entry.rightSiblingId, prefix);
  };

  walkSiblingTree(rootEntry.childId, '');
  return streams;
}
