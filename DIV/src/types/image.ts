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
 * WinView Studio - Core Image & State Types
 * Compliant with clean architecture, zero license conflicts
 */

export interface ExifMetadata {
  cameraMake?: string;
  cameraModel?: string;
  lens?: string;
  exposureTime?: string;
  fNumber?: string;
  iso?: number;
  focalLength?: string;
  dateTaken?: string;
  colorSpace?: string;
  software?: string;
  gps?: {
    latitude?: number;
    longitude?: number;
  };
}

export interface FolderItem {
  name: string;
  path: string;
  isParent?: boolean;
}

export interface ImageItem {
  id: string;
  name: string;
  src: string; // Data URL or Object URL
  originalSrc: string; // Unmodified source for revert
  width: number;
  height: number;
  sizeBytes: number;
  format: 'JPEG' | 'PNG' | 'WEBP' | 'GIF' | 'SVG' | 'BMP' | 'ICO' | 'AVIF' | 'UNKNOWN';
  lastModified?: number;
  exif?: ExifMetadata;
  category?: string;
  folderPath?: string;
}

export interface FilterSettings {
  brightness: number; // -100 to 100
  contrast: number; // -100 to 100
  saturation: number; // -100 to 100
  exposure: number; // -100 to 100
  temperature: number; // -100 to 100 (warm / cool)
  vignette: number; // 0 to 100
  blur: number; // 0 to 20
  sharpen: number; // 0 to 100
  grayscale: boolean;
  sepia: boolean;
  invert: boolean;
}

export interface TransformSettings {
  rotation: number; // 0, 90, 180, 270 (or custom angle)
  flipH: boolean;
  flipV: boolean;
}

export interface CropRect {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  width: number; // normalized 0..1
  height: number; // normalized 0..1
}

export interface WatermarkSettings {
  enabled: boolean;
  text: string;
  fontSize: number;
  color: string;
  opacity: number;
  position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'center';
}

export interface ImageEditState {
  filters: FilterSettings;
  transform: TransformSettings;
  cropRect: CropRect | null;
  watermark: WatermarkSettings;
}

export type SlideshowTransition = 'fade' | 'slide' | 'zoom' | 'none';

export interface SlideshowConfig {
  isPlaying: boolean;
  intervalSec: number;
  transition: SlideshowTransition;
  loop: boolean;
  shuffle: boolean;
}

export interface ColorPickData {
  r: number;
  g: number;
  b: number;
  hex: string;
  x: number;
  y: number;
}

export interface HistogramData {
  r: number[];
  g: number[];
  b: number[];
  luminance: number[];
  maxBin: number;
}
