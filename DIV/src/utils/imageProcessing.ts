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

/**
 * High-performance canvas-based image processing engine
 * Zero-dependency, pure web standards (Canvas2D & TypedArrays)
 */

import { FilterSettings, TransformSettings, CropRect, WatermarkSettings, HistogramData } from '../types/image';

export function createOffscreenCanvas(width: number, height: number, willReadFrequently = false): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d', willReadFrequently ? { willReadFrequently: true } : undefined)!;
  return [canvas, ctx];
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    if (src.startsWith('http')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Builds CSS filter string for high-speed hardware-accelerated preview
 */
export function buildCssFilterString(filters: FilterSettings): string {
  const parts: string[] = [];

  if (filters.brightness !== 0 || filters.exposure !== 0) {
    const b = 100 + filters.brightness + filters.exposure * 0.8;
    parts.push(`brightness(${Math.max(0, b)}%)`);
  }

  if (filters.contrast !== 0) {
    const c = 100 + filters.contrast;
    parts.push(`contrast(${Math.max(0, c)}%)`);
  }

  if (filters.saturation !== 0) {
    const s = 100 + filters.saturation;
    parts.push(`saturate(${Math.max(0, s)}%)`);
  }

  if (filters.grayscale) parts.push('grayscale(100%)');
  if (filters.sepia) parts.push('sepia(100%)');
  if (filters.invert) parts.push('invert(100%)');

  if (filters.blur > 0) {
    parts.push(`blur(${filters.blur}px)`);
  }

  // Hue-rotate / temperature approximation
  if (filters.temperature !== 0) {
    // Warm shifts positive, cool shifts negative
    parts.push(`hue-rotate(${filters.temperature * 0.25}deg)`);
  }

  return parts.join(' ');
}

/**
 * Renders complete filtered, transformed, cropped image to a Canvas
 */
export async function processImageToCanvas(
  img: HTMLImageElement,
  filters: FilterSettings,
  transform: TransformSettings,
  cropRect: CropRect | null,
  watermark?: WatermarkSettings
): Promise<HTMLCanvasElement> {
  const isRotated90 = transform.rotation === 90 || transform.rotation === 270;
  const originalW = img.naturalWidth || img.width;
  const originalH = img.naturalHeight || img.height;

  // Step 1: Handle rotation and flipping
  const stage1W = isRotated90 ? originalH : originalW;
  const stage1H = isRotated90 ? originalW : originalH;

  const [tCanvas, tCtx] = createOffscreenCanvas(stage1W, stage1H);

  tCtx.save();
  tCtx.translate(stage1W / 2, stage1H / 2);
  tCtx.rotate((transform.rotation * Math.PI) / 180);
  tCtx.scale(transform.flipH ? -1 : 1, transform.flipV ? -1 : 1);
  tCtx.drawImage(img, -originalW / 2, -originalH / 2);
  tCtx.restore();

  // Step 2: Handle Crop if specified
  let workingCanvas = tCanvas;
  if (cropRect) {
    const cropX = Math.max(0, Math.round(cropRect.x * stage1W));
    const cropY = Math.max(0, Math.round(cropRect.y * stage1H));
    const cropW = Math.max(1, Math.min(stage1W - cropX, Math.round(cropRect.width * stage1W)));
    const cropH = Math.max(1, Math.min(stage1H - cropY, Math.round(cropRect.height * stage1H)));

    const [cCanvas, cCtx] = createOffscreenCanvas(cropW, cropH);
    cCtx.drawImage(tCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
    workingCanvas = cCanvas;
  }

  const finalW = workingCanvas.width;
  const finalH = workingCanvas.height;
  const cssFilter = buildCssFilterString(filters);
  const hasWatermark = Boolean(watermark && watermark.enabled && watermark.text.trim());

  // Fast path: if no filters, vignette, or watermark, return workingCanvas directly without copying
  if (!cssFilter && filters.vignette <= 0 && !hasWatermark) {
    return workingCanvas;
  }

  const [fCanvas, fCtx] = createOffscreenCanvas(finalW, finalH);

  // Apply CSS filters directly to canvas context
  if (cssFilter) {
    fCtx.filter = cssFilter;
  }
  fCtx.drawImage(workingCanvas, 0, 0);
  fCtx.filter = 'none';

  // Apply Vignette if active
  if (filters.vignette > 0) {
    const radius = Math.max(finalW, finalH) * 0.75;
    const vigGrad = fCtx.createRadialGradient(
      finalW / 2,
      finalH / 2,
      radius * 0.4,
      finalW / 2,
      finalH / 2,
      radius
    );
    vigGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vigGrad.addColorStop(1, `rgba(0, 0, 0, ${(filters.vignette / 100) * 0.85})`);
    fCtx.fillStyle = vigGrad;
    fCtx.fillRect(0, 0, finalW, finalH);
  }

  // Apply Watermark if active
  if (watermark && watermark.enabled && watermark.text.trim()) {
    fCtx.save();
    fCtx.font = `600 ${watermark.fontSize}px 'Plus Jakarta Sans', sans-serif`;
    fCtx.fillStyle = watermark.color;
    fCtx.globalAlpha = watermark.opacity;

    const padding = 28;
    const metrics = fCtx.measureText(watermark.text);
    let wx = padding;
    let wy = finalH - padding;

    if (watermark.position === 'bottom-right') {
      wx = finalW - metrics.width - padding;
      wy = finalH - padding;
    } else if (watermark.position === 'bottom-left') {
      wx = padding;
      wy = finalH - padding;
    } else if (watermark.position === 'top-right') {
      wx = finalW - metrics.width - padding;
      wy = padding + watermark.fontSize;
    } else if (watermark.position === 'top-left') {
      wx = padding;
      wy = padding + watermark.fontSize;
    } else if (watermark.position === 'center') {
      wx = (finalW - metrics.width) / 2;
      wy = finalH / 2;
    }

    // Subtle drop shadow for legibility
    fCtx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    fCtx.shadowBlur = 6;
    fCtx.shadowOffsetX = 1;
    fCtx.shadowOffsetY = 1;

    fCtx.fillText(watermark.text, wx, wy);
    fCtx.restore();
  }

  return fCanvas;
}

/**
 * Computes RGBLuminance histogram with 256 bins
 */
export function calculateHistogram(canvas: HTMLCanvasElement): HistogramData {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const r = new Array(256).fill(0);
  const g = new Array(256).fill(0);
  const b = new Array(256).fill(0);
  const luminance = new Array(256).fill(0);

  if (!ctx) return { r, g, b, luminance, maxBin: 1 };

  // Sample down to a max 400x300 for ultra-fast calculation
  const sampleW = Math.min(400, canvas.width);
  const sampleH = Math.min(300, canvas.height);
  const [sCanvas, sCtx] = createOffscreenCanvas(sampleW, sampleH);
  sCtx.drawImage(canvas, 0, 0, sampleW, sampleH);

  const imgData = sCtx.getImageData(0, 0, sampleW, sampleH);
  const data = imgData.data;

  let maxVal = 0;
  for (let i = 0; i < data.length; i += 4) {
    const red = data[i];
    const green = data[i + 1];
    const blue = data[i + 2];
    const lum = Math.round(0.2126 * red + 0.7152 * green + 0.0722 * blue);

    r[red]++;
    g[green]++;
    b[blue]++;
    luminance[lum]++;

    if (r[red] > maxVal) maxVal = r[red];
    if (g[green] > maxVal) maxVal = g[green];
    if (b[blue] > maxVal) maxVal = b[blue];
  }

  return { r, g, b, luminance, maxBin: Math.max(1, maxVal) };
}

/**
 * Samples pixel color at specified canvas coordinates (for Color Loupe / Eyedropper)
 */
export function samplePixelColor(canvas: HTMLCanvasElement, x: number, y: number): { r: number; g: number; b: number; a: number; hex: string } {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) {
    return { r: 0, g: 0, b: 0, a: 0, hex: '#000000' };
  }

  const pixel = ctx.getImageData(Math.floor(x), Math.floor(y), 1, 1).data;
  const r = pixel[0];
  const g = pixel[1];
  const b = pixel[2];
  const a = pixel[3];
  const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;

  return { r, g, b, a, hex };
}

/**
 * Extracts top 5 dominant colors
 */
export function extractDominantColors(canvas: HTMLCanvasElement): string[] {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return ['#0078D4', '#2B2B2B', '#E5E5E5'];

  const sampleW = 50;
  const sampleH = 50;
  const [sCanvas, sCtx] = createOffscreenCanvas(sampleW, sampleH);
  sCtx.drawImage(canvas, 0, 0, sampleW, sampleH);

  const imgData = sCtx.getImageData(0, 0, sampleW, sampleH).data;
  const colorCounts = new Map<string, number>();

  for (let i = 0; i < imgData.length; i += 16) {
    const r = Math.round(imgData[i] / 32) * 32;
    const g = Math.round(imgData[i + 1] / 32) * 32;
    const b = Math.round(imgData[i + 2] / 32) * 32;
    const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
    colorCounts.set(hex, (colorCounts.get(hex) || 0) + 1);
  }

  const sorted = Array.from(colorCounts.entries()).sort((a, b) => b[1] - a[1]);
  return sorted.slice(0, 6).map(([hex]) => hex);
}

/**
 * Formats bytes to human-readable size (KB, MB)
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}
