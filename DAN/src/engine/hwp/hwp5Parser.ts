// 본 제품은 한글과컴퓨터의 한/글 문서 파일(.hwp) 공개 문서를 참고하여 개발하였습니다.

import pako from 'pako';
import {
  createParagraph,
  DanDocument,
  DEFAULT_PAGE_SETUP,
  DocBlock,
  ImageBlock,
  nextBlockId,
  PageSetup,
  ParagraphBlock,
  TableBlock,
  TableCell,
  TableRow,
  TextRun,
} from '../model';
import { guessImageMimeFromExt, hwpUnitToMm, hwpUnitToPx, uint8ToBase64 } from '../utils';
import { readOle2Streams } from './ole2Reader';

const HWPTAG_BIN_DATA = 18;
const HWPTAG_FACE_NAME = 19;
const HWPTAG_BORDER_FILL = 20;
const HWPTAG_CHAR_SHAPE = 21;
const HWPTAG_PARA_SHAPE = 25;

const HWPTAG_PARA_HEADER = 66;
const HWPTAG_PARA_TEXT = 67;
const HWPTAG_PARA_CHAR_SHAPE = 68;
const HWPTAG_CTRL_HEADER = 71;
const HWPTAG_LIST_HEADER = 72;
const HWPTAG_PAGE_DEF = 73;
const HWPTAG_TABLE = 77;
const HWPTAG_SHAPE_COMPONENT_PICTURE = 85;

interface HwpRecord {
  tagId: number;
  level: number;
  data: Uint8Array;
}

interface HwpCharShape {
  fontSizePt?: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  color?: string;
  fontFamily?: string;
}

interface HwpParaShape {
  align: ParagraphBlock['align'];
}

interface HwpBinDataEntry {
  binDataId: number;
  ext: string;
  compressMode: number; // 0 = default, 1 = compress, 2 = raw
  storageName: string;
}

function u16(buf: Uint8Array, off: number): number {
  if (off + 2 > buf.length) return 0;
  return buf[off] | (buf[off + 1] << 8);
}

function u32(buf: Uint8Array, off: number): number {
  if (off + 4 > buf.length) return 0;
  return (buf[off] | (buf[off + 1] << 8) | (buf[off + 2] << 16) | (buf[off + 3] << 24)) >>> 0;
}

function i32(buf: Uint8Array, off: number): number {
  return u32(buf, off) | 0;
}

function colorRefToHex(colorRef: number): string | undefined {
  if (colorRef === 0xffffffff || colorRef === 0) return undefined;
  const r = colorRef & 0xff;
  const g = (colorRef >> 8) & 0xff;
  const b = (colorRef >> 16) & 0xff;
  return (
    '#' +
    r.toString(16).padStart(2, '0') +
    g.toString(16).padStart(2, '0') +
    b.toString(16).padStart(2, '0')
  ).toUpperCase();
}

function decodeUtf16LeString(buf: Uint8Array, off: number, charCount: number): string {
  const chars: number[] = [];
  for (let i = 0; i < charCount; i += 1) {
    const pos = off + i * 2;
    if (pos + 1 >= buf.length) break;
    chars.push(buf[pos] | (buf[pos + 1] << 8));
  }
  return String.fromCharCode(...chars);
}

function parseRecords(streamBytes: Uint8Array): HwpRecord[] {
  const records: HwpRecord[] = [];
  let pos = 0;
  while (pos + 4 <= streamBytes.length) {
    const header = u32(streamBytes, pos);
    pos += 4;
    const tagId = header & 0x3ff;
    const level = (header >> 10) & 0x3ff;
    let size = (header >> 20) & 0xfff;
    if (size === 0xfff) {
      if (pos + 4 > streamBytes.length) break;
      size = u32(streamBytes, pos);
      pos += 4;
    }
    const end = Math.min(streamBytes.length, pos + size);
    records.push({
      tagId,
      level,
      data: streamBytes.subarray(pos, end),
    });
    pos = end;
  }
  return records;
}

function maybeDecompress(bytes: Uint8Array, isCompressed: boolean): Uint8Array {
  if (!isCompressed || bytes.length === 0) return bytes;
  try {
    return pako.inflateRaw(bytes);
  } catch {
    try {
      return pako.inflate(bytes);
    } catch {
      return bytes;
    }
  }
}

function decodeCtrlId(data: Uint8Array): string {
  if (data.length < 4) return '';
  return String.fromCharCode(data[3], data[2], data[1], data[0]);
}

function parseParaTextWithOffsets(data: Uint8Array): {
  text: string;
  offsetMap: Map<number, number>;
} {
  const unitCount = Math.floor(data.length / 2);
  let text = '';
  const offsetMap = new Map<number, number>();
  let i = 0;

  while (i < unitCount) {
    offsetMap.set(i, text.length);
    const code = u16(data, i * 2);

    // 8-code-unit (16-byte) inline/extended controls in HWP 5.0
    if (
      (code >= 1 && code <= 9) ||
      code === 11 ||
      code === 12 ||
      (code >= 14 && code <= 23)
    ) {
      if (code === 9) {
        text += '\t';
      }
      i += 8;
      continue;
    }

    // 1-code-unit controls
    if (code === 0 || code === 13) {
      i += 1;
      continue;
    }
    if (code === 10) {
      text += '\n';
      i += 1;
      continue;
    }
    if (code === 24) {
      text += '-';
      i += 1;
      continue;
    }
    if (code === 30 || code === 31) {
      text += ' ';
      i += 1;
      continue;
    }

    text += String.fromCharCode(code);
    i += 1;
  }
  offsetMap.set(i, text.length);

  return { text, offsetMap };
}

function applyCharShapesToText(
  text: string,
  offsetMap: Map<number, number>,
  pairs: Array<{ unitPos: number; charShapeId: number }>,
  charShapes: HwpCharShape[]
): TextRun[] {
  if (!text) return [{ text: '' }];
  if (pairs.length === 0) return [{ text }];

  const mapped = pairs
    .map((p) => {
      let strIdx = offsetMap.get(p.unitPos);
      if (strIdx === undefined) {
        // Nearest mapped unitPos <= p.unitPos
        let best = 0;
        for (const [uPos, sIdx] of offsetMap.entries()) {
          if (uPos <= p.unitPos) best = sIdx;
          else break;
        }
        strIdx = best;
      }
      return { strIdx, charShapeId: p.charShapeId };
    })
    .sort((a, b) => a.strIdx - b.strIdx);

  const runs: TextRun[] = [];
  for (let i = 0; i < mapped.length; i += 1) {
    const start = mapped[i].strIdx;
    const end = i + 1 < mapped.length ? mapped[i + 1].strIdx : text.length;
    if (end <= start) continue;
    const slice = text.slice(start, end);
    const shape = charShapes[mapped[i].charShapeId] ?? {};
    runs.push({
      text: slice,
      bold: shape.bold,
      italic: shape.italic,
      underline: shape.underline,
      strike: shape.strike,
      fontSizePt: shape.fontSizePt,
      fontFamily: shape.fontFamily,
      color: shape.color,
    });
  }

  return runs.length > 0 ? runs : [{ text }];
}

export async function parseHwp5(
  buffer: Uint8Array,
  fileName = 'document.hwp'
): Promise<DanDocument> {
  const streams = readOle2Streams(buffer);
  const fileHeader = streams.get('FileHeader');
  if (!fileHeader || fileHeader.length < 40) {
    throw new Error('HWP FileHeader 스트림을 찾을 수 없습니다.');
  }

  const sig = String.fromCharCode(...fileHeader.subarray(0, 17));
  if (!sig.startsWith('HWP Document File')) {
    throw new Error('유효한 HWP 5.0 문서 파일이 아닙니다.');
  }

  const versionStr = `${fileHeader[35]}.${fileHeader[34]}.${fileHeader[33]}.${fileHeader[32]}`;
  const flags = u32(fileHeader, 36);
  const isCompressed = (flags & 0x01) !== 0;
  const isEncrypted = (flags & 0x02) !== 0;
  const isDistribution = (flags & 0x04) !== 0;

  const title = fileName.replace(/\.hwp$/i, '') || 'HWP 문서';
  const warnings: string[] = [];

  if (isEncrypted) {
    warnings.push('암호화된 HWP 파일입니다. 암호를 해제한 뒤 다시 열어주세요.');
    return {
      title,
      sourceFormat: 'hwp',
      sourceFileName: fileName,
      pageSetup: { ...DEFAULT_PAGE_SETUP },
      blocks: [createParagraph('암호로 보호된 HWP 문서는 내용을 읽을 수 없습니다.')],
      warnings,
      metadata: { originalHwpVersion: versionStr },
    };
  }

  if (isDistribution) {
    warnings.push('배포용(보안) HWP 문서는 ViewText 암호화로 인해 본문 복원이 제한됩니다.');
    return {
      title,
      sourceFormat: 'hwp',
      sourceFileName: fileName,
      pageSetup: { ...DEFAULT_PAGE_SETUP },
      blocks: [createParagraph('배포용 보안 설정이 적용된 HWP 문서입니다.')],
      warnings,
      metadata: { originalHwpVersion: versionStr },
    };
  }

  // Parse DocInfo
  const docInfoRaw = streams.get('DocInfo');
  const faceNames: string[] = [];
  const charShapes: HwpCharShape[] = [];
  const paraShapes: HwpParaShape[] = [];
  const binDataEntries = new Map<number, HwpBinDataEntry>();
  const borderFillColors: Array<string | undefined> = [];

  if (docInfoRaw) {
    const docInfoBytes = maybeDecompress(docInfoRaw, isCompressed);
    const records = parseRecords(docInfoBytes);
    for (const rec of records) {
      if (rec.tagId === HWPTAG_FACE_NAME && rec.data.length >= 3) {
        const len = u16(rec.data, 1);
        const fontName = decodeUtf16LeString(rec.data, 3, len);
        faceNames.push(fontName);
      } else if (rec.tagId === HWPTAG_BIN_DATA && rec.data.length >= 6) {
        const prop = u16(rec.data, 0);
        const binType = prop & 0x0f;
        const compressMode = (prop >> 4) & 0x03;
        let off = 2;
        if (binType === 0) {
          // LINK
          const len1 = u16(rec.data, off);
          off += 2 + len1 * 2;
          const len2 = u16(rec.data, off);
          off += 2 + len2 * 2;
        }
        const binId = u16(rec.data, off);
        off += 2;
        let ext = 'png';
        if (off + 2 <= rec.data.length) {
          const extLen = u16(rec.data, off);
          off += 2;
          if (extLen > 0 && off + extLen * 2 <= rec.data.length) {
            ext = decodeUtf16LeString(rec.data, off, extLen) || 'png';
          }
        }
        const paddedId = String(binId).padStart(4, '0');
        binDataEntries.set(binId, {
          binDataId: binId,
          ext,
          compressMode,
          storageName: `BIN${paddedId}.${ext}`,
        });
      } else if (rec.tagId === HWPTAG_BORDER_FILL && rec.data.length >= 60) {
        // Try reading fill type & solid background color near tail of borderFill if present
        borderFillColors.push(undefined);
      } else if (rec.tagId === HWPTAG_CHAR_SHAPE && rec.data.length >= 56) {
        const fontId = u16(rec.data, 0);
        const baseSize = i32(rec.data, 42);
        const attr = u32(rec.data, 46);
        const textColor = u32(rec.data, 52);

        const fontSizePt = baseSize > 0 ? Math.round((baseSize / 100) * 10) / 10 : undefined;
        const italic = (attr & 0x01) !== 0;
        const bold = (attr & 0x02) !== 0;
        const underline = ((attr >> 2) & 0x03) !== 0;
        const strike = ((attr >> 18) & 0x07) !== 0;
        const color = colorRefToHex(textColor);

        charShapes.push({
          fontSizePt,
          bold,
          italic,
          underline,
          strike,
          color: color === '#000000' ? undefined : color,
          fontFamily: faceNames[fontId],
        });
      } else if (rec.tagId === HWPTAG_PARA_SHAPE && rec.data.length >= 4) {
        const prop1 = u32(rec.data, 0);
        const alignBits = (prop1 >> 2) & 0x07;
        const alignMap: Record<number, ParagraphBlock['align']> = {
          0: 'justify',
          1: 'left',
          2: 'right',
          3: 'center',
        };
        paraShapes.push({
          align: alignMap[alignBits] ?? 'left',
        });
      }
    }
  }

  // Helper to resolve BinData image by ID (1-based)
  const resolveBinImage = (binId: number): ImageBlock | null => {
    const entry = binDataEntries.get(binId);
    const padded = String(binId).padStart(4, '0');
    let rawBytes: Uint8Array | undefined;
    let ext = entry?.ext ?? 'png';

    for (const [streamPath, data] of streams.entries()) {
      const upper = streamPath.toUpperCase();
      if (
        (entry && upper === `BINDATA/${entry.storageName.toUpperCase()}`) ||
        upper.startsWith(`BINDATA/BIN${padded}.`)
      ) {
        rawBytes = data;
        const dotIdx = streamPath.lastIndexOf('.');
        if (dotIdx >= 0) ext = streamPath.slice(dotIdx + 1);
        break;
      }
    }

    if (!rawBytes || rawBytes.length === 0) return null;
    const shouldInflate =
      entry?.compressMode === 1 || (entry?.compressMode !== 2 && isCompressed);
    const imgBytes = maybeDecompress(rawBytes, shouldInflate);
    const mimeType = guessImageMimeFromExt(ext);
    return {
      type: 'image',
      id: nextBlockId('img'),
      dataUrl: `data:${mimeType};base64,${uint8ToBase64(imgBytes)}`,
      mimeType,
      alt: `BIN${padded}.${ext}`,
    };
  };

  // Discover BodyText/Section* streams sorted numerically
  const sectionEntries = Array.from(streams.entries())
    .filter(([name]) => /^BodyText\/Section\d+$/i.test(name))
    .sort((a, b) => {
      const na = parseInt(a[0].replace(/\D+/g, ''), 10) || 0;
      const nb = parseInt(b[0].replace(/\D+/g, ''), 10) || 0;
      return na - nb;
    });

  const pageSetup: PageSetup = { ...DEFAULT_PAGE_SETUP };
  const blocks: DocBlock[] = [];

  for (const [, secRaw] of sectionEntries) {
    const secBytes = maybeDecompress(secRaw, isCompressed);
    const records = parseRecords(secBytes);

    let i = 0;

    const parseParagraphAt = (
      startIdx: number,
      baseLevel: number
    ): { paragraph: ParagraphBlock; extraBlocks: DocBlock[]; nextIdx: number } => {
      const hdr = records[startIdx];
      const paraShapeId = hdr.data.length >= 10 ? u16(hdr.data, 8) : 0;
      const align = paraShapes[paraShapeId]?.align ?? 'left';

      let text = '';
      let offsetMap = new Map<number, number>();
      let charShapePairs: Array<{ unitPos: number; charShapeId: number }> = [];
      const extraBlocks: DocBlock[] = [];

      let j = startIdx + 1;
      while (j < records.length && records[j].level > baseLevel) {
        const rec = records[j];

        if (rec.tagId === HWPTAG_PARA_TEXT && rec.level === baseLevel + 1) {
          const parsedText = parseParaTextWithOffsets(rec.data);
          text = parsedText.text;
          offsetMap = parsedText.offsetMap;
          j += 1;
          continue;
        }

        if (rec.tagId === HWPTAG_PARA_CHAR_SHAPE && rec.level === baseLevel + 1) {
          for (let k = 0; k + 8 <= rec.data.length; k += 8) {
            charShapePairs.push({
              unitPos: u32(rec.data, k),
              charShapeId: u32(rec.data, k + 4),
            });
          }
          j += 1;
          continue;
        }

        if (rec.tagId === HWPTAG_PAGE_DEF) {
          if (rec.data.length >= 32) {
            const w = u32(rec.data, 0);
            const h = u32(rec.data, 4);
            const left = u32(rec.data, 8);
            const right = u32(rec.data, 12);
            const top = u32(rec.data, 16);
            const bottom = u32(rec.data, 20);
            const prop = rec.data.length >= 40 ? u32(rec.data, 36) : 0;
            if (w > 1000 && h > 1000) {
              pageSetup.widthMm = hwpUnitToMm(w);
              pageSetup.heightMm = hwpUnitToMm(h);
              pageSetup.marginLeftMm = hwpUnitToMm(left);
              pageSetup.marginRightMm = hwpUnitToMm(right);
              pageSetup.marginTopMm = hwpUnitToMm(top);
              pageSetup.marginBottomMm = hwpUnitToMm(bottom);
              pageSetup.orientation = (prop & 0x01) !== 0 ? 'landscape' : 'portrait';
            }
          }
          j += 1;
          continue;
        }

        if (rec.tagId === HWPTAG_CTRL_HEADER) {
          const ctrlId = decodeCtrlId(rec.data);
          const ctrlLevel = rec.level;

          if (ctrlId === 'tbl ') {
            const tableRes = parseTableAt(j, ctrlLevel);
            if (tableRes.table) extraBlocks.push(tableRes.table);
            j = tableRes.nextIdx;
            continue;
          }

          if (ctrlId === 'gso ') {
            const gsoRes = parseGsoAt(j, ctrlLevel);
            extraBlocks.push(...gsoRes.blocks);
            j = gsoRes.nextIdx;
            continue;
          }

          // Skip header/footer sub-trees so they don't pollute body text
          if (ctrlId === 'head' || ctrlId === 'foot') {
            j += 1;
            while (j < records.length && records[j].level > ctrlLevel) {
              j += 1;
            }
            continue;
          }
        }

        j += 1;
      }

      const runs = applyCharShapesToText(text, offsetMap, charShapePairs, charShapes);
      const paragraph = createParagraph('', { align, runs });
      return { paragraph, extraBlocks, nextIdx: j };
    };

    const parseTableAt = (
      ctrlIdx: number,
      ctrlLevel: number
    ): { table: TableBlock | null; nextIdx: number } => {
      let rowCount = 0;
      let colCount = 0;
      const cellEntries: Array<{
        rowIndex: number;
        colIndex: number;
        colSpan: number;
        rowSpan: number;
        paragraphs: ParagraphBlock[];
      }> = [];

      let k = ctrlIdx + 1;
      while (k < records.length && records[k].level > ctrlLevel) {
        const rec = records[k];
        if (rec.tagId === HWPTAG_TABLE && rec.data.length >= 8) {
          rowCount = u16(rec.data, 4);
          colCount = u16(rec.data, 6);
          k += 1;
          continue;
        }

        if (rec.tagId === HWPTAG_LIST_HEADER && rec.level === ctrlLevel + 1) {
          // Cell list header: 6 bytes common + cell address/span starting at offset 8 (if >= 16 bytes)
          let colIndex = 0;
          let rowIndex = 0;
          let colSpan = 1;
          let rowSpan = 1;
          if (rec.data.length >= 16) {
            colIndex = u16(rec.data, 8);
            rowIndex = u16(rec.data, 10);
            colSpan = Math.max(1, u16(rec.data, 12));
            rowSpan = Math.max(1, u16(rec.data, 14));
          }
          const cellParagraphs: ParagraphBlock[] = [];
          const cellLevel = rec.level;
          k += 1;
          while (k < records.length && records[k].level > cellLevel) {
            if (records[k].tagId === HWPTAG_PARA_HEADER && records[k].level === cellLevel + 1) {
              const pRes = parseParagraphAt(k, cellLevel + 1);
              cellParagraphs.push(pRes.paragraph);
              k = pRes.nextIdx;
            } else {
              k += 1;
            }
          }
          cellEntries.push({
            rowIndex,
            colIndex,
            colSpan,
            rowSpan,
            paragraphs: cellParagraphs.length > 0 ? cellParagraphs : [createParagraph('')],
          });
          continue;
        }

        k += 1;
      }

      if (cellEntries.length === 0) {
        return { table: null, nextIdx: k };
      }

      const maxRow = Math.max(rowCount, ...cellEntries.map((c) => c.rowIndex + 1));
      const rowBuckets: Array<typeof cellEntries> = Array.from({ length: maxRow }, () => []);
      for (const cell of cellEntries) {
        const rIdx = Math.min(maxRow - 1, Math.max(0, cell.rowIndex));
        rowBuckets[rIdx].push(cell);
      }

      const rows: TableRow[] = [];
      for (const bucket of rowBuckets) {
        if (bucket.length === 0) continue;
        bucket.sort((a, b) => a.colIndex - b.colIndex);
        const cells: TableCell[] = bucket.map((c) => ({
          colSpan: c.colSpan,
          rowSpan: c.rowSpan,
          paragraphs: c.paragraphs,
        }));
        rows.push({ cells });
      }

      if (rows.length === 0) {
        return { table: null, nextIdx: k };
      }

      return {
        table: {
          type: 'table',
          id: nextBlockId('tbl'),
          rows,
        },
        nextIdx: k,
      };
    };

    const parseGsoAt = (
      ctrlIdx: number,
      ctrlLevel: number
    ): { blocks: DocBlock[]; nextIdx: number } => {
      const out: DocBlock[] = [];
      let widthPx: number | undefined;
      let heightPx: number | undefined;

      // Control header for gso has width at offset 24 and height at offset 28 in HWPUNIT
      const hdrData = records[ctrlIdx].data;
      if (hdrData.length >= 32) {
        const w = u32(hdrData, 24);
        const h = u32(hdrData, 28);
        if (w > 0 && w < 200000) widthPx = hwpUnitToPx(w);
        if (h > 0 && h < 200000) heightPx = hwpUnitToPx(h);
      }

      let k = ctrlIdx + 1;
      while (k < records.length && records[k].level > ctrlLevel) {
        const rec = records[k];
        if (rec.tagId === HWPTAG_SHAPE_COMPONENT_PICTURE) {
          // HWP 5.0 spec: binItemID (uint16) at offset 71 in ShapeComponentPicture
          let binId = 0;
          if (rec.data.length >= 73) {
            const candidate = u16(rec.data, 71);
            if (candidate > 0 && (binDataEntries.has(candidate) || streams.has(`BinData/BIN${String(candidate).padStart(4, '0')}.png`))) {
              binId = candidate;
            }
          }
          // Fallback scan if older 5.0.x layout shifted offset slightly
          if (binId === 0 && binDataEntries.size > 0) {
            for (const off of [71, 69, 73, 75, 67]) {
              if (off + 2 <= rec.data.length) {
                const candidate = u16(rec.data, off);
                if (binDataEntries.has(candidate)) {
                  binId = candidate;
                  break;
                }
              }
            }
          }

          if (binId > 0) {
            const img = resolveBinImage(binId);
            if (img) {
              if (widthPx) img.widthPx = widthPx;
              if (heightPx) img.heightPx = heightPx;
              out.push(img);
            }
          }
          k += 1;
          continue;
        }

        if (rec.tagId === HWPTAG_PARA_HEADER) {
          const pRes = parseParagraphAt(k, rec.level);
          const txt = pRes.paragraph.runs.map((r) => r.text).join('').trim();
          if (txt) out.push(pRes.paragraph);
          out.push(...pRes.extraBlocks);
          k = pRes.nextIdx;
          continue;
        }

        k += 1;
      }

      return { blocks: out, nextIdx: k };
    };

    while (i < records.length) {
      const rec = records[i];
      if (rec.tagId === HWPTAG_PARA_HEADER && rec.level === 0) {
        const res = parseParagraphAt(i, 0);
        const hasText = res.paragraph.runs.some((r) => r.text.length > 0);
        if (hasText || res.extraBlocks.length === 0) {
          blocks.push(res.paragraph);
        }
        blocks.push(...res.extraBlocks);
        i = res.nextIdx;
      } else {
        i += 1;
      }
    }
  }

  if (blocks.length === 0) {
    blocks.push(createParagraph(''));
  }

  return {
    title,
    sourceFormat: 'hwp',
    sourceFileName: fileName,
    pageSetup,
    blocks,
    warnings,
    metadata: {
      originalHwpVersion: versionStr,
      sectionCount: sectionEntries.length,
    },
  };
}
