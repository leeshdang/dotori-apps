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

import { jsPDF } from 'jspdf';

/**
 * Copy data URL image directly to system clipboard (Electron native or Web Clipboard API)
 */
export async function copyDataUrlToClipboard(dataUrl: string): Promise<boolean> {
  try {
    // 1. Electron Native OS Clipboard (CF_DIB / CF_BITMAP on Windows)
    if (typeof window !== 'undefined' && (window as any).dotoriNative?.writeClipboardImage) {
      const ok = await (window as any).dotoriNative.writeClipboardImage(dataUrl);
      if (ok) return true;
    }

    // 2. Browser standard Clipboard API
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type || 'image/png']: blob,
        }),
      ]);
      return true;
    }
    return false;
  } catch (err) {
    console.error('Error copying dataUrl to clipboard:', err);
    return false;
  }
}

/**
 * Copy canvas content directly to the system clipboard
 */
export async function copyCanvasToClipboard(canvas: HTMLCanvasElement): Promise<boolean> {
  try {
    const dataUrl = canvas.toDataURL('image/png');

    // 1. Try Native Electron OS Clipboard first for 100% Win32 Paint/Office compatibility
    if (typeof window !== 'undefined' && (window as any).dotoriNative?.writeClipboardImage) {
      const ok = await (window as any).dotoriNative.writeClipboardImage(dataUrl);
      if (ok) return true;
    }

    // 2. Web Clipboard API fallback
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/png', 1.0);
    });

    if (!blob) {
      throw new Error('Failed to create image blob');
    }

    if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
      await navigator.clipboard.write([
        new ClipboardItem({
          'image/png': blob,
        }),
      ]);
      return true;
    } else {
      return false;
    }
  } catch (err) {
    console.error('Error copying image to clipboard:', err);
    return false;
  }
}

/**
 * Download canvas as PNG, JPG, or WebP
 */
export function downloadCanvasImage(
  canvas: HTMLCanvasElement,
  format: 'png' | 'jpeg' | 'webp' = 'png',
  quality: number = 0.95,
  filename?: string
): void {
  const mimeType = `image/${format}`;
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const defaultName = `DotoriCapture_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.${format === 'jpeg' ? 'jpg' : format}`;
  
  const finalFilename = filename ? `${filename}.${format === 'jpeg' ? 'jpg' : format}` : defaultName;
  const dataUrl = canvas.toDataURL(mimeType, quality);

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = finalFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Export canvas image to a PDF document using jsPDF
 */
export function exportCanvasToPdf(canvas: HTMLCanvasElement, filename?: string): void {
  const imgWidth = canvas.width;
  const imgHeight = canvas.height;
  const orientation = imgWidth > imgHeight ? 'landscape' : 'portrait';

  const pdf = new jsPDF({
    orientation,
    unit: 'px',
    format: [imgWidth, imgHeight],
  });

  const dataUrl = canvas.toDataURL('image/png', 1.0);
  pdf.addImage(dataUrl, 'PNG', 0, 0, imgWidth, imgHeight);

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const defaultName = `DotoriCapture_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}.pdf`;

  pdf.save(filename ? `${filename}.pdf` : defaultName);
}

/**
 * Print the current canvas image directly
 */
export function printCanvasImage(canvas: HTMLCanvasElement): void {
  const dataUrl = canvas.toDataURL('image/png');
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Print Dotori Capture</title>
        <style>
          body {
            margin: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: #fff;
          }
          img {
            max-width: 100%;
            max-height: 100vh;
            object-fit: contain;
          }
          @media print {
            body { margin: 0; }
            img { width: 100%; }
          }
        </style>
      </head>
      <body>
        <img src="${dataUrl}" onload="window.print(); window.close();" />
      </body>
    </html>
  `);
  printWindow.document.close();
}
