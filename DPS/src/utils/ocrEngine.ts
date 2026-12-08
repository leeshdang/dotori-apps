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

import { createWorker } from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument } from 'pdf-lib';
import { OcrPageResult, OcrWordBox } from '../types';
import { renderHighResPageDataUrl } from './pdfEngine';

export interface OcrProgressInfo {
  page: number;
  totalPages: number;
  status: string;
  progress: number; // 0..100
}

/**
 * Run Tesseract OCR on selected PDF page indices (0-based), with embedded-text fallback if OCR engine fails offline.
 * Also optionally builds a Searchable PDF directly from Tesseract's native PDF text layer output.
 */
export async function runPdfOcr(
  pdfData: Uint8Array,
  pageIndices: number[],
  ocrLang: string = 'kor+eng',
  options?: {
    buildSearchablePdf?: boolean;
    password?: string;
    onProgress?: (info: OcrProgressInfo) => void;
  }
): Promise<{
  results: OcrPageResult[];
  searchablePdfBytes?: Uint8Array;
}> {
  const results: OcrPageResult[] = [];
  const totalPages = pageIndices.length;
  const searchablePageDocs: Uint8Array[] = [];

  let worker: Awaited<ReturnType<typeof createWorker>> | null = null;
  let currentPageStep = 0;

  try {
    options?.onProgress?.({
      page: 1,
      totalPages,
      status: 'OCR 엔진 초기화 중...',
      progress: 5,
    });

    worker = await createWorker(ocrLang, 1, {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          const base = (currentPageStep / Math.max(1, totalPages)) * 100;
          const span = 100 / Math.max(1, totalPages);
          options?.onProgress?.({
            page: currentPageStep + 1,
            totalPages,
            status: `페이지 문자인식 중 (${currentPageStep + 1}/${totalPages})...`,
            progress: Math.min(99, Math.round(base + (m.progress || 0) * span)),
          });
        }
      },
    });

    for (let idx = 0; idx < pageIndices.length; idx++) {
      currentPageStep = idx;
      const pageIndex = pageIndices[idx];

      options?.onProgress?.({
        page: idx + 1,
        totalPages,
        status: `${pageIndex + 1}페이지 고해상도 렌더링 중...`,
        progress: Math.round((idx / Math.max(1, totalPages)) * 100),
      });

      const rendered = await renderHighResPageDataUrl(pdfData, pageIndex + 1, 2.2, options?.password);

      const recognized = await worker.recognize(
        rendered.dataUrl,
        { pdfTitle: 'Dotori OCR Document' },
        { text: true, blocks: true, pdf: Boolean(options?.buildSearchablePdf) }
      );

      const words: OcrWordBox[] = [];
      if (recognized.data.blocks) {
        for (const block of recognized.data.blocks) {
          for (const para of block.paragraphs || []) {
            for (const line of para.lines || []) {
              for (const w of line.words || []) {
                if (!w.text?.trim()) continue;
                words.push({
                  text: w.text,
                  x: (w.bbox.x0 / Math.max(1, rendered.width)) * 100,
                  y: (w.bbox.y0 / Math.max(1, rendered.height)) * 100,
                  width: ((w.bbox.x1 - w.bbox.x0) / Math.max(1, rendered.width)) * 100,
                  height: ((w.bbox.y1 - w.bbox.y0) / Math.max(1, rendered.height)) * 100,
                  confidence: w.confidence || 0,
                });
              }
            }
          }
        }
      }

      results.push({
        pageIndex,
        text: (recognized.data.text || '').trim(),
        confidence: Math.round(recognized.data.confidence || 0),
        words,
        source: 'ocr',
      });

      if (options?.buildSearchablePdf && recognized.data.pdf && recognized.data.pdf.length > 0) {
        searchablePageDocs.push(new Uint8Array(recognized.data.pdf));
      }
    }
  } catch (err) {
    // Graceful fallback: extract embedded PDF text if OCR language model couldn't load (e.g. strict offline)
    console.warn('Tesseract OCR fallback to embedded text:', err);
    const loadingTask = pdfjsLib.getDocument({ data: pdfData.slice(), password: options?.password });
    const pdf = await loadingTask.promise;

    for (const pageIndex of pageIndices) {
      if (results.some((r) => r.pageIndex === pageIndex)) continue;
      const page = await pdf.getPage(pageIndex + 1);
      const tc = await page.getTextContent();
      const text = (tc.items as any[])
        .map((it) => ('str' in it ? it.str : ''))
        .join(' ')
        .trim();
      results.push({
        pageIndex,
        text: text || '(OCR 언어팩 다운로드 불가 - 오프라인 환경이거나 텍스트 레이어가 없는 이미지 페이지입니다)',
        confidence: text ? 100 : 0,
        words: [],
        source: 'embedded',
      });
    }
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch {
        // Ignore terminate error
      }
    }
  }

  let searchablePdfBytes: Uint8Array | undefined;
  if (options?.buildSearchablePdf && searchablePageDocs.length > 0) {
    const outDoc = await PDFDocument.create();
    for (const docBytes of searchablePageDocs) {
      const sub = await PDFDocument.load(docBytes);
      const copied = await outDoc.copyPages(sub, sub.getPageIndices());
      copied.forEach((p) => outDoc.addPage(p));
    }
    searchablePdfBytes = await outDoc.save();
  }

  options?.onProgress?.({
    page: totalPages,
    totalPages,
    status: '문자인식 완료!',
    progress: 100,
  });

  return { results, searchablePdfBytes };
}
