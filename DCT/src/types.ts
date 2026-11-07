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

export type Language = 'ko' | 'en' | 'ja' | 'zh';

export type ToolType =
  | 'select'
  | 'crop'
  | 'pen'
  | 'highlighter'
  | 'line'
  | 'arrow'
  | 'rect'
  | 'circle'
  | 'text'
  | 'mosaic'
  | 'blur'
  | 'step'
  | 'stamp';

export type CaptureDelay = 0 | 3 | 5 | 10;

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface EditorShape {
  id: string;
  type: ToolType;
  points?: Point[];
  rect?: Rect;
  color: string;
  fillColor?: string;
  strokeWidth: number;
  opacity?: number;
  text?: string;
  fontSize?: number;
  stepNumber?: number;
  stampIcon?: string;
  pixelSize?: number; // for mosaic
  blurRadius?: number; // for blur
}

export interface ImageAdjustment {
  brightness: number; // -100 ~ 100
  contrast: number;   // -100 ~ 100
  saturation: number; // -100 ~ 100
  grayscale: boolean;
  invert: boolean;
  sepia: boolean;
}

export interface TransformState {
  rotation: number; // 0, 90, 180, 270
  flipH: boolean;
  flipV: boolean;
}

export interface HistoryItem {
  id: string;
  dataUrl: string;
  timestamp: number;
  width: number;
  height: number;
  name: string;
}
