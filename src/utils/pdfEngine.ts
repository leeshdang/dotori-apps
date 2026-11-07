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
import { PDFDocument, degrees } from 'pdf-lib';
import { PDFPageInfo, LoadedFile } from '../types';
import JSZip from 'jszip';

// Configure Mozilla PDF.js worker using local offline bundle
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = './pdf.worker.min.mjs';
}

/**
 * Render a single page of a PDF document to an image DataURL thumbnail
 */
export async function renderPageThumbnail(
  pdfData: Uint8Array,
  pageNumber: number, // 1-based
  scale: number = 0.5
): Promise<{ dataUrl: string; width: number; height: number }> {
  const loadingTask = pdfjsLib.getDocument({ data: pdfData.slice() });
  const pdf = await loadingTask.promise;
  const page = await pdf.getPage(pageNumber);

  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  if (context) {
    await page.render({
      canvasContext: context,
      viewport: viewport,
    }).promise;
  }

  const dataUrl = canvas.toDataURL('image/png', 0.85);
  return {
    dataUrl,
    width: viewport.width,
    height: viewport.height,
  };
}

/**
 * Load PDF or Image into PDFPageInfo items
 */
export async function processInputFile(file: File): Promise<{
  loadedFile: LoadedFile;
  pages: PDFPageInfo[];
}> {
  const buffer = await file.arrayBuffer();
  const uint8Data = new Uint8Array(buffer);
  const fileId = 'file_' + Math.random().toString(36).substring(2, 9);

  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    const loadingTask = pdfjsLib.getDocument({ data: uint8Data.slice() });
    const pdfDoc = await loadingTask.promise;
    const pageCount = pdfDoc.numPages;

    const pages: PDFPageInfo[] = [];

    for (let i = 1; i <= pageCount; i++) {
      const { dataUrl, width, height } = await renderPageThumbnail(uint8Data, i, 0.45);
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
      },
      pages,
    };
  } else {
    // Single image file (JPG / PNG) -> Convert to 1-page PDF
    const pdfDoc = await PDFDocument.create();
    let embeddedImg;
    if (file.type.includes('png') || file.name.toLowerCase().endsWith('.png')) {
      embeddedImg = await pdfDoc.embedPng(uint8Data);
    } else {
      embeddedImg = await pdfDoc.embedJpg(uint8Data);
    }

    const { width, height } = embeddedImg;
    const page = pdfDoc.addPage([width, height]);
    page.drawImage(embeddedImg, {
      x: 0,
      y: 0,
      width,
      height,
    });

    const pdfBytes = await pdfDoc.save();
    const { dataUrl } = await renderPageThumbnail(pdfBytes, 1, 0.45);

    const pages: PDFPageInfo[] = [
      {
        id: `page_${fileId}_1`,
        fileId,
        fileName: file.name,
        originalPageIndex: 0,
        displayPageNumber: 1,
        rotation: 0,
        thumbnailUrl: dataUrl,
        width,
        height,
        selected: false,
      },
    ];

    return {
      loadedFile: {
        id: fileId,
        name: file.name,
        size: file.size,
        type: 'image',
        data: pdfBytes,
        pageCount: 1,
      },
      pages,
    };
  }
}

/**
 * 1. Merge multiple PDF files into one
 */
export async function mergePdfs(files: LoadedFile[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();

  for (const file of files) {
    const srcDoc = await PDFDocument.load(file.data);
    const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
    for (const page of copiedPages) {
      mergedPdf.addPage(page);
    }
  }

  return await mergedPdf.save();
}

/**
 * 2. Re-order, rotate, filter pages to export new PDF
 */
export async function exportModifiedPagesPdf(
  pages: PDFPageInfo[],
  filesMap: Map<string, LoadedFile>
): Promise<Uint8Array> {
  const newPdf = await PDFDocument.create();

  // Cache loaded source documents to avoid repeated loads
  const loadedDocs = new Map<string, PDFDocument>();
  for (const [id, f] of filesMap.entries()) {
    const doc = await PDFDocument.load(f.data);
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
 * 3. Stamp image / signature on PDF
 */
export async function stampPdf(
  basePdfData: Uint8Array,
  pageIndex: number,
  stampDataUrl: string,
  rect: { x: number; y: number; width: number; height: number } // percentages 0-100
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(basePdfData);
  const pages = pdfDoc.getPages();
  const page = pages[pageIndex] || pages[0];

  const pageWidth = page.getWidth();
  const pageHeight = page.getHeight();

  // Convert base64 dataUrl to uint8
  const base64Data = stampDataUrl.split(',')[1];
  const stampBytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0));

  const embeddedImg = stampDataUrl.startsWith('data:image/jpeg')
    ? await pdfDoc.embedJpg(stampBytes)
    : await pdfDoc.embedPng(stampBytes);

  // Calculate actual coordinates (PDF coordinate system starts from bottom-left)
  const actualWidth = (rect.width / 100) * pageWidth;
  const actualHeight = (rect.height / 100) * pageHeight;
  const actualX = (rect.x / 100) * pageWidth;
  const actualY = pageHeight - (rect.y / 100) * pageHeight - actualHeight;

  page.drawImage(embeddedImg, {
    x: actualX,
    y: actualY,
    width: actualWidth,
    height: actualHeight,
  });

  return await pdfDoc.save();
}

/**
 * 4. Convert PDF pages to high-res images and package into a ZIP file
 */
export async function convertPdfToImagesZip(
  pdfData: Uint8Array,
  format: 'png' | 'jpeg',
  scale: number = 2.0 // 2.0 = ~150-200 DPI, 3.0 = ~300 DPI
): Promise<Blob> {
  const loadingTask = pdfjsLib.getDocument({ data: pdfData.slice() });
  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;

  const zip = new JSZip();

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      if (format === 'jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      await page.render({ canvasContext: ctx, viewport }).promise;
    }

    const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
    const ext = format === 'jpeg' ? 'jpg' : 'png';
    const dataUrl = canvas.toDataURL(mime, 0.92);
    const base64 = dataUrl.split(',')[1];
    zip.file(`page_${String(i).padStart(3, '0')}.${ext}`, base64, { base64: true });
  }

  return await zip.generateAsync({ type: 'blob' });
}

/**
 * 5. Compress PDF by re-sampling embedded raster canvas
 */
export async function compressPdf(
  pdfData: Uint8Array,
  qualityLevel: 'low' | 'medium' | 'high'
): Promise<Uint8Array> {
  const scale = qualityLevel === 'high' ? 1.0 : qualityLevel === 'medium' ? 1.3 : 1.6;
  const quality = qualityLevel === 'high' ? 0.6 : qualityLevel === 'medium' ? 0.75 : 0.88;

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
    const base64 = jpegDataUrl.split(',')[1];
    const imgBytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const embeddedImg = await newPdf.embedJpg(imgBytes);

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
 * Trigger browser file download
 */
export function downloadFile(data: Uint8Array | Blob, fileName: string, mime: string = 'application/pdf') {
  const blob = data instanceof Blob ? data : new Blob([data.buffer as ArrayBuffer], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
