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

export type TargetFormat = 'jpeg' | 'png';

export type ConversionStatus = 'idle' | 'converting' | 'completed' | 'error';

export interface ImageFileItem {
  id: string;
  file: File;
  name: string;
  originalFormat: string;
  originalSize: number;
  originalWidth: number;
  originalHeight: number;
  previewUrl: string;

  targetFormat: TargetFormat;
  status: ConversionStatus;
  progress: number;
  errorMessage?: string;

  // Converted result
  convertedBlob?: Blob;
  convertedUrl?: string;
  convertedSize?: number;
  convertedWidth?: number;
  convertedHeight?: number;
  convertedFileName?: string;
}

export type Language = 'ko' | 'en' | 'ja' | 'zh';
export type Theme = 'dotori' | 'fresh-white';
export type ViewMode = 'desktop' | 'mobile';

