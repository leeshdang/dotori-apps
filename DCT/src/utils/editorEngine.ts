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

import { EditorShape, ImageAdjustment, TransformState, Point, Rect } from '../types';

/**
 * Render the base image with color adjustments and geometric transforms onto target canvas
 */
export function renderBaseImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  transforms: TransformState,
  adjustments: ImageAdjustment
): void {
  const { rotation, flipH, flipV } = transforms;
  const rad = (rotation * Math.PI) / 180;

  ctx.save();

  // Apply filters
  const filterParts: string[] = [];
  if (adjustments.brightness !== 0) {
    filterParts.push(`brightness(${100 + adjustments.brightness}%)`);
  }
  if (adjustments.contrast !== 0) {
    filterParts.push(`contrast(${100 + adjustments.contrast}%)`);
  }
  if (adjustments.saturation !== 0) {
    filterParts.push(`saturate(${100 + adjustments.saturation}%)`);
  }
  if (adjustments.grayscale) {
    filterParts.push('grayscale(100%)');
  }
  if (adjustments.invert) {
    filterParts.push('invert(100%)');
  }
  if (adjustments.sepia) {
    filterParts.push('sepia(100%)');
  }

  if (filterParts.length > 0) {
    ctx.filter = filterParts.join(' ');
  }

  // Handle transforms around canvas center
  const cx = ctx.canvas.width / 2;
  const cy = ctx.canvas.height / 2;

  ctx.translate(cx, cy);
  ctx.rotate(rad);
  ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

  // If rotated by 90 or 270, image aspect is swapped
  const isSwap = rotation === 90 || rotation === 270;
  const drawW = isSwap ? img.naturalHeight : img.naturalWidth;
  const drawH = isSwap ? img.naturalWidth : img.naturalHeight;

  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  ctx.restore();
}

/**
 * Apply mosaic (pixelation) effect to a rectangular region
 */
export function applyMosaicToRect(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  pixelSize: number = 12
): void {
  const { x, y, width, height } = rect;
  if (width <= 0 || height <= 0) return;

  const rx = Math.max(0, Math.floor(x));
  const ry = Math.max(0, Math.floor(y));
  const rw = Math.min(ctx.canvas.width - rx, Math.floor(width));
  const rh = Math.min(ctx.canvas.height - ry, Math.floor(height));

  if (rw <= 0 || rh <= 0) return;

  try {
    const imgData = ctx.getImageData(rx, ry, rw, rh);
    const data = imgData.data;

    for (let py = 0; py < rh; py += pixelSize) {
      for (let px = 0; px < rw; px += pixelSize) {
        let r = 0, g = 0, b = 0, a = 0, count = 0;
        const bw = Math.min(pixelSize, rw - px);
        const bh = Math.min(pixelSize, rh - py);

        for (let dy = 0; dy < bh; dy++) {
          for (let dx = 0; dx < bw; dx++) {
            const idx = ((py + dy) * rw + (px + dx)) * 4;
            r += data[idx];
            g += data[idx + 1];
            b += data[idx + 2];
            a += data[idx + 3];
            count++;
          }
        }

        r = Math.round(r / count);
        g = Math.round(g / count);
        b = Math.round(b / count);
        a = Math.round(a / count);

        for (let dy = 0; dy < bh; dy++) {
          for (let dx = 0; dx < bw; dx++) {
            const idx = ((py + dy) * rw + (px + dx)) * 4;
            data[idx] = r;
            data[idx + 1] = g;
            data[idx + 2] = b;
            data[idx + 3] = a;
          }
        }
      }
    }
    ctx.putImageData(imgData, rx, ry);
  } catch (err) {
    console.warn('Mosaic processing error (CORS or canvas security):', err);
  }
}

/**
 * Apply blur effect to a rectangular region
 */
export function applyBlurToRect(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  blurRadius: number = 8
): void {
  const { x, y, width, height } = rect;
  if (width <= 0 || height <= 0) return;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.filter = `blur(${blurRadius}px)`;
  ctx.drawImage(ctx.canvas, 0, 0);
  ctx.restore();
}

/**
 * Draw an arrow on canvas
 */
export function drawArrow(
  ctx: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  color: string,
  width: number
): void {
  const headLen = Math.max(14, width * 3.5);
  const angle = Math.atan2(to.y - from.y, to.x - from.x);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Main line
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();

  // Arrow head
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(
    to.x - headLen * Math.cos(angle - Math.PI / 6),
    to.y - headLen * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    to.x - headLen * Math.cos(angle + Math.PI / 6),
    to.y - headLen * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draw a Step Badge circle with number (e.g. 1, 2, 3...)
 */
export function drawStepBadge(
  ctx: CanvasRenderingContext2D,
  pos: Point,
  stepNumber: number,
  color: string,
  size: number = 28
): void {
  ctx.save();
  // Outer circle with shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;

  ctx.beginPath();
  ctx.arc(pos.x, pos.y, size / 2, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  // White border
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  // Number text
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(size * 0.55)}px Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(stepNumber), pos.x, pos.y);

  ctx.restore();
}

/**
 * Draw stamp icons (check, cross, warning, star, heart)
 */
export function drawStampIcon(
  ctx: CanvasRenderingContext2D,
  pos: Point,
  stamp: string,
  color: string,
  size: number = 32
): void {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;

  const s = size / 2;
  ctx.translate(pos.x, pos.y);

  if (stamp === 'check') {
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.6, 0);
    ctx.lineTo(-s * 0.1, s * 0.6);
    ctx.lineTo(s * 0.7, -s * 0.5);
    ctx.stroke();
  } else if (stamp === 'cross') {
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.6, -s * 0.6);
    ctx.lineTo(s * 0.6, s * 0.6);
    ctx.moveTo(s * 0.6, -s * 0.6);
    ctx.lineTo(-s * 0.6, s * 0.6);
    ctx.stroke();
  } else if (stamp === 'star') {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(
        Math.cos(((18 + i * 72) * Math.PI) / 180) * s,
        -Math.sin(((18 + i * 72) * Math.PI) / 180) * s
      );
      ctx.lineTo(
        Math.cos(((54 + i * 72) * Math.PI) / 180) * (s * 0.5),
        -Math.sin(((54 + i * 72) * Math.PI) / 180) * (s * 0.5)
      );
    }
    ctx.closePath();
    ctx.fill();
  } else if (stamp === 'heart') {
    ctx.fillStyle = color;
    ctx.beginPath();
    const d = s * 0.8;
    ctx.moveTo(0, d * 0.3);
    ctx.bezierCurveTo(-d, -d * 0.6, -d * 1.2, d * 0.4, 0, d * 1.1);
    ctx.bezierCurveTo(d * 1.2, d * 0.4, d, -d * 0.6, 0, d * 0.3);
    ctx.fill();
  } else if (stamp === 'alert') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s, s);
    ctx.lineTo(-s, s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.round(s * 1.1)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, s * 0.3);
  }

  ctx.restore();
}

/**
 * Render an individual shape onto the canvas
 */
export function renderShape(
  ctx: CanvasRenderingContext2D,
  shape: EditorShape
): void {
  ctx.save();

  if (shape.type === 'pen' && shape.points && shape.points.length > 1) {
    ctx.strokeStyle = shape.color;
    ctx.lineWidth = shape.strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(shape.points[0].x, shape.points[0].y);
    for (let i = 1; i < shape.points.length; i++) {
      ctx.lineTo(shape.points[i].x, shape.points[i].y);
    }
    ctx.stroke();
  } else if (shape.type === 'highlighter' && shape.points && shape.points.length > 1) {
    ctx.save();
    ctx.globalAlpha = 0.38;
    ctx.strokeStyle = shape.color;
    ctx.lineWidth = Math.max(16, shape.strokeWidth * 3);
    ctx.lineCap = 'square';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(shape.points[0].x, shape.points[0].y);
    for (let i = 1; i < shape.points.length; i++) {
      ctx.lineTo(shape.points[i].x, shape.points[i].y);
    }
    ctx.stroke();
    ctx.restore();
  } else if (shape.type === 'line' && shape.points && shape.points.length === 2) {
    ctx.strokeStyle = shape.color;
    ctx.lineWidth = shape.strokeWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shape.points[0].x, shape.points[0].y);
    ctx.lineTo(shape.points[1].x, shape.points[1].y);
    ctx.stroke();
  } else if (shape.type === 'arrow' && shape.points && shape.points.length === 2) {
    drawArrow(ctx, shape.points[0], shape.points[1], shape.color, shape.strokeWidth);
  } else if (shape.type === 'rect' && shape.rect) {
    ctx.lineWidth = shape.strokeWidth;
    ctx.strokeStyle = shape.color;
    if (shape.fillColor) {
      ctx.fillStyle = shape.fillColor;
      ctx.fillRect(shape.rect.x, shape.rect.y, shape.rect.width, shape.rect.height);
    }
    ctx.strokeRect(shape.rect.x, shape.rect.y, shape.rect.width, shape.rect.height);
  } else if (shape.type === 'circle' && shape.rect) {
    ctx.lineWidth = shape.strokeWidth;
    ctx.strokeStyle = shape.color;
    const cx = shape.rect.x + shape.rect.width / 2;
    const cy = shape.rect.y + shape.rect.height / 2;
    const rx = Math.abs(shape.rect.width / 2);
    const ry = Math.abs(shape.rect.height / 2);

    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    if (shape.fillColor) {
      ctx.fillStyle = shape.fillColor;
      ctx.fill();
    }
    ctx.stroke();
  } else if (shape.type === 'text' && shape.rect && shape.text) {
    const fontSize = shape.fontSize || 24;
    ctx.font = `bold ${fontSize}px Inter, 'Noto Sans KR', sans-serif`;
    ctx.textBaseline = 'top';

    const textMetrics = ctx.measureText(shape.text);
    const pad = 6;
    const boxW = textMetrics.width + pad * 2;
    const boxH = fontSize * 1.3 + pad * 2;

    // Optional background badge for high legibility
    ctx.fillStyle = 'rgba(10, 11, 20, 0.75)';
    ctx.beginPath();
    ctx.roundRect(shape.rect.x - pad, shape.rect.y - pad, boxW, boxH, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = shape.color;
    ctx.fillText(shape.text, shape.rect.x, shape.rect.y);
  } else if (shape.type === 'step' && shape.points && shape.points[0]) {
    drawStepBadge(ctx, shape.points[0], shape.stepNumber || 1, shape.color, 32);
  } else if (shape.type === 'stamp' && shape.points && shape.points[0]) {
    drawStampIcon(ctx, shape.points[0], shape.stampIcon || 'check', shape.color, 36);
  } else if (shape.type === 'mosaic' && shape.rect) {
    applyMosaicToRect(ctx, shape.rect, shape.pixelSize || 14);
  } else if (shape.type === 'blur' && shape.rect) {
    applyBlurToRect(ctx, shape.rect, shape.blurRadius || 10);
  }

  ctx.restore();
}
