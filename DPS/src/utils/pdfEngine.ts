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
import {
  PDFDocument,
  PDFName,
  PDFArray,
  PDFString,
  degrees,
  rgb,
  StandardFonts,
  LineCapStyle,
} from 'pdf-lib';
import { encryptPDF } from '@pdfsmaller/pdf-encrypt-lite';
import JSZip from 'jszip';
import {
  PDFPageInfo,
  LoadedFile,
  CreatePdfConfig,
  PaperSize,
  EditorAnnotation,
  HeaderFooterConfig,
  WatermarkConfig,
  BackgroundConfig,
  CustomFormField,
  DetectedFormField,
  RedactionBox,
  PdfMetadataInfo,
  BookmarkNode,
  OcrPageResult,
} from '../types';

if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = './pdf.worker.min.mjs';
}

const PAPER_DIMENSIONS: Record<PaperSize, [number, number]> = {
  A4: [595.28, 841.89],
  A3: [841.89, 1190.55],
  A5: [419.53, 595.28],
  B5: [498.9, 708.66],
  Letter: [612, 792],
  Legal: [612, 1008],
};

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = (hex || '#111827').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return [isNaN(r) ? 0 : r, isNaN(g) ? 0 : g, isNaN(b) ? 0 : b];
}

function dataUrlToUint8Array(dataUrl: string): { bytes: Uint8Array; isJpeg: boolean } {
  const parts = dataUrl.split(',');
  const header = parts[0] || '';
  const base64 = parts[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return {
    bytes,
    isJpeg: header.includes('image/jpeg') || header.includes('image/jpg'),
  };
}

/**
 * Render crisp Unicode/Korean text to transparent PNG bytes via high-DPI HTML5 Canvas.
 * Ensures CJK characters never trigger pdf-lib WinAnsi encoding errors.
 */
function renderUnicodeTextToPng(options: {
  text: string;
  fontSize: number;
  color: string;
  bgColor?: string;
  fontFamily?: string;
  bold?: boolean;
  italic?: boolean;
  maxWidthPt?: number;
  opacity?: number;
  padding?: number;
}): { bytes: Uint8Array; widthPt: number; heightPt: number } {
  const scale = 3;
  const fontSize = Math.max(8, options.fontSize || 14);
  const padding = options.padding ?? 4;
  const fontFamily = options.fontFamily || '"Malgun Gothic", "Noto Sans KR", "Apple SD Gothic Neo", sans-serif';
  const weight = options.bold ? 'bold' : 'normal';
  const style = options.italic ? 'italic' : 'normal';
  const fontStr = `${style} ${weight} ${fontSize * scale}px ${fontFamily}`;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d')!;
  mCtx.font = fontStr;

  const rawLines = options.text.replace(/\r/g, '').split('\n');
  const wrappedLines: string[] = [];
  const maxContentPx = options.maxWidthPt ? (options.maxWidthPt - padding * 2) * scale : Infinity;

  for (const line of rawLines) {
    if (!isFinite(maxContentPx) || mCtx.measureText(line).width <= maxContentPx) {
      wrappedLines.push(line);
    } else {
      let current = '';
      for (const ch of line) {
        const test = current + ch;
        if (mCtx.measureText(test).width > maxContentPx && current.length > 0) {
          wrappedLines.push(current);
          current = ch;
        } else {
          current = test;
        }
      }
      if (current) wrappedLines.push(current);
    }
  }
  if (wrappedLines.length === 0) wrappedLines.push('');

  const lineHeightPx = Math.ceil(fontSize * 1.35 * scale);
  let maxTextPx = 10 * scale;
  for (const l of wrappedLines) {
    const w = mCtx.measureText(l).width;
    if (w > maxTextPx) maxTextPx = w;
  }

  const canvasW = Math.ceil(
    (isFinite(maxContentPx) ? Math.max(maxContentPx, maxTextPx) : maxTextPx) + padding * 2 * scale
  );
  const canvasH = Math.ceil(wrappedLines.length * lineHeightPx + padding * 2 * scale);

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(4, canvasW);
  canvas.height = Math.max(4, canvasH);
  const ctx = canvas.getContext('2d')!;

  if (options.bgColor && options.bgColor !== 'transparent') {
    ctx.fillStyle = options.bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.globalAlpha = options.opacity ?? 1;
  ctx.font = fontStr;
  ctx.fillStyle = options.color || '#111827';
  ctx.textBaseline = 'top';

  wrappedLines.forEach((line, idx) => {
    ctx.fillText(line, padding * scale, padding * scale + idx * lineHeightPx);
  });

  const dataUrl = canvas.toDataURL('image/png');
  const { bytes } = dataUrlToUint8Array(dataUrl);
  return {
    bytes,
    widthPt: canvas.width / scale,
    heightPt: canvas.height / scale,
  };
}

/**
 * Render a single PDF page to PNG/JPEG dataUrl
 */
export async function renderPageThumbnail(
  pdfData: Uint8Array,
  pageNumber: number,
  scale: number = 0.5,
  password?: string
): Promise<{ dataUrl: string; width: number; height: number }> {
  const loadingTask = pdfjsLib.getDocument({ data: pdfData.slice(), password });
  const pdf = await loadingTask.promise;
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));

  if (context) {
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: context, viewport }).promise;
  }

  return {
    dataUrl: canvas.toDataURL('image/png', 0.9),
    width: viewport.width,
    height: viewport.height,
  };
}

/**
 * Convert an HTMLImageElement or Blob/File image of any browser-supported format (PNG/JPG/BMP/GIF/WebP/SVG) to PNG bytes
 */
async function imageFileToPngBytes(file: File): Promise<{ pngBytes: Uint8Array; width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const w = img.naturalWidth || 800;
    const h = img.naturalHeight || 600;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/png');
    return { pngBytes: dataUrlToUint8Array(dataUrl).bytes, width: w, height: h };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Generate a multi-page A4 PDF from plain UTF-8 text (Korean/CJK supported)
 */
export async function createPdfFromTextLines(title: string, textContent: string, fontSize = 11): Promise<Uint8Array> {
  return createBlankOrTemplatePdf({
    pageSize: 'A4',
    orientation: 'portrait',
    pattern: 'blank',
    pageCount: 1,
    title,
    bodyText: textContent,
    fontSize,
  });
}

/**
 * Create a new PDF document from scratch with templates or Korean body text
 */
export async function createBlankOrTemplatePdf(config: CreatePdfConfig): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  if (config.title) pdfDoc.setTitle(config.title);
  pdfDoc.setCreator('Dotori PDF Studio (DPF)');

  const [baseW, baseH] = PAPER_DIMENSIONS[config.pageSize] || PAPER_DIMENSIONS.A4;
  const pageW = config.orientation === 'landscape' ? baseH : baseW;
  const pageH = config.orientation === 'landscape' ? baseW : baseH;

  const hasText = Boolean(config.bodyText && config.bodyText.trim().length > 0);
  const scale = 2.5;
  const marginPt = 44;
  const lineSpacingPt = Math.max(16, (config.fontSize || 12) * 1.6);

  // Split text into paginated chunks if bodyText is provided
  let textPages: string[][] = [];
  if (hasText) {
    const measureCanvas = document.createElement('canvas');
    const ctx = measureCanvas.getContext('2d')!;
    ctx.font = `${(config.fontSize || 12) * scale}px "Malgun Gothic", "Noto Sans KR", sans-serif`;
    const maxLinePx = (pageW - marginPt * 2) * scale;
    const allWrapped: string[] = [];

    for (const para of config.bodyText.replace(/\r/g, '').split('\n')) {
      if (!para) {
        allWrapped.push('');
        continue;
      }
      let cur = '';
      for (const ch of para) {
        const next = cur + ch;
        if (ctx.measureText(next).width > maxLinePx && cur.length > 0) {
          allWrapped.push(cur);
          cur = ch;
        } else {
          cur = next;
        }
      }
      if (cur) allWrapped.push(cur);
    }

    const linesPerPage = Math.max(10, Math.floor((pageH - marginPt * 2) / lineSpacingPt));
    for (let i = 0; i < allWrapped.length; i += linesPerPage) {
      textPages.push(allWrapped.slice(i, i + linesPerPage));
    }
  }

  const totalPages = Math.max(config.pageCount || 1, textPages.length || 1);

  for (let p = 0; p < totalPages; p++) {
    const page = pdfDoc.addPage([pageW, pageH]);

    // Draw background pattern
    if (config.pattern === 'lined') {
      const gap = 24;
      for (let y = pageH - marginPt; y >= marginPt; y -= gap) {
        page.drawLine({
          start: { x: marginPt, y },
          end: { x: pageW - marginPt, y },
          thickness: 0.6,
          color: rgb(0.82, 0.86, 0.92),
        });
      }
    } else if (config.pattern === 'grid') {
      const gap = 20;
      for (let x = marginPt; x <= pageW - marginPt; x += gap) {
        page.drawLine({
          start: { x, y: marginPt },
          end: { x, y: pageH - marginPt },
          thickness: 0.4,
          color: rgb(0.85, 0.88, 0.93),
        });
      }
      for (let y = marginPt; y <= pageH - marginPt; y += gap) {
        page.drawLine({
          start: { x: marginPt, y },
          end: { x: pageW - marginPt, y },
          thickness: 0.4,
          color: rgb(0.85, 0.88, 0.93),
        });
      }
    } else if (config.pattern === 'dotted') {
      const gap = 20;
      for (let x = marginPt; x <= pageW - marginPt; x += gap) {
        for (let y = marginPt; y <= pageH - marginPt; y += gap) {
          page.drawCircle({
            x,
            y,
            size: 0.8,
            color: rgb(0.72, 0.76, 0.82),
          });
        }
      }
    } else if (config.pattern === 'manuscript') {
      // 원고지 20x15 스타일
      const cols = 20;
      const cellW = (pageW - marginPt * 2) / cols;
      const cellH = cellW * 1.15;
      let y = pageH - marginPt - cellH;
      while (y >= marginPt) {
        for (let c = 0; c < cols; c++) {
          page.drawRectangle({
            x: marginPt + c * cellW,
            y,
            width: cellW,
            height: cellH,
            borderWidth: 0.5,
            borderColor: rgb(0.92, 0.55, 0.55),
          });
        }
        y -= cellH + 5;
      }
    }

    // Draw text overlay if present for this page
    const pageLines = textPages[p];
    if (pageLines && pageLines.length > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(pageW * scale);
      canvas.height = Math.round(pageH * scale);
      const ctx = canvas.getContext('2d')!;
      ctx.font = `${(config.fontSize || 12) * scale}px "Malgun Gothic", "Noto Sans KR", sans-serif`;
      ctx.fillStyle = '#0F172A';
      ctx.textBaseline = 'top';
      pageLines.forEach((line, idx) => {
        ctx.fillText(line, marginPt * scale, (marginPt + idx * lineSpacingPt) * scale);
      });
      const pngBytes = dataUrlToUint8Array(canvas.toDataURL('image/png')).bytes;
      const img = await pdfDoc.embedPng(pngBytes);
      page.drawImage(img, { x: 0, y: 0, width: pageW, height: pageH });
    }
  }

  return await pdfDoc.save();
}

/**
 * Load PDF or Image or Document into LoadedFile + PDFPageInfo[]
 */
export async function processInputFile(
  file: File,
  password?: string
): Promise<{
  loadedFile: LoadedFile;
  pages: PDFPageInfo[];
}> {
  const buffer = await file.arrayBuffer();
  const uint8Data = new Uint8Array(buffer);
  const fileId = 'file_' + Math.random().toString(36).substring(2, 9);
  const lower = file.name.toLowerCase();

  if (file.type === 'application/pdf' || lower.endsWith('.pdf')) {
    const loadingTask = pdfjsLib.getDocument({ data: uint8Data.slice(), password });
    const pdfDoc = await loadingTask.promise;
    const pageCount = pdfDoc.numPages;

    const pages: PDFPageInfo[] = [];
    for (let i = 1; i <= pageCount; i++) {
      const { dataUrl, width, height } = await renderPageThumbnail(uint8Data, i, 0.45, password);
      pages.push({
        id: `page_${fileId}_${i}`,
        fileId,
        fileName: file.name,
        originalPageIndex: i - 1,
        displayPageNumber: i,
        rotation: 0,
        thumbnailUrl: dataUrl,
        width,
        height,
        selected: false,
      });
    }

    return {
      loadedFile: {
        id: fileId,
        name: file.name,
        size: file.size,
        type: 'pdf',
        data: uint8Data,
        pageCount,
        password,
      },
      pages,
    };
  }

  // Image files (PNG, JPG, WebP, BMP, GIF, SVG) -> PDF
  const pdfDoc = await PDFDocument.create();
  let embeddedImg;
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
    embeddedImg = await pdfDoc.embedJpg(uint8Data);
  } else if (lower.endsWith('.png')) {
    embeddedImg = await pdfDoc.embedPng(uint8Data);
  } else {
    const { pngBytes } = await imageFileToPngBytes(file);
    embeddedImg = await pdfDoc.embedPng(pngBytes);
  }

  const { width, height } = embeddedImg;
  const page = pdfDoc.addPage([width, height]);
  page.drawImage(embeddedImg, { x: 0, y: 0, width, height });

  const pdfBytes = await pdfDoc.save();
  const thumb = await renderPageThumbnail(pdfBytes, 1, 0.45);

  return {
    loadedFile: {
      id: fileId,
      name: file.name,
      size: file.size,
      type: 'image',
      data: pdfBytes,
      pageCount: 1,
    },
    pages: [
      {
        id: `page_${fileId}_1`,
        fileId,
        fileName: file.name,
        originalPageIndex: 0,
        displayPageNumber: 1,
        rotation: 0,
        thumbnailUrl: thumb.dataUrl,
        width: thumb.width,
        height: thumb.height,
        selected: false,
      },
    ],
  };
}

/**
 * Extract full text per page using PDF.js
 */
export async function extractPdfTextByPage(
  pdfData: Uint8Array,
  password?: string
): Promise<Array<{ pageNumber: number; text: string; lines: string[] }>> {
  const loadingTask = pdfjsLib.getDocument({ data: pdfData.slice(), password });
  const pdf = await loadingTask.promise;
  const results: Array<{ pageNumber: number; text: string; lines: string[] }> = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let currentLine = '';
    let lastY: number | null = null;

    for (const item of content.items as any[]) {
      if (!('str' in item)) continue;
      const y = item.transform ? Math.round(item.transform[5]) : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) lines.push(currentLine.trimEnd());
        currentLine = item.str;
      } else {
        currentLine += (currentLine && !currentLine.endsWith(' ') && !item.str.startsWith(' ') ? ' ' : '') + item.str;
      }
      if (item.hasEOL) {
        if (currentLine.trim()) lines.push(currentLine.trimEnd());
        currentLine = '';
        lastY = null;
      } else if (y !== null) {
        lastY = y;
      }
    }
    if (currentLine.trim()) lines.push(currentLine.trimEnd());

    results.push({
      pageNumber: i,
      text: lines.join('\n'),
      lines,
    });
  }
  return results;
}

/**
 * Extract document Outline / Bookmarks via PDF.js
 */
export async function getPdfOutline(pdfData: Uint8Array, password?: string): Promise<BookmarkNode[]> {
  try {
    const loadingTask = pdfjsLib.getDocument({ data: pdfData.slice(), password });
    const pdf = await loadingTask.promise;
    const outline = await pdf.getOutline();
    if (!outline || outline.length === 0) return [];

    const resolveItems = async (items: any[]): Promise<BookmarkNode[]> => {
      const nodes: BookmarkNode[] = [];
      for (const item of items) {
        let pageIndex: number | null = null;
        try {
          if (typeof item.dest === 'string') {
            const dest = await pdf.getDestination(item.dest);
            if (dest && dest[0]) pageIndex = await pdf.getPageIndex(dest[0]);
          } else if (Array.isArray(item.dest) && item.dest[0]) {
            pageIndex = await pdf.getPageIndex(item.dest[0]);
          }
        } catch {
          pageIndex = null;
        }
        const children = item.items && item.items.length > 0 ? await resolveItems(item.items) : undefined;
        nodes.push({
          title: item.title || 'Untitled Bookmark',
          pageIndex,
          url: item.url || undefined,
          children,
        });
      }
      return nodes;
    };

    return await resolveItems(outline);
  } catch {
    return [];
  }
}

/**
 * Read PDF Metadata
 */
export async function readPdfMetadata(pdfData: Uint8Array): Promise<PdfMetadataInfo> {
  const pdfDoc = await PDFDocument.load(pdfData, { ignoreEncryption: true });
  return {
    title: pdfDoc.getTitle() || '',
    author: pdfDoc.getAuthor() || '',
    subject: pdfDoc.getSubject() || '',
    keywords: pdfDoc.getKeywords() || '',
    creator: pdfDoc.getCreator() || '',
    producer: pdfDoc.getProducer() || '',
  };
}

/**
 * Update or strip PDF Metadata
 */
export async function updatePdfMetadata(pdfData: Uint8Array, meta: PdfMetadataInfo): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfData, { ignoreEncryption: true });
  pdfDoc.setTitle(meta.title || '');
  pdfDoc.setAuthor(meta.author || '');
  pdfDoc.setSubject(meta.subject || '');
  pdfDoc.setKeywords(meta.keywords ? meta.keywords.split(',').map((s) => s.trim()).filter(Boolean) : []);
  pdfDoc.setCreator(meta.creator || 'Dotori PDF Studio');
  pdfDoc.setProducer(meta.producer || 'Dotori PDF Studio (DPF)');
  return await pdfDoc.save();
}

/**
 * 1. Merge multiple PDF files into one
 */
export async function mergePdfs(files: LoadedFile[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();
  for (const file of files) {
    const srcDoc = await PDFDocument.load(file.data, { ignoreEncryption: true });
    const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
    for (const page of copiedPages) {
      mergedPdf.addPage(page);
    }
  }
  return await mergedPdf.save();
}

/**
 * Build a unified PDF byte array reflecting current page order & rotations
 */
export async function exportModifiedPagesPdf(
  pages: PDFPageInfo[],
  filesMap: Map<string, LoadedFile>
): Promise<Uint8Array> {
  const newPdf = await PDFDocument.create();
  const loadedDocs = new Map<string, PDFDocument>();
  for (const [id, f] of filesMap.entries()) {
    const doc = await PDFDocument.load(f.data, { ignoreEncryption: true });
    loadedDocs.set(id, doc);
  }

  for (const pageInfo of pages) {
    const srcDoc = loadedDocs.get(pageInfo.fileId);
    if (!srcDoc) continue;
    const [copiedPage] = await newPdf.copyPages(srcDoc, [pageInfo.originalPageIndex]);
    if (pageInfo.rotation !== 0) {
      const currentRotation = copiedPage.getRotation().angle;
      copiedPage.setRotation(degrees((currentRotation + pageInfo.rotation) % 360));
    }
    newPdf.addPage(copiedPage);
  }
  return await newPdf.save();
}

/**
 * Create a single blank PDF page LoadedFile so users can insert blank pages at any position
 */
export async function createSingleBlankPageFile(size: PaperSize = 'A4'): Promise<{
  loadedFile: LoadedFile;
  page: PDFPageInfo;
}> {
  const pdfDoc = await PDFDocument.create();
  const [w, h] = PAPER_DIMENSIONS[size];
  pdfDoc.addPage([w, h]);
  const bytes = await pdfDoc.save();
  const thumb = await renderPageThumbnail(bytes, 1, 0.45);
  const fileId = 'blank_' + Math.random().toString(36).substring(2, 9);
  const name = `blank_${size}.pdf`;
  return {
    loadedFile: {
      id: fileId,
      name,
      size: bytes.length,
      type: 'pdf',
      data: bytes,
      pageCount: 1,
    },
    page: {
      id: `page_${fileId}_1_${Date.now()}`,
      fileId,
      fileName: name,
      originalPageIndex: 0,
      displayPageNumber: 1,
      rotation: 0,
      thumbnailUrl: thumb.dataUrl,
      width: thumb.width,
      height: thumb.height,
      selected: false,
    },
  };
}

/**
 * Split PDF: 1) every single page in ZIP, 2) every N pages in ZIP, or 3) custom ranges "1-3, 4-5"
 */
export async function splitPdfToZip(
  pdfData: Uint8Array,
  baseName: string,
  mode: 'single' | 'chunk' | 'ranges',
  options: { chunkSize?: number; rangeSpec?: string }
): Promise<Blob> {
  const srcDoc = await PDFDocument.load(pdfData, { ignoreEncryption: true });
  const total = srcDoc.getPageCount();
  const groups: Array<{ label: string; indices: number[] }> = [];

  if (mode === 'single') {
    for (let i = 0; i < total; i++) {
      groups.push({ label: `page_${String(i + 1).padStart(3, '0')}`, indices: [i] });
    }
  } else if (mode === 'chunk') {
    const step = Math.max(1, options.chunkSize || 2);
    for (let start = 0; start < total; start += step) {
      const end = Math.min(total - 1, start + step - 1);
      const indices: number[] = [];
      for (let i = start; i <= end; i++) indices.push(i);
      groups.push({ label: `pages_${start + 1}-${end + 1}`, indices });
    }
  } else {
    const rawParts = (options.rangeSpec || '1-' + total).split(',').map((s) => s.trim()).filter(Boolean);
    rawParts.forEach((part, idx) => {
      const indices: number[] = [];
      if (part.includes('-')) {
        const [aStr, bStr] = part.split('-');
        const a = Math.max(1, Math.min(total, parseInt(aStr, 10) || 1));
        const b = Math.max(a, Math.min(total, parseInt(bStr, 10) || total));
        for (let p = a; p <= b; p++) indices.push(p - 1);
      } else {
        const p = parseInt(part, 10);
        if (p >= 1 && p <= total) indices.push(p - 1);
      }
      if (indices.length > 0) {
        groups.push({ label: `part${idx + 1}_${part.replace(/[^0-9-]/g, '')}`, indices });
      }
    });
  }

  const zip = new JSZip();
  const stem = baseName.replace(/\.pdf$/i, '');
  for (const grp of groups) {
    const subDoc = await PDFDocument.create();
    const copied = await subDoc.copyPages(srcDoc, grp.indices);
    copied.forEach((p) => subDoc.addPage(p));
    const bytes = await subDoc.save();
    zip.file(`${stem}_${grp.label}.pdf`, bytes);
  }
  return await zip.generateAsync({ type: 'blob' });
}

/**
 * Crop PDF pages by percentage margins (top, right, bottom, left in % 0..45)
 */
export async function cropPdfPages(
  pdfData: Uint8Array,
  marginsPct: { top: number; right: number; bottom: number; left: number },
  targetPageIndices?: number[]
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfData, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const targetSet = targetPageIndices && targetPageIndices.length > 0 ? new Set(targetPageIndices) : null;

  pages.forEach((page, idx) => {
    if (targetSet && !targetSet.has(idx)) return;
    const box = page.getCropBox();
    const cutLeft = (marginsPct.left / 100) * box.width;
    const cutRight = (marginsPct.right / 100) * box.width;
    const cutTop = (marginsPct.top / 100) * box.height;
    const cutBottom = (marginsPct.bottom / 100) * box.height;

    const newW = Math.max(20, box.width - cutLeft - cutRight);
    const newH = Math.max(20, box.height - cutTop - cutBottom);
    const newX = box.x + cutLeft;
    const newY = box.y + cutBottom;

    page.setCropBox(newX, newY, newW, newH);
    page.setMediaBox(newX, newY, newW, newH);
  });

  return await pdfDoc.save();
}

/**
 * Apply all Editor annotations, clickable links, watermarks, headers/footers, and background to PDF
 */
export async function applyRichEditorToPdf(
  pdfData: Uint8Array,
  annotations: EditorAnnotation[],
  watermark?: WatermarkConfig,
  headerFooter?: HeaderFooterConfig,
  background?: BackgroundConfig
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfData, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;

  // 1. Apply background color behind existing content if enabled (draw low-opacity overlay)
  if (background?.enabled) {
    const [r, g, b] = hexToRgbTuple(background.color);
    for (const page of pages) {
      const { width, height } = page.getSize();
      page.drawRectangle({
        x: 0,
        y: 0,
        width,
        height,
        color: rgb(r, g, b),
        opacity: Math.min(0.45, Math.max(0.05, background.opacity)),
      });
    }
  }

  // 2. Apply annotations per page
  for (const ann of annotations) {
    const page = pages[ann.pageIndex];
    if (!page) continue;
    const { width: pageW, height: pageH } = page.getSize();

    const actualX = (ann.x / 100) * pageW;
    const actualW = Math.max(4, (ann.width / 100) * pageW);
    const actualH = Math.max(4, (ann.height / 100) * pageH);
    const actualYTop = pageH - (ann.y / 100) * pageH;
    const actualYBottom = actualYTop - actualH;

    if (ann.type === 'text' || ann.type === 'replace-text') {
      const txt = ann.text || '';
      const bgColor = ann.type === 'replace-text' ? (ann.bgColor || '#FFFFFF') : ann.bgColor;
      if (bgColor && bgColor !== 'transparent') {
        const [br, bg, bb] = hexToRgbTuple(bgColor);
        page.drawRectangle({
          x: actualX,
          y: actualYBottom,
          width: actualW,
          height: actualH,
          color: rgb(br, bg, bb),
        });
      }
      if (txt.trim()) {
        const rendered = renderUnicodeTextToPng({
          text: txt,
          fontSize: ann.fontSize || 14,
          color: ann.color || '#0F172A',
          fontFamily: ann.fontFamily,
          bold: ann.bold,
          italic: ann.italic,
          maxWidthPt: actualW,
          opacity: ann.opacity ?? 1,
        });
        const img = await pdfDoc.embedPng(rendered.bytes);
        const drawH = Math.min(actualH, rendered.heightPt);
        page.drawImage(img, {
          x: actualX,
          y: actualYTop - drawH,
          width: Math.min(actualW, rendered.widthPt),
          height: drawH,
          opacity: ann.opacity ?? 1,
        });
      }
    } else if (ann.type === 'highlight') {
      const [r, g, b] = hexToRgbTuple(ann.color || '#FACC15');
      page.drawRectangle({
        x: actualX,
        y: actualYBottom,
        width: actualW,
        height: actualH,
        color: rgb(r, g, b),
        opacity: ann.opacity ?? 0.38,
      });
    } else if (ann.type === 'underline') {
      const [r, g, b] = hexToRgbTuple(ann.color || '#EF4444');
      page.drawLine({
        start: { x: actualX, y: actualYBottom + 2 },
        end: { x: actualX + actualW, y: actualYBottom + 2 },
        thickness: Math.max(1.5, ann.strokeWidth || 2),
        color: rgb(r, g, b),
      });
    } else if (ann.type === 'strikeout') {
      const [r, g, b] = hexToRgbTuple(ann.color || '#EF4444');
      const midY = actualYBottom + actualH / 2;
      page.drawLine({
        start: { x: actualX, y: midY },
        end: { x: actualX + actualW, y: midY },
        thickness: Math.max(1.5, ann.strokeWidth || 2),
        color: rgb(r, g, b),
      });
    } else if (ann.type === 'rect') {
      const [r, g, b] = hexToRgbTuple(ann.color || '#EC4899');
      page.drawRectangle({
        x: actualX,
        y: actualYBottom,
        width: actualW,
        height: actualH,
        borderColor: rgb(r, g, b),
        borderWidth: ann.strokeWidth || 2,
        color: ann.bgColor && ann.bgColor !== 'transparent' ? rgb(...hexToRgbTuple(ann.bgColor)) : undefined,
        opacity: ann.bgColor && ann.bgColor !== 'transparent' ? (ann.opacity ?? 0.25) : undefined,
        borderOpacity: ann.opacity ?? 1,
      });
    } else if (ann.type === 'circle') {
      const [r, g, b] = hexToRgbTuple(ann.color || '#6366F1');
      page.drawEllipse({
        x: actualX + actualW / 2,
        y: actualYBottom + actualH / 2,
        xScale: actualW / 2,
        yScale: actualH / 2,
        borderColor: rgb(r, g, b),
        borderWidth: ann.strokeWidth || 2,
        color: ann.bgColor && ann.bgColor !== 'transparent' ? rgb(...hexToRgbTuple(ann.bgColor)) : undefined,
        opacity: ann.bgColor && ann.bgColor !== 'transparent' ? (ann.opacity ?? 0.25) : undefined,
        borderOpacity: ann.opacity ?? 1,
      });
    } else if (ann.type === 'line' || ann.type === 'arrow') {
      const [r, g, b] = hexToRgbTuple(ann.color || '#EC4899');
      const sx = actualX;
      const sy = actualYTop;
      const ex = actualX + actualW;
      const ey = actualYBottom;
      const thick = ann.strokeWidth || 2.5;
      page.drawLine({
        start: { x: sx, y: sy },
        end: { x: ex, y: ey },
        thickness: thick,
        color: rgb(r, g, b),
        lineCap: LineCapStyle.Round,
      });
      if (ann.type === 'arrow') {
        const angle = Math.atan2(ey - sy, ex - sx);
        const headLen = Math.max(10, thick * 4);
        page.drawLine({
          start: { x: ex, y: ey },
          end: {
            x: ex - headLen * Math.cos(angle - Math.PI / 6),
            y: ey - headLen * Math.sin(angle - Math.PI / 6),
          },
          thickness: thick,
          color: rgb(r, g, b),
          lineCap: LineCapStyle.Round,
        });
        page.drawLine({
          start: { x: ex, y: ey },
          end: {
            x: ex - headLen * Math.cos(angle + Math.PI / 6),
            y: ey - headLen * Math.sin(angle + Math.PI / 6),
          },
          thickness: thick,
          color: rgb(r, g, b),
          lineCap: LineCapStyle.Round,
        });
      }
    } else if (ann.type === 'pen' && ann.points && ann.points.length > 1) {
      const [r, g, b] = hexToRgbTuple(ann.color || '#EF4444');
      const thick = ann.strokeWidth || 2.5;
      for (let i = 1; i < ann.points.length; i++) {
        const p1 = ann.points[i - 1];
        const p2 = ann.points[i];
        page.drawLine({
          start: { x: (p1.x / 100) * pageW, y: pageH - (p1.y / 100) * pageH },
          end: { x: (p2.x / 100) * pageW, y: pageH - (p2.y / 100) * pageH },
          thickness: thick,
          color: rgb(r, g, b),
          opacity: ann.opacity ?? 1,
          lineCap: LineCapStyle.Round,
        });
      }
    } else if ((ann.type === 'image' || ann.type === 'stamp') && ann.imageDataUrl) {
      const { bytes, isJpeg } = dataUrlToUint8Array(ann.imageDataUrl);
      const img = isJpeg ? await pdfDoc.embedJpg(bytes) : await pdfDoc.embedPng(bytes);
      page.drawImage(img, {
        x: actualX,
        y: actualYBottom,
        width: actualW,
        height: actualH,
        opacity: ann.opacity ?? 1,
      });
    } else if (ann.type === 'note') {
      // Draw crisp sticky note icon + text card
      const [r, g, b] = hexToRgbTuple(ann.color || '#F59E0B');
      page.drawRectangle({
        x: actualX,
        y: actualYBottom,
        width: Math.max(actualW, 110),
        height: Math.max(actualH, 46),
        color: rgb(1, 0.97, 0.8),
        borderColor: rgb(r, g, b),
        borderWidth: 1.5,
      });
      if (ann.text) {
        const noteImg = renderUnicodeTextToPng({
          text: `📝 ${ann.text}`,
          fontSize: 10,
          color: '#78350F',
          maxWidthPt: Math.max(actualW, 110) - 8,
        });
        const img = await pdfDoc.embedPng(noteImg.bytes);
        page.drawImage(img, {
          x: actualX + 4,
          y: actualYBottom + Math.max(actualH, 46) - Math.min(Math.max(actualH, 46) - 4, noteImg.heightPt) - 4,
          width: Math.min(Math.max(actualW, 110) - 8, noteImg.widthPt),
          height: Math.min(Math.max(actualH, 46) - 4, noteImg.heightPt),
        });
      }
    } else if (ann.type === 'link') {
      // Visual subtle dashed/tinted border + real PDF Link Annotation!
      const [r, g, b] = hexToRgbTuple(ann.color || '#2563EB');
      page.drawRectangle({
        x: actualX,
        y: actualYBottom,
        width: actualW,
        height: actualH,
        borderColor: rgb(r, g, b),
        borderWidth: 1,
        color: rgb(r, g, b),
        opacity: 0.08,
        borderOpacity: 0.55,
      });
      if (ann.text) {
        const txtImg = renderUnicodeTextToPng({
          text: ann.text,
          fontSize: ann.fontSize || 12,
          color: ann.color || '#2563EB',
          maxWidthPt: actualW,
        });
        const img = await pdfDoc.embedPng(txtImg.bytes);
        page.drawImage(img, {
          x: actualX + 2,
          y: actualYBottom + (actualH - Math.min(actualH, txtImg.heightPt)) / 2,
          width: Math.min(actualW - 4, txtImg.widthPt),
          height: Math.min(actualH, txtImg.heightPt),
        });
      }

      const rectArr = [actualX, actualYBottom, actualX + actualW, actualYTop];
      if (ann.linkType === 'page' && ann.linkPageIndex && pages[ann.linkPageIndex - 1]) {
        const destPage = pages[ann.linkPageIndex - 1];
        const linkAnnot = pdfDoc.context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Rect: rectArr,
          Border: [0, 0, 0],
          Dest: [destPage.ref, PDFName.of('Fit')],
        });
        const linkRef = pdfDoc.context.register(linkAnnot);
        const existingAnnots = page.node.lookupMaybe(PDFName.of('Annots'), PDFArray);
        if (existingAnnots) existingAnnots.push(linkRef);
        else page.node.set(PDFName.of('Annots'), pdfDoc.context.obj([linkRef]));
      } else if (ann.linkUrl) {
        const linkAnnot = pdfDoc.context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Rect: rectArr,
          Border: [0, 0, 0],
          A: {
            Type: 'Action',
            S: 'URI',
            URI: PDFString.of(ann.linkUrl),
          },
        });
        const linkRef = pdfDoc.context.register(linkAnnot);
        const existingAnnots = page.node.lookupMaybe(PDFName.of('Annots'), PDFArray);
        if (existingAnnots) existingAnnots.push(linkRef);
        else page.node.set(PDFName.of('Annots'), pdfDoc.context.obj([linkRef]));
      }
    }
  }

  // 3. Apply Watermark (Unicode/Image, single or tiled!)
  if (watermark?.enabled) {
    let wmImgBytes: Uint8Array | null = null;
    let wmW = 200;
    let wmH = 80;

    if (watermark.mode === 'image' && watermark.imageDataUrl) {
      const { bytes } = dataUrlToUint8Array(watermark.imageDataUrl);
      wmImgBytes = bytes;
    } else if (watermark.text?.trim()) {
      const rendered = renderUnicodeTextToPng({
        text: watermark.text,
        fontSize: watermark.fontSize || 42,
        color: watermark.color || '#64748B',
        bold: true,
        padding: 10,
      });
      wmImgBytes = rendered.bytes;
      wmW = rendered.widthPt;
      wmH = rendered.heightPt;
    }

    if (wmImgBytes) {
      const embeddedWm = await pdfDoc.embedPng(wmImgBytes);
      if (watermark.mode === 'image') {
        const aspect = embeddedWm.height / Math.max(1, embeddedWm.width);
        wmW = 160;
        wmH = 160 * aspect;
      }

      for (const page of pages) {
        const { width, height } = page.getSize();
        if (watermark.tiled) {
          for (let x = 30; x < width; x += wmW + 70) {
            for (let y = 40; y < height; y += wmH + 90) {
              page.drawImage(embeddedWm, {
                x,
                y,
                width: wmW * 0.7,
                height: wmH * 0.7,
                opacity: watermark.opacity,
                rotate: degrees(watermark.angle),
              });
            }
          }
        } else {
          const rad = (watermark.angle * Math.PI) / 180;
          const cx = width / 2;
          const cy = height / 2;
          const dx = (wmW / 2) * Math.cos(rad) - (wmH / 2) * Math.sin(rad);
          const dy = (wmW / 2) * Math.sin(rad) + (wmH / 2) * Math.cos(rad);
          page.drawImage(embeddedWm, {
            x: cx - dx,
            y: cy - dy,
            width: wmW,
            height: wmH,
            opacity: watermark.opacity,
            rotate: degrees(watermark.angle),
          });
        }
      }
    }
  }

  // 4. Apply Header & Footer / Bates & Page Numbers
  if (headerFooter?.enabled) {
    const today = new Date().toISOString().slice(0, 10);
    const fmt = (tpl: string, idx: number) =>
      (tpl || '')
        .replace(/\{page\}/gi, String(idx + (headerFooter.startNumber || 1)))
        .replace(/\{total\}/gi, String(totalPages))
        .replace(/\{date\}/gi, today);

    for (let i = 0; i < totalPages; i++) {
      const page = pages[i];
      const { width, height } = page.getSize();
      const slots: Array<{ text: string; xAlign: 'left' | 'center' | 'right'; yPos: 'top' | 'bottom' }> = [
        { text: fmt(headerFooter.headerLeft, i), xAlign: 'left', yPos: 'top' },
        { text: fmt(headerFooter.headerCenter, i), xAlign: 'center', yPos: 'top' },
        { text: fmt(headerFooter.headerRight, i), xAlign: 'right', yPos: 'top' },
        { text: fmt(headerFooter.footerLeft, i), xAlign: 'left', yPos: 'bottom' },
        { text: fmt(headerFooter.footerCenter, i), xAlign: 'center', yPos: 'bottom' },
        { text: fmt(headerFooter.footerRight, i), xAlign: 'right', yPos: 'bottom' },
      ];

      for (const slot of slots) {
        if (!slot.text.trim()) continue;
        const rendered = renderUnicodeTextToPng({
          text: slot.text,
          fontSize: headerFooter.fontSize || 10,
          color: headerFooter.color || '#334155',
        });
        const img = await pdfDoc.embedPng(rendered.bytes);
        const marginX = 32;
        const x =
          slot.xAlign === 'left'
            ? marginX
            : slot.xAlign === 'center'
            ? (width - rendered.widthPt) / 2
            : width - marginX - rendered.widthPt;
        const y = slot.yPos === 'top' ? height - 28 - rendered.heightPt : 20;
        page.drawImage(img, {
          x,
          y,
          width: rendered.widthPt,
          height: rendered.heightPt,
        });
      }
    }
  }

  return await pdfDoc.save();
}

/**
 * Compress PDF by re-sampling rasterized pages
 */
export async function compressPdf(
  pdfData: Uint8Array,
  qualityLevel: 'low' | 'medium' | 'high'
): Promise<Uint8Array> {
  const scale = qualityLevel === 'high' ? 1.0 : qualityLevel === 'medium' ? 1.35 : 1.75;
  const quality = qualityLevel === 'high' ? 0.58 : qualityLevel === 'medium' ? 0.76 : 0.9;

  const loadingTask = pdfjsLib.getDocument({ data: pdfData.slice() });
  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;

  const newPdf = await PDFDocument.create();
  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
    }

    const jpegDataUrl = canvas.toDataURL('image/jpeg', quality);
    const { bytes } = dataUrlToUint8Array(jpegDataUrl);
    const embeddedImg = await newPdf.embedJpg(bytes);

    const origViewport = page.getViewport({ scale: 1.0 });
    const newPage = newPdf.addPage([origViewport.width, origViewport.height]);
    newPage.drawImage(embeddedImg, {
      x: 0,
      y: 0,
      width: origViewport.width,
      height: origViewport.height,
    });
  }
  return await newPdf.save();
}

/**
 * Inspect existing AcroForm fields in loaded PDF
 */
export async function inspectExistingFormFields(pdfData: Uint8Array): Promise<DetectedFormField[]> {
  try {
    const pdfDoc = await PDFDocument.load(pdfData, { ignoreEncryption: true });
    const form = pdfDoc.getForm();
    const fields = form.getFields();

    return fields.map((f) => {
      const ctor = f.constructor.name;
      const name = f.getName();
      const readOnly = f.isReadOnly();

      if (ctor.includes('Text')) {
        const tf = f as any;
        return {
          name,
          type: 'text',
          value: tf.getText?.() || '',
          checked: false,
          options: [],
          readOnly,
        };
      }
      if (ctor.includes('CheckBox')) {
        const cb = f as any;
        return {
          name,
          type: 'checkbox',
          value: '',
          checked: Boolean(cb.isChecked?.()),
          options: [],
          readOnly,
        };
      }
      if (ctor.includes('Radio')) {
        const rg = f as any;
        return {
          name,
          type: 'radio',
          value: rg.getSelected?.() || '',
          checked: false,
          options: rg.getOptions?.() || [],
          readOnly,
        };
      }
      if (ctor.includes('Dropdown')) {
        const dd = f as any;
        return {
          name,
          type: 'dropdown',
          value: (dd.getSelected?.() || [])[0] || '',
          checked: false,
          options: dd.getOptions?.() || [],
          readOnly,
        };
      }
      if (ctor.includes('OptionList')) {
        const ol = f as any;
        return {
          name,
          type: 'optionlist',
          value: (ol.getSelected?.() || [])[0] || '',
          checked: false,
          options: ol.getOptions?.() || [],
          readOnly,
        };
      }
      return {
        name,
        type: ctor.includes('Button') ? 'button' : 'unknown',
        value: '',
        checked: false,
        options: [],
        readOnly,
      };
    });
  } catch {
    return [];
  }
}

/**
 * Add new interactive AcroForm fields + update existing field values + optionally flatten
 */
export async function savePdfWithFormFields(
  pdfData: Uint8Array,
  customFields: CustomFormField[],
  existingUpdates: Record<string, { value?: string; checked?: boolean }>,
  flatten: boolean
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfData, { ignoreEncryption: true });
  const form = pdfDoc.getForm();
  const pages = pdfDoc.getPages();

  // 1. Apply updates to existing form fields
  for (const field of form.getFields()) {
    const name = field.getName();
    const upd = existingUpdates[name];
    if (!upd) continue;
    const ctor = field.constructor.name;
    try {
      if (ctor.includes('Text') && upd.value !== undefined) {
        (field as any).setText(upd.value);
      } else if (ctor.includes('CheckBox') && upd.checked !== undefined) {
        if (upd.checked) (field as any).check();
        else (field as any).uncheck();
      } else if ((ctor.includes('Radio') || ctor.includes('Dropdown') || ctor.includes('OptionList')) && upd.value) {
        (field as any).select(upd.value);
      }
    } catch {
      // Ignore individual field update errors (e.g. non-WinAnsi chars)
    }
  }

  // Track radio groups by groupName
  const radioGroups = new Map<string, ReturnType<typeof form.createRadioGroup>>();

  // 2. Add custom interactive form fields
  for (const cf of customFields) {
    const page = pages[cf.pageIndex];
    if (!page) continue;
    const { width: pageW, height: pageH } = page.getSize();
    const actualX = (cf.x / 100) * pageW;
    const actualW = Math.max(14, (cf.width / 100) * pageW);
    const actualH = Math.max(14, (cf.height / 100) * pageH);
    const actualY = pageH - (cf.y / 100) * pageH - actualH;
    const safeName = cf.name || `${cf.type}_${cf.id}`;

    if (cf.type === 'text') {
      const tf = form.createTextField(safeName);
      if (cf.multiline) tf.enableMultiline();
      if (cf.readOnly) tf.enableReadOnly();
      if (cf.required) tf.enableRequired();
      if (cf.fontSize) tf.setFontSize(cf.fontSize);
      tf.addToPage(page, {
        x: actualX,
        y: actualY,
        width: actualW,
        height: actualH,
        borderWidth: 1,
        borderColor: rgb(0.39, 0.4, 0.95),
        backgroundColor: rgb(0.97, 0.98, 1),
      });
      if (cf.defaultValue) {
        try {
          tf.setText(cf.defaultValue);
        } catch {
          // If Korean/Unicode text is provided for flattened output, draw crisp raster fallback
          if (flatten) {
            const img = renderUnicodeTextToPng({
              text: cf.defaultValue,
              fontSize: cf.fontSize || 12,
              color: '#0F172A',
              maxWidthPt: actualW - 4,
            });
            const embedded = await pdfDoc.embedPng(img.bytes);
            page.drawImage(embedded, {
              x: actualX + 2,
              y: actualY + Math.max(2, actualH - img.heightPt - 2),
              width: Math.min(actualW - 4, img.widthPt),
              height: Math.min(actualH - 4, img.heightPt),
            });
          }
        }
      }
    } else if (cf.type === 'checkbox') {
      const cb = form.createCheckBox(safeName);
      cb.addToPage(page, {
        x: actualX,
        y: actualY,
        width: actualW,
        height: actualH,
        borderWidth: 1.2,
        borderColor: rgb(0.39, 0.4, 0.95),
      });
      if (cf.checked) cb.check();
    } else if (cf.type === 'radio') {
      const gName = cf.groupName || 'radio_group';
      let rg = radioGroups.get(gName);
      if (!rg) {
        rg = form.createRadioGroup(gName);
        radioGroups.set(gName, rg);
      }
      const optName = safeName;
      rg.addOptionToPage(optName, page, {
        x: actualX,
        y: actualY,
        width: actualW,
        height: actualH,
        borderWidth: 1.2,
        borderColor: rgb(0.39, 0.4, 0.95),
      });
      if (cf.checked) rg.select(optName);
    } else if (cf.type === 'dropdown') {
      const dd = form.createDropdown(safeName);
      const opts = (cf.options && cf.options.length > 0 ? cf.options : ['Option 1', 'Option 2']).map((o) =>
        o.replace(/[^\x20-\x7E]/g, '?')
      );
      dd.addOptions(opts);
      dd.addToPage(page, {
        x: actualX,
        y: actualY,
        width: actualW,
        height: actualH,
        borderWidth: 1,
        borderColor: rgb(0.39, 0.4, 0.95),
      });
      if (opts[0]) dd.select(opts[0]);
    } else if (cf.type === 'optionlist') {
      const ol = form.createOptionList(safeName);
      const opts = (cf.options && cf.options.length > 0 ? cf.options : ['Item A', 'Item B']).map((o) =>
        o.replace(/[^\x20-\x7E]/g, '?')
      );
      ol.addOptions(opts);
      ol.addToPage(page, {
        x: actualX,
        y: actualY,
        width: actualW,
        height: actualH,
        borderWidth: 1,
        borderColor: rgb(0.39, 0.4, 0.95),
      });
    } else if (cf.type === 'button') {
      const btn = form.createButton(safeName);
      const label = (cf.buttonLabel || 'Submit').replace(/[^\x20-\x7E]/g, '') || 'Action';
      btn.addToPage(label, page, {
        x: actualX,
        y: actualY,
        width: actualW,
        height: actualH,
        backgroundColor: rgb(0.92, 0.93, 0.98),
        borderWidth: 1,
        borderColor: rgb(0.39, 0.4, 0.95),
      });
    } else if (cf.type === 'signature') {
      page.drawRectangle({
        x: actualX,
        y: actualY,
        width: actualW,
        height: actualH,
        borderWidth: 1.2,
        borderColor: rgb(0.93, 0.28, 0.6),
        color: rgb(0.99, 0.96, 0.98),
      });
      if (cf.signatureDataUrl) {
        const { bytes, isJpeg } = dataUrlToUint8Array(cf.signatureDataUrl);
        const img = isJpeg ? await pdfDoc.embedJpg(bytes) : await pdfDoc.embedPng(bytes);
        page.drawImage(img, { x: actualX + 2, y: actualY + 2, width: actualW - 4, height: actualH - 4 });
      } else {
        const lbl = renderUnicodeTextToPng({
          text: `✍ ${cf.name || '서명란 (Signature)'}`,
          fontSize: 10,
          color: '#BE185D',
        });
        const img = await pdfDoc.embedPng(lbl.bytes);
        page.drawImage(img, {
          x: actualX + 6,
          y: actualY + (actualH - lbl.heightPt) / 2,
          width: Math.min(actualW - 12, lbl.widthPt),
          height: Math.min(actualH - 4, lbl.heightPt),
        });
      }
    }
  }

  if (flatten) {
    try {
      const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
      form.updateFieldAppearances(helvetica);
      form.flatten();
    } catch {
      try {
        form.flatten();
      } catch {
        // Ignore if empty form
      }
    }
  }

  return await pdfDoc.save();
}

/**
 * Permanently apply Redactions by rendering redacted pages to flattened opaque raster images
 * so underlying sensitive text cannot be selected or copied.
 */
export async function applyPermanentRedactions(
  pdfData: Uint8Array,
  redactions: RedactionBox[]
): Promise<Uint8Array> {
  if (redactions.length === 0) return pdfData;

  const byPage = new Map<number, RedactionBox[]>();
  for (const r of redactions) {
    const list = byPage.get(r.pageIndex) || [];
    list.push(r);
    byPage.set(r.pageIndex, list);
  }

  const loadingTask = pdfjsLib.getDocument({ data: pdfData.slice() });
  const pdfJsDoc = await loadingTask.promise;
  const origDoc = await PDFDocument.load(pdfData, { ignoreEncryption: true });
  const outDoc = await PDFDocument.create();

  for (let idx = 0; idx < origDoc.getPageCount(); idx++) {
    const boxes = byPage.get(idx);
    if (!boxes || boxes.length === 0) {
      const [copied] = await outDoc.copyPages(origDoc, [idx]);
      outDoc.addPage(copied);
      continue;
    }

    // Rasterize redacted page at 2.2x scale and paint solid blackout boxes
    const page = await pdfJsDoc.getPage(idx + 1);
    const scale = 2.2;
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;

    for (const box of boxes) {
      const bx = (box.x / 100) * canvas.width;
      const by = (box.y / 100) * canvas.height;
      const bw = (box.width / 100) * canvas.width;
      const bh = (box.height / 100) * canvas.height;
      ctx.fillStyle = box.color || '#000000';
      ctx.fillRect(bx, by, bw, bh);
      if (box.label) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold ${Math.max(12, Math.floor(bh * 0.4))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(box.label, bx + bw / 2, by + bh / 2);
      }
    }

    const pngBytes = dataUrlToUint8Array(canvas.toDataURL('image/png')).bytes;
    const embedded = await outDoc.embedPng(pngBytes);
    const origViewport = page.getViewport({ scale: 1.0 });
    const newPage = outDoc.addPage([origViewport.width, origViewport.height]);
    newPage.drawImage(embedded, {
      x: 0,
      y: 0,
      width: origViewport.width,
      height: origViewport.height,
    });
  }

  return await outDoc.save();
}

/**
 * Encrypt PDF with genuine RC4 128-bit password protection & granular permissions
 */
export async function protectPdfWithPassword(
  pdfData: Uint8Array,
  options: {
    userPassword: string;
    ownerPassword: string;
    allowPrinting: boolean;
    allowCopying: boolean;
    allowModifying: boolean;
    allowFillingForms: boolean;
  }
): Promise<Uint8Array> {
  return await encryptPDF(pdfData, options.userPassword, {
    ownerPassword: options.ownerPassword || options.userPassword || 'dotori-owner',
    allowPrinting: options.allowPrinting,
    allowHighQualityPrint: options.allowPrinting,
    allowCopying: options.allowCopying,
    allowExtraction: options.allowCopying,
    allowModifying: options.allowModifying,
    allowAnnotating: options.allowModifying,
    allowAssembly: options.allowModifying,
    allowFillingForms: options.allowFillingForms,
  });
}

/**
 * Unlock / decrypt an encrypted PDF using the provided password into a clean unencrypted PDF
 */
export async function unlockPdfWithPassword(pdfData: Uint8Array, password: string): Promise<Uint8Array> {
  const loadingTask = pdfjsLib.getDocument({ data: pdfData.slice(), password });
  const pdf = await loadingTask.promise;
  const outDoc = await PDFDocument.create();

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const scale = 2.0;
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;

    const jpgBytes = dataUrlToUint8Array(canvas.toDataURL('image/jpeg', 0.94)).bytes;
    const embedded = await outDoc.embedJpg(jpgBytes);
    const origViewport = page.getViewport({ scale: 1.0 });
    const newPage = outDoc.addPage([origViewport.width, origViewport.height]);
    newPage.drawImage(embedded, {
      x: 0,
      y: 0,
      width: origViewport.width,
      height: origViewport.height,
    });
  }
  return await outDoc.save();
}

/**
 * Convert to PDF/A archival standard metadata (PDF/A-1b / PDF/A-2b XMP + MarkInfo)
 */
export async function convertToPdfA(pdfData: Uint8Array, part: '1' | '2' = '1'): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfData, { ignoreEncryption: true });
  const title = pdfDoc.getTitle() || 'Dotori PDF/A Document';
  const nowIso = new Date().toISOString();

  pdfDoc.setTitle(title);
  pdfDoc.setCreator('Dotori PDF Studio (DPF)');
  pdfDoc.setProducer('Dotori PDF Studio Archival Engine');

  const xmp = `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about="" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/">
   <pdfaid:part>${part}</pdfaid:part>
   <pdfaid:conformance>B</pdfaid:conformance>
  </rdf:Description>
  <rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">
   <dc:title><rdf:Alt><rdf:li xml:lang="x-default">${title.replace(/[<>&]/g, '')}</rdf:li></rdf:Alt></dc:title>
  </rdf:Description>
  <rdf:Description rdf:about="" xmlns:xmp="http://ns.adobe.com/xap/1.0/">
   <xmp:CreatorTool>Dotori PDF Studio</xmp:CreatorTool>
   <xmp:CreateDate>${nowIso}</xmp:CreateDate>
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;

  const metadataStream = pdfDoc.context.stream(xmp, {
    Type: 'Metadata',
    Subtype: 'XML',
  });
  const metadataRef = pdfDoc.context.register(metadataStream);
  pdfDoc.catalog.set(PDFName.of('Metadata'), metadataRef);
  pdfDoc.catalog.set(PDFName.of('MarkInfo'), pdfDoc.context.obj({ Marked: true }));

  return await pdfDoc.save();
}

/**
 * Create Searchable PDF by embedding invisible selectable/searchable text layer from OCR results
 */
export async function embedOcrTextLayerToPdf(
  pdfData: Uint8Array,
  ocrResults: OcrPageResult[]
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfData, { ignoreEncryption: true });
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();

  for (const res of ocrResults) {
    const page = pages[res.pageIndex];
    if (!page) continue;
    const { width: pageW, height: pageH } = page.getSize();

    for (const w of res.words) {
      // StandardFonts only accepts WinAnsi; transcribe non-Latin OCR words cleanly into PDF ActualText/invisible placement or ASCII fallback
      const asciiSafe = w.text.replace(/[^\x20-\x7E]/g, ' ').trim();
      if (!asciiSafe) continue;
      const x = (w.x / 100) * pageW;
      const h = Math.max(8, (w.height / 100) * pageH);
      const y = pageH - (w.y / 100) * pageH - h;
      page.drawText(asciiSafe, {
        x,
        y,
        size: Math.min(24, Math.max(7, h * 0.85)),
        font,
        opacity: 0.01,
      });
    }
  }

  return await pdfDoc.save();
}

/**
 * Legacy helper kept for StampPanel compatibility
 */
export async function stampPdf(
  basePdfData: Uint8Array,
  pageIndex: number,
  stampDataUrl: string,
  rect: { x: number; y: number; width: number; height: number }
): Promise<Uint8Array> {
  return applyRichEditorToPdf(basePdfData, [
    {
      id: 'stamp_legacy',
      pageIndex,
      type: 'stamp',
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      color: '#EC4899',
      imageDataUrl: stampDataUrl,
    },
  ]);
}

/**
 * Trigger download (or native Windows Save Dialog if available via dotoriNative)
 */
export function downloadFile(data: Uint8Array | Blob | string, fileName: string, mime: string = 'application/pdf') {
  const blob =
    data instanceof Blob
      ? data
      : typeof data === 'string'
      ? new Blob([data], { type: mime })
      : new Blob([data.buffer as ArrayBuffer], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Save using Windows native SaveAs dialog when inside DotoriHost WebView2, falling back to browser download
 */
export async function saveWithNativePrompt(
  data: Uint8Array | Blob,
  defaultName: string,
  mime: string,
  filter = 'All Files|*.*'
): Promise<boolean> {
  const native = typeof window !== 'undefined' ? (window as any).dotoriNative : null;
  if (native && typeof native.saveFilePrompt === 'function') {
    const blob = data instanceof Blob ? data : new Blob([data.buffer as ArrayBuffer], { type: mime });
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(blob);
    });
    const res = await native.saveFilePrompt({
      defaultName,
      filter,
      dataContent: dataUrl,
    });
    return Boolean(res && res.ok);
  }
  downloadFile(data, defaultName, mime);
  return true;
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export async function renderHighResPageDataUrl(
  pdfData: Uint8Array,
  pageNumber: number,
  scale: number = 1.8,
  password?: string
): Promise<{ dataUrl: string; width: number; height: number }> {
  return renderPageThumbnail(pdfData, pageNumber, scale, password);
}
