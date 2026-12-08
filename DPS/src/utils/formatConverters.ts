/**
 * Copyright 2026 Dotori Tools
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import { Document as DocxDocument, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, PageBreak } from 'docx';
import * as XLSX from 'xlsx';
import { PDFDocument } from 'pdf-lib';
import { extractPdfTextByPage, convertToPdfA, createPdfFromTextLines } from './pdfEngine';

export type ExportFormatId =
  | 'png'
  | 'jpeg'
  | 'webp'
  | 'bmp'
  | 'gif'
  | 'tiff'
  | 'docx'
  | 'xlsx'
  | 'pptx'
  | 'hwpx'
  | 'txt'
  | 'md'
  | 'rtf'
  | 'html'
  | 'csv'
  | 'epub'
  | 'pdfa';

function base64ToUint8(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/**
 * Pure-TS 24-bit uncompressed BMP encoder from Canvas ImageData
 */
function encodeImageDataToBmp(imageData: ImageData): Uint8Array {
  const { width, height, data } = imageData;
  const rowSize = Math.floor((24 * width + 31) / 32) * 4;
  const pixelArraySize = rowSize * height;
  const fileSize = 54 + pixelArraySize;
  const buf = new ArrayBuffer(fileSize);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  // BITMAPFILEHEADER
  view.setUint8(0, 0x42); // 'B'
  view.setUint8(1, 0x4d); // 'M'
  view.setUint32(2, fileSize, true);
  view.setUint32(10, 54, true);

  // BITMAPINFOHEADER
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  view.setUint32(34, pixelArraySize, true);

  for (let y = 0; y < height; y++) {
    const srcRow = (height - 1 - y) * width * 4;
    const dstRow = 54 + y * rowSize;
    for (let x = 0; x < width; x++) {
      const si = srcRow + x * 4;
      const di = dstRow + x * 3;
      bytes[di] = data[si + 2];     // B
      bytes[di + 1] = data[si + 1]; // G
      bytes[di + 2] = data[si];     // R
    }
  }
  return bytes;
}

/**
 * Pure-TS Baseline Uncompressed RGB TIFF encoder from Canvas ImageData
 */
function encodeImageDataToTiff(imageData: ImageData): Uint8Array {
  const { width, height, data } = imageData;
  const rgbLen = width * height * 3;
  const ifdOffset = 8 + rgbLen;
  const numEntries = 10;
  const extraOffset = ifdOffset + 2 + numEntries * 12 + 4;
  const totalSize = extraOffset + 24; // BPS(6) + XRes(8) + YRes(8)

  const buf = new ArrayBuffer(totalSize);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  // Little-endian TIFF header "II" + 42 + IFD offset
  view.setUint8(0, 0x49);
  view.setUint8(1, 0x49);
  view.setUint16(2, 42, true);
  view.setUint32(4, ifdOffset, true);

  // Write RGB pixels
  let p = 8;
  for (let i = 0; i < data.length; i += 4) {
    bytes[p++] = data[i];
    bytes[p++] = data[i + 1];
    bytes[p++] = data[i + 2];
  }

  // Extra data: BitsPerSample [8,8,8] at extraOffset
  const bpsOffset = extraOffset;
  view.setUint16(bpsOffset, 8, true);
  view.setUint16(bpsOffset + 2, 8, true);
  view.setUint16(bpsOffset + 4, 8, true);
  const xresOffset = bpsOffset + 6;
  view.setUint32(xresOffset, 150, true);
  view.setUint32(xresOffset + 4, 1, true);
  const yresOffset = xresOffset + 8;
  view.setUint32(yresOffset, 150, true);
  view.setUint32(yresOffset + 4, 1, true);

  // Write IFD
  view.setUint16(ifdOffset, numEntries, true);
  let e = ifdOffset + 2;
  const writeTag = (tag: number, type: number, count: number, val: number) => {
    view.setUint16(e, tag, true);
    view.setUint16(e + 2, type, true);
    view.setUint32(e + 4, count, true);
    if (type === 3 && count === 1) view.setUint16(e + 8, val, true);
    else view.setUint32(e + 8, val, true);
    e += 12;
  };

  writeTag(256, 4, 1, width);          // ImageWidth
  writeTag(257, 4, 1, height);         // ImageLength
  writeTag(258, 3, 3, bpsOffset);      // BitsPerSample
  writeTag(259, 3, 1, 1);              // Compression = None
  writeTag(262, 3, 1, 2);              // PhotometricInterpretation = RGB
  writeTag(273, 4, 1, 8);              // StripOffsets
  writeTag(277, 3, 1, 3);              // SamplesPerPixel
  writeTag(278, 4, 1, height);         // RowsPerStrip
  writeTag(279, 4, 1, rgbLen);         // StripByteCounts
  writeTag(282, 5, 1, xresOffset);     // XResolution
  view.setUint32(e, 0, true);          // Next IFD = 0

  return bytes;
}

/**
 * Pure-TS GIF89a encoder (6x6x6 web-safe palette quantization + uncompressed LZW blocks)
 */
function encodeImageDataToGif(imageData: ImageData): Uint8Array {
  const { width, height, data } = imageData;
  const out: number[] = [];
  const pushStr = (s: string) => { for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i)); };
  const pushU16 = (v: number) => { out.push(v & 0xff, (v >> 8) & 0xff); };

  // Header + Logical Screen Descriptor (256 colors = 8-bit GCT)
  pushStr('GIF89a');
  pushU16(width);
  pushU16(height);
  out.push(0xf7, 0x00, 0x00); // GCT flag=1, res=7, sort=0, size=7 (2^(7+1)=256)

  // 216 web-safe cube + 40 grayscale entries = 256 palette colors
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        out.push(r * 51, g * 51, b * 51);
      }
    }
  }
  for (let i = 0; i < 40; i++) {
    const v = Math.round((i / 39) * 255);
    out.push(v, v, v);
  }

  // Image Descriptor
  out.push(0x2c);
  pushU16(0);
  pushU16(0);
  pushU16(width);
  pushU16(height);
  out.push(0x00);

  // Uncompressed LZW stream (8-bit min code size, ClearCode=256, EOI=257)
  // Using 9-bit fixed codes emitting ClearCode frequently keeps decoder buffers tiny & 100% compliant
  out.push(8); // LZW Minimum Code Size

  const bitWriter: number[] = [];
  let bitBuf = 0;
  let bitCount = 0;
  const emit9 = (code: number) => {
    bitBuf |= code << bitCount;
    bitCount += 9;
    while (bitCount >= 8) {
      bitWriter.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCount -= 8;
    }
  };

  emit9(256); // ClearCode
  let sinceClear = 0;
  const totalPixels = width * height;
  for (let p = 0; p < totalPixels; p++) {
    const idx = p * 4;
    const r = Math.round((data[idx] / 255) * 5);
    const g = Math.round((data[idx + 1] / 255) * 5);
    const b = Math.round((data[idx + 2] / 255) * 5);
    emit9(r * 36 + g * 6 + b);
    sinceClear++;
    if (sinceClear >= 240 && p < totalPixels - 1) {
      emit9(256); // Reset dict before exceeding 9-bit code limit (512)
      sinceClear = 0;
    }
  }
  emit9(257); // EOI
  if (bitCount > 0) bitWriter.push(bitBuf & 0xff);

  // Split into <=255 byte GIF sub-blocks
  for (let i = 0; i < bitWriter.length; i += 255) {
    const slice = bitWriter.slice(i, i + 255);
    out.push(slice.length, ...slice);
  }
  out.push(0x00); // Block terminator
  out.push(0x3b); // GIF trailer
  return new Uint8Array(out);
}

/**
 * Render each page to canvas & export in PNG, JPG, WebP, BMP, GIF, or TIFF packaged as ZIP (or single file if 1 page)
 */
export async function exportPdfToImages(
  pdfData: Uint8Array,
  format: 'png' | 'jpeg' | 'webp' | 'bmp' | 'gif' | 'tiff',
  scale: number,
  baseName: string,
  password?: string
): Promise<{ blob: Blob; fileName: string; mime: string }> {
  const loadingTask = pdfjsLib.getDocument({ data: pdfData.slice(), password });
  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;

  const zip = new JSZip();
  const ext = format === 'jpeg' ? 'jpg' : format;
  const stem = baseName.replace(/\.pdf$/i, '');

  let singleFileBytes: Uint8Array | null = null;

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d')!;
    if (format !== 'png') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    await page.render({ canvasContext: ctx, viewport }).promise;

    let fileBytes: Uint8Array;
    if (format === 'bmp') {
      fileBytes = encodeImageDataToBmp(ctx.getImageData(0, 0, canvas.width, canvas.height));
    } else if (format === 'tiff') {
      fileBytes = encodeImageDataToTiff(ctx.getImageData(0, 0, canvas.width, canvas.height));
    } else if (format === 'gif') {
      fileBytes = encodeImageDataToGif(ctx.getImageData(0, 0, canvas.width, canvas.height));
    } else {
      const mime = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
      const dataUrl = canvas.toDataURL(mime, 0.92);
      fileBytes = base64ToUint8(dataUrl.split(',')[1]);
    }

    if (numPages === 1) singleFileBytes = fileBytes;
    zip.file(`${stem}_page_${String(i).padStart(3, '0')}.${ext}`, fileBytes);
  }

  if (numPages === 1 && singleFileBytes) {
    const mimeMap: Record<string, string> = {
      png: 'image/png',
      jpeg: 'image/jpeg',
      webp: 'image/webp',
      bmp: 'image/bmp',
      gif: 'image/gif',
      tiff: 'image/tiff',
    };
    return {
      blob: new Blob([singleFileBytes.buffer as ArrayBuffer], { type: mimeMap[format] }),
      fileName: `${stem}.${ext}`,
      mime: mimeMap[format],
    };
  }

  return {
    blob: await zip.generateAsync({ type: 'blob' }),
    fileName: `${stem}_${ext}_images.zip`,
    mime: 'application/zip',
  };
}

function escapeXml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRtfUnicode(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (text[i] === '\\' || text[i] === '{' || text[i] === '}') {
      out += '\\' + text[i];
    } else if (text[i] === '\n') {
      out += '\\par\n';
    } else if (code < 128) {
      out += text[i];
    } else {
      const signed = code > 32767 ? code - 65536 : code;
      out += `\\u${signed}?`;
    }
  }
  return out;
}

/**
 * Render PDF pages into scaled PNG buffers + dimensions (for DOCX/PPTX/HTML/EPUB)
 */
async function renderAllPagesAsPng(
  pdfData: Uint8Array,
  scale: number,
  password?: string
): Promise<Array<{ pageNumber: number; bytes: Uint8Array; dataUrl: string; width: number; height: number }>> {
  const loadingTask = pdfjsLib.getDocument({ data: pdfData.slice(), password });
  const pdf = await loadingTask.promise;
  const pages: Array<{ pageNumber: number; bytes: Uint8Array; dataUrl: string; width: number; height: number }> = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    const dataUrl = canvas.toDataURL('image/png');
    pages.push({
      pageNumber: i,
      bytes: base64ToUint8(dataUrl.split(',')[1]),
      dataUrl,
      width: canvas.width,
      height: canvas.height,
    });
  }
  return pages;
}

/**
 * Unified 18-format PDF Exporter
 */
export async function exportPdfToFormat(
  pdfData: Uint8Array,
  format: ExportFormatId,
  baseName: string,
  options?: { scale?: number; includePageImagesInDoc?: boolean; password?: string }
): Promise<{ blob: Blob; fileName: string; mime: string }> {
  const stem = baseName.replace(/\.pdf$/i, '');
  const scale = options?.scale || 2.0;
  const password = options?.password;

  if (format === 'png' || format === 'jpeg' || format === 'webp' || format === 'bmp' || format === 'gif' || format === 'tiff') {
    return exportPdfToImages(pdfData, format, scale, baseName, password);
  }

  if (format === 'pdfa') {
    const pdfaBytes = await convertToPdfA(pdfData, '1');
    return {
      blob: new Blob([pdfaBytes.buffer as ArrayBuffer], { type: 'application/pdf' }),
      fileName: `${stem}_PDFA.pdf`,
      mime: 'application/pdf',
    };
  }

  const pageTexts = await extractPdfTextByPage(pdfData, password);

  if (format === 'txt') {
    const txt = pageTexts.map((p) => `=== Page ${p.pageNumber} ===\n${p.text}`).join('\n\n');
    return {
      blob: new Blob(['\uFEFF' + txt], { type: 'text/plain;charset=utf-8' }),
      fileName: `${stem}.txt`,
      mime: 'text/plain',
    };
  }

  if (format === 'md') {
    const md = `# ${stem}\n\n` + pageTexts.map((p) => `## Page ${p.pageNumber}\n\n${p.text}`).join('\n\n---\n\n');
    return {
      blob: new Blob(['\uFEFF' + md], { type: 'text/markdown;charset=utf-8' }),
      fileName: `${stem}.md`,
      mime: 'text/markdown',
    };
  }

  if (format === 'rtf') {
    const body = pageTexts
      .map((p) => `{\\b Page ${p.pageNumber}}\\par\n${toRtfUnicode(p.text)}\\par\\page\n`)
      .join('');
    const rtf = `{\\rtf1\\ansi\\ansicpg949\\deff0{\\fonttbl{\\f0 Malgun Gothic;}}\n\\f0\\fs22\n${body}}`;
    return {
      blob: new Blob([rtf], { type: 'application/rtf' }),
      fileName: `${stem}.rtf`,
      mime: 'application/rtf',
    };
  }

  if (format === 'csv') {
    const rows: string[] = ['Page,Line,Content'];
    for (const p of pageTexts) {
      p.lines.forEach((line, idx) => {
        rows.push(`${p.pageNumber},${idx + 1},"${line.replace(/"/g, '""')}"`);
      });
    }
    return {
      blob: new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' }),
      fileName: `${stem}.csv`,
      mime: 'text/csv',
    };
  }

  if (format === 'xlsx') {
    const wb = XLSX.utils.book_new();
    const summaryData = pageTexts.flatMap((p) =>
      p.lines.map((line, idx) => ({
        Page: p.pageNumber,
        Line: idx + 1,
        Text: line,
        Columns: line.split(/\s{2,}|\t/).join(' | '),
      }))
    );
    const ws = XLSX.utils.json_to_sheet(summaryData.length > 0 ? summaryData : [{ Page: 1, Line: 1, Text: '(Empty PDF)' }]);
    XLSX.utils.book_append_sheet(wb, ws, 'PDF Content');

    for (const p of pageTexts.slice(0, 20)) {
      const sheetRows = p.lines.map((line) => line.split(/\s{2,}|\t/));
      const pws = XLSX.utils.aoa_to_sheet(sheetRows.length > 0 ? sheetRows : [['(No selectable text)']]);
      XLSX.utils.book_append_sheet(wb, pws, `Page_${p.pageNumber}`);
    }
    const outArr = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return {
      blob: new Blob([outArr], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
      fileName: `${stem}.xlsx`,
      mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    };
  }

  if (format === 'docx') {
    const pageImages = options?.includePageImagesInDoc !== false ? await renderAllPagesAsPng(pdfData, 1.5, password) : [];
    const children: Paragraph[] = [
      new Paragraph({
        text: stem,
        heading: HeadingLevel.HEADING_1,
      }),
    ];

    for (let i = 0; i < pageTexts.length; i++) {
      const pt = pageTexts[i];
      children.push(
        new Paragraph({
          text: `Page ${pt.pageNumber}`,
          heading: HeadingLevel.HEADING_2,
        })
      );
      if (pt.lines.length > 0) {
        for (const line of pt.lines) {
          children.push(new Paragraph({ children: [new TextRun({ text: line, size: 22 })] }));
        }
      }
      const imgInfo = pageImages[i];
      if (imgInfo) {
        const targetW = 540;
        const targetH = Math.round((imgInfo.height / Math.max(1, imgInfo.width)) * targetW);
        children.push(
          new Paragraph({
            children: [
              new ImageRun({
                data: imgInfo.bytes,
                transformation: { width: targetW, height: targetH },
                type: 'png',
              }),
            ],
          })
        );
      }
      if (i < pageTexts.length - 1) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
      }
    }

    const doc = new DocxDocument({
      creator: 'Dotori PDF Studio',
      title: stem,
      sections: [{ children }],
    });
    const blob = await Packer.toBlob(doc);
    return {
      blob,
      fileName: `${stem}.docx`,
      mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
  }

  if (format === 'html') {
    const pageImages = await renderAllPagesAsPng(pdfData, 1.5, password);
    const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeXml(stem)}</title>
<style>
  body { font-family: 'Malgun Gothic', sans-serif; background: #f1f5f9; color: #0f172a; margin: 0; padding: 24px; }
  .doc { max-width: 900px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }
  .page { background: #fff; border-radius: 12px; padding: 20px; box-shadow: 0 4px 16px rgba(15,23,42,.08); }
  .page h3 { margin: 0 0 12px; font-size: 13px; color: #64748b; }
  .page img { width: 100%; height: auto; border: 1px solid #e2e8f0; border-radius: 8px; }
  .text { margin-top: 12px; padding: 12px; background: #f8fafc; border-radius: 8px; white-space: pre-wrap; font-size: 13px; line-height: 1.6; }
</style>
</head>
<body>
<div class="doc">
  <h1>${escapeXml(stem)}</h1>
  ${pageTexts
    .map((pt, i) => {
      const imgTag = pageImages[i] ? `<img src="${pageImages[i].dataUrl}" alt="Page ${pt.pageNumber}" />` : '';
      const txtTag = pt.text.trim() ? `<div class="text">${escapeXml(pt.text)}</div>` : '';
      return `<section class="page"><h3>Page ${pt.pageNumber}</h3>${imgTag}${txtTag}</section>`;
    })
    .join('\n')}
</div>
</body>
</html>`;
    return {
      blob: new Blob([html], { type: 'text/html;charset=utf-8' }),
      fileName: `${stem}.html`,
      mime: 'text/html',
    };
  }

  if (format === 'hwpx') {
    // Valid OWPML (.hwpx) ZIP+XML package compatible with Hancom Office Hangul
    const zip = new JSZip();
    zip.file('mimetype', 'application/hwp+zip', { compression: 'STORE' });
    zip.file(
      'version.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><hv:HCFVersion xmlns:hv="http://www.hancom.co.kr/hwpml/2011/version" targetApplication="WORDPROCESSOR" major="5" minor="1" micro="0" buildNumber="0" os="1" xmlVersion="1.4" application="Dotori PDF Studio" appVersion="1.0"/>`
    );
    zip.file(
      'META-INF/container.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><ocf:container xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container"><ocf:rootfiles><ocf:rootfile full-path="Contents/content.hpf" media-type="application/hwpml-package+xml"/></ocf:rootfiles></ocf:container>`
    );
    zip.file(
      'META-INF/manifest.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"/>`
    );
    zip.file(
      'Contents/header.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><hh:head xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head" version="1.4" secCnt="1"><hh:beginNum page="1" footnote="1" endnote="1" pic="1" tbl="1" equation="1"/></hh:head>`
    );

    const paragraphsXml = pageTexts
      .flatMap((pt) => {
        const lines = pt.lines.length > 0 ? pt.lines : [`[Page ${pt.pageNumber}]`];
        return lines.map(
          (line, idx) =>
            `<hp:p id="${pt.pageNumber * 1000 + idx}" paraPrIDRef="0" styleIDRef="0" pageBreak="${idx === 0 && pt.pageNumber > 1 ? 1 : 0}" columnBreak="0" merged="0"><hp:run charPrIDRef="0"><hp:t>${escapeXml(line)}</hp:t></hp:run></hp:p>`
        );
      })
      .join('\n');

    zip.file(
      'Contents/section0.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><hs:sec xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph">${paragraphsXml}</hs:sec>`
    );
    zip.file(
      'Contents/content.hpf',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><opf:package xmlns:opf="http://www.idpf.org/2007/opf/" version="" unique-identifier="" id=""><opf:metadata><opf:title>${escapeXml(stem)}</opf:title><opf:language>ko</opf:language></opf:metadata><opf:manifest><opf:item id="header" href="Contents/header.xml" media-type="application/xml"/><opf:item id="section0" href="Contents/section0.xml" media-type="application/xml"/></opf:manifest><opf:spine><opf:itemref idref="header" linear="yes"/><opf:itemref idref="section0" linear="yes"/></opf:spine></opf:package>`
    );
    return {
      blob: await zip.generateAsync({ type: 'blob' }),
      fileName: `${stem}.hwpx`,
      mime: 'application/vnd.hancom.hwpx',
    };
  }

  if (format === 'epub') {
    const pageImages = await renderAllPagesAsPng(pdfData, 1.4, password);
    const zip = new JSZip();
    zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
    zip.file(
      'META-INF/container.xml',
      `<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`
    );

    const manifestItems: string[] = [
      '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
    ];
    const spineItems: string[] = [];
    const navLis: string[] = [];

    for (let i = 0; i < pageTexts.length; i++) {
      const pt = pageTexts[i];
      const imgFile = `img_${i + 1}.png`;
      const xhtmlFile = `page_${i + 1}.xhtml`;
      if (pageImages[i]) {
        zip.file(`OEBPS/${imgFile}`, pageImages[i].bytes);
        manifestItems.push(`<item id="img${i + 1}" href="${imgFile}" media-type="image/png"/>`);
      }
      manifestItems.push(`<item id="p${i + 1}" href="${xhtmlFile}" media-type="application/xhtml+xml"/>`);
      spineItems.push(`<itemref idref="p${i + 1}"/>`);
      navLis.push(`<li><a href="${xhtmlFile}">Page ${pt.pageNumber}</a></li>`);

      zip.file(
        `OEBPS/${xhtmlFile}`,
        `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml"><head><title>Page ${pt.pageNumber}</title></head>
<body style="font-family:sans-serif;margin:16px;">
  ${pageImages[i] ? `<div style="text-align:center;"><img src="${imgFile}" style="max-width:100%;height:auto;" alt="Page ${pt.pageNumber}"/></div>` : ''}
  ${pt.text.trim() ? `<pre style="white-space:pre-wrap;font-family:sans-serif;">${escapeXml(pt.text)}</pre>` : ''}
</body></html>`
      );
    }

    zip.file(
      'OEBPS/nav.xhtml',
      `<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>TOC</title></head><body><nav epub:type="toc"><h1>${escapeXml(stem)}</h1><ol>${navLis.join('')}</ol></nav></body></html>`
    );
    zip.file(
      'OEBPS/content.opf',
      `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="uid">urn:uuid:dotori-${Date.now()}</dc:identifier>
    <dc:title>${escapeXml(stem)}</dc:title>
    <dc:language>ko</dc:language>
    <meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/, 'Z')}</meta>
  </metadata>
  <manifest>${manifestItems.join('\n')}</manifest>
  <spine>${spineItems.join('\n')}</spine>
</package>`
    );

    return {
      blob: await zip.generateAsync({ type: 'blob' }),
      fileName: `${stem}.epub`,
      mime: 'application/epub+zip',
    };
  }

  // PPTX (OOXML Presentation: 1 slide per PDF page with full slide image)
  const pageImages = await renderAllPagesAsPng(pdfData, 1.5, password);
  const zip = new JSZip();

  const slideCount = Math.max(1, pageImages.length);
  const slideOverrides = Array.from({ length: slideCount }, (_, i) =>
    `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
  ).join('');

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  <Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>
  <Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>
  ${slideOverrides}
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`
  );

  const presRels = Array.from({ length: slideCount }, (_, i) =>
    `<Relationship Id="rId${i + 10}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i + 1}.xml"/>`
  ).join('');
  zip.file(
    'ppt/_rels/presentation.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>
  ${presRels}
</Relationships>`
  );

  const sldIdLst = Array.from({ length: slideCount }, (_, i) =>
    `<p:sldId id="${256 + i}" r:id="rId${i + 10}"/>`
  ).join('');
  zip.file(
    'ppt/presentation.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>
  <p:sldIdLst>${sldIdLst}</p:sldIdLst>
  <p:sldSz cx="12192000" cy="6858000"/>
  <p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`
  );

  zip.file(
    'ppt/slideMasters/slideMaster1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>
  <p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
  <p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>
</p:sldMaster>`
  );
  zip.file(
    'ppt/slideMasters/_rels/slideMaster1.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`
  );
  zip.file(
    'ppt/slideLayouts/slideLayout1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1">
  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>
</p:sldLayout>`
  );
  zip.file(
    'ppt/slideLayouts/_rels/slideLayout1.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
</Relationships>`
  );

  for (let i = 0; i < slideCount; i++) {
    const imgInfo = pageImages[i];
    const slideW = 12192000;
    const slideH = 6858000;
    let cx = slideW;
    let cy = slideH;
    if (imgInfo) {
      zip.file(`ppt/media/image${i + 1}.png`, imgInfo.bytes);
      const ratio = imgInfo.width / Math.max(1, imgInfo.height);
      cy = slideH;
      cx = Math.min(slideW, Math.round(cy * ratio));
    }
    const offX = Math.round((slideW - cx) / 2);

    zip.file(
      `ppt/slides/_rels/slide${i + 1}.xml.rels`,
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
  ${imgInfo ? `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image${i + 1}.png"/>` : ''}
</Relationships>`
    );

    zip.file(
      `ppt/slides/slide${i + 1}.xml`,
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
    <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    ${imgInfo ? `<p:pic>
      <p:nvPicPr><p:cNvPr id="2" name="Page${i + 1}"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr>
      <p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>
      <p:spPr><a:xfrm><a:off x="${offX}" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
    </p:pic>` : ''}
  </p:spTree></p:cSld>
</p:sld>`
    );
  }

  return {
    blob: await zip.generateAsync({ type: 'blob' }),
    fileName: `${stem}.pptx`,
    mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  };
}

/**
 * Reverse Conversion: Convert TXT / MD / HTML / RTF / CSV / XLSX / DOCX / HWPX / Images -> PDF
 */
export async function convertExternalFilesToPdf(files: File[]): Promise<Uint8Array> {
  const outDoc = await PDFDocument.create();

  for (const file of files) {
    const lower = file.name.toLowerCase();

    // Image files
    if (/\.(png|jpe?g|webp|bmp|gif|svg)$/i.test(lower) || file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const i = new Image();
          i.onload = () => resolve(i);
          i.onerror = reject;
          i.src = url;
        });
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 800;
        canvas.height = img.naturalHeight || 600;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const pngBytes = base64ToUint8(canvas.toDataURL('image/png').split(',')[1]);
        const embedded = await outDoc.embedPng(pngBytes);
        const page = outDoc.addPage([canvas.width, canvas.height]);
        page.drawImage(embedded, { x: 0, y: 0, width: canvas.width, height: canvas.height });
      } finally {
        URL.revokeObjectURL(url);
      }
      continue;
    }

    // Existing PDF files
    if (lower.endsWith('.pdf')) {
      const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const copied = await outDoc.copyPages(src, src.getPageIndices());
      copied.forEach((p) => outDoc.addPage(p));
      continue;
    }

    // Extract text from document formats
    let extractedText = '';
    if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      extractedText = wb.SheetNames.map((name) => {
        const csv = XLSX.utils.sheet_to_csv(wb.Sheets[name]);
        return `[Sheet: ${name}]\n${csv}`;
      }).join('\n\n');
    } else if (lower.endsWith('.docx')) {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const docXml = await zip.file('word/document.xml')?.async('string');
      if (docXml) {
        const parser = new DOMParser();
        const xml = parser.parseFromString(docXml, 'application/xml');
        const paras = Array.from(xml.getElementsByTagName('w:p'));
        extractedText = paras.map((p) => p.textContent || '').join('\n');
      }
    } else if (lower.endsWith('.hwpx')) {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const secFiles = Object.keys(zip.files).filter((k) => /Contents\/section\d+\.xml$/i.test(k)).sort();
      const parts: string[] = [];
      for (const sf of secFiles) {
        const xmlStr = await zip.file(sf)?.async('string');
        if (xmlStr) {
          const parser = new DOMParser();
          const xml = parser.parseFromString(xmlStr, 'application/xml');
          const ps = Array.from(xml.getElementsByTagName('hp:p'));
          parts.push(ps.map((p) => p.textContent || '').join('\n'));
        }
      }
      extractedText = parts.join('\n\n');
    } else if (lower.endsWith('.html') || lower.endsWith('.htm')) {
      const raw = await file.text();
      const doc = new DOMParser().parseFromString(raw, 'text/html');
      extractedText = doc.body?.innerText || doc.body?.textContent || raw;
    } else if (lower.endsWith('.rtf')) {
      const raw = await file.text();
      extractedText = raw
        .replace(/\\u(-?\d+)\??/g, (_, num) => {
          const code = parseInt(num, 10);
          return String.fromCharCode(code < 0 ? code + 65536 : code);
        })
        .replace(/\\par\b/g, '\n')
        .replace(/\\[a-z]+-?\d*\s?/g, '')
        .replace(/[{}]/g, '');
    } else {
      extractedText = await file.text();
    }

    const docPdfBytes = await createPdfFromTextLines(file.name, extractedText || '(Empty document)');
    const subDoc = await PDFDocument.load(docPdfBytes);
    const copied = await outDoc.copyPages(subDoc, subDoc.getPageIndices());
    copied.forEach((p) => outDoc.addPage(p));
  }

  return await outDoc.save();
}
