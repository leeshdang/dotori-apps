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

export interface CaptureResult {
  dataUrl: string;
  width: number;
  height: number;
  title: string;
}

export interface RegionCaptureResult extends CaptureResult {
  cancelled?: boolean;
}

/**
 * Direct desktop drag-and-drop region capture (WebView2 DotoriHost only)
 * Keeps the DCT app completely unchanged while showing a crosshair coordinate pointer across the live desktop.
 */
export async function captureRegionNative(): Promise<RegionCaptureResult | null> {
  const native = (window as any).dotoriNative;
  if (!native || typeof native.captureRegionNative !== 'function') {
    return null;
  }

  const res = await native.captureRegionNative();
  if (res?.cancelled) {
    return { cancelled: true, dataUrl: '', width: 0, height: 0, title: '' };
  }

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return {
    dataUrl: res.dataUrl,
    width: res.width || 0,
    height: res.height || 0,
    title: `DotoriCapture_${timestamp}`,
  };
}

/**
 * Capture screen, window, or monitor
 * When running in WebView2 DotoriHost, uses direct native GDI screen capture without browser prompts!
 */
export async function captureDisplayMedia(
  preferCurrentTab: boolean = false
): Promise<CaptureResult> {
  const native = (window as any).dotoriNative;
  if (native && typeof native.captureScreenNative === 'function' && !preferCurrentTab) {
    try {
      const res = await native.captureScreenNative();
      if (res && res.dataUrl) {
        const now = new Date();
        const pad = (n: number) => String(n).padStart(2, '0');
        const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
        return {
          dataUrl: res.dataUrl,
          width: res.width || window.screen.width,
          height: res.height || window.screen.height,
          title: `DotoriCapture_${timestamp}`,
        };
      }
    } catch (nativeErr) {
      console.warn('Native capture failed, falling back to WebRTC API:', nativeErr);
    }
  }

  const constraints: DisplayMediaStreamOptions = {
    video: {
      displaySurface: 'monitor',
      // @ts-ignore
      cursor: 'always',
    },
    audio: false,
  };

  const stream = await navigator.mediaDevices.getDisplayMedia(constraints);
  const track = stream.getVideoTracks()[0];
  const settings = track.getSettings();

  const video = document.createElement('video');
  video.srcObject = stream;
  video.autoplay = true;
  video.muted = true;
  video.playsInline = true;

  await new Promise<void>((resolve) => {
    video.onloadedmetadata = () => {
      video.play().then(() => resolve());
    };
  });

  // Short delay to ensure video frame is fully decoded
  await new Promise((r) => setTimeout(r, 150));

  const width = video.videoWidth || settings.width || 1920;
  const height = video.videoHeight || settings.height || 1080;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    track.stop();
    throw new Error('Canvas 2D context not available');
  }

  ctx.drawImage(video, 0, 0, width, height);

  // Stop video stream immediately
  track.stop();
  stream.getTracks().forEach((t) => t.stop());

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const title = `DotoriCapture_${timestamp}`;

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width,
    height,
    title,
  };
}

/**
 * Load an image from an uploaded File or Drag-and-Drop
 */
export function loadImageFromFile(file: File): Promise<CaptureResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const title = file.name.replace(/\.[^/.]+$/, '') || 'Imported_Image';
        resolve({
          dataUrl,
          width: img.naturalWidth,
          height: img.naturalHeight,
          title,
        });
      };
      img.onerror = () => reject(new Error('Failed to load image file'));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Read image from clipboard via Clipboard API or paste event
 */
export async function readImageFromClipboard(): Promise<CaptureResult | null> {
  try {
    const items = await navigator.clipboard.read();
    for (const item of items) {
      const imageType = item.types.find((t) => t.startsWith('image/'));
      if (imageType) {
        const blob = await item.getType(imageType);
        const file = new File([blob], 'Clipboard_Image.png', { type: imageType });
        return await loadImageFromFile(file);
      }
    }
  } catch (err) {
    console.warn('Direct clipboard read failed or not permitted, fallback to paste event', err);
  }
  return null;
}
