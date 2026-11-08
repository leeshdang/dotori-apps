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

import { TargetFormat } from '../types';
import heic2any from 'heic2any';

export interface ImageDimensions {
  width: number;
  height: number;
}

/**
 * Safely loads an image file and extracts its natural dimensions and an HTMLImageElement
 * Supports WebP, AVIF, SVG, BMP, PNG, JPG, and HEIC (via heic2any)
 */
export async function loadImageElement(file: File): Promise<{ img: HTMLImageElement; width: number; height: number; objectUrl: string }> {
  let fileToLoad: Blob = file;
  const isHeic = file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif') || file.type === 'image/heic' || file.type === 'image/heif';

  if (isHeic) {
    try {
      const converted = await heic2any({
        blob: file,
        toType: 'image/jpeg',
        quality: 1,
      });
      fileToLoad = Array.isArray(converted) ? converted[0] : converted;
    } catch (e) {
      console.warn('HEIC decoding via heic2any failed, attempting native browser decode:', e);
    }
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(fileToLoad);
    const img = new Image();

    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (width === 0 || height === 0) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('이미지의 해상도를 읽을 수 없습니다. (0x0 픽셀)'));
        return;
      }
      resolve({ img, width, height, objectUrl });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`[${file.name}] 이미지를 로드할 수 없습니다. 손상되었거나 브라우저 미지원 코덱일 수 있습니다.`));
    };

    img.src = objectUrl;
  });
}

/**
 * Converts any supported image (WebP, AVIF, SVG, BMP, etc.) into JPG or PNG
 * Guaranteeing:
 * 1. 100% exact 1:1 original resolution (naturalWidth x naturalHeight)
 * 2. 100% quality preservation (Lossless PNG, 100% Max Quality JPEG with clean white background)
 */
export async function convertImage(
  file: File,
  targetFormat: TargetFormat,
  onProgress?: (percent: number) => void
): Promise<{ blob: Blob; url: string; width: number; height: number; fileName: string; size: number }> {
  if (onProgress) onProgress(15);

  const { img, width, height, objectUrl } = await loadImageElement(file);

  try {
    if (onProgress) onProgress(45);

    // Create an offscreen canvas with EXACT 1:1 resolution
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d', {
      alpha: targetFormat === 'png', // Only retain alpha if target is PNG
      willReadFrequently: false,
    });

    if (!ctx) {
      throw new Error('Canvas 2D Context를 초기화하지 못했습니다.');
    }

    // High quality image smoothing
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (targetFormat === 'jpeg') {
      // JPEG does not support transparency. Fill background with clean pure white #FFFFFF
      // to avoid black artifacts or broken alpha channels.
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
    } else {
      // PNG: Clear to completely transparent
      ctx.clearRect(0, 0, width, height);
    }

    // Draw image at 1:1 scale (0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height);

    if (onProgress) onProgress(80);

    const mimeType = targetFormat === 'jpeg' ? 'image/jpeg' : 'image/png';
    const quality = targetFormat === 'jpeg' ? 1.0 : undefined; // 1.0 = 100% maximum quality for JPEG

    const blob = await new Promise<Blob>((resolveBlob, rejectBlob) => {
      canvas.toBlob(
        (b) => {
          if (b) resolveBlob(b);
          else rejectBlob(new Error('이미지 Blob 변환에 실패했습니다.'));
        },
        mimeType,
        quality
      );
    });

    if (onProgress) onProgress(100);

    const url = URL.createObjectURL(blob);
    const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
    const extension = targetFormat === 'jpeg' ? 'jpg' : 'png';
    const fileName = `${baseName}.${extension}`;

    return {
      blob,
      url,
      width,
      height,
      fileName,
      size: blob.size,
    };
  } finally {
    // Release objectUrl from loading
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Format bytes to readable string (e.g. 1.25 MB)
 */
export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

