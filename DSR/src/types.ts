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

export type TabType = 'record' | 'pip' | 'library' | 'settings' | 'legal';

export type ResolutionPreset = '4k' | '2k' | '1080p' | '720p' | 'screen';
export type FpsPreset = 30 | 60 | 120;
export type VideoCodec = 'video/mp4;codecs=avc1.4d002a' | 'video/mp4' | 'video/webm;codecs=vp9' | 'video/webm;codecs=av01' | 'video/webm;codecs=vp8' | 'default';
export type AudioMode = 'mixed' | 'system' | 'mic' | 'none';
export type PipShape = 'circle' | 'rounded' | 'square' | 'pill';
export type PipPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'custom';
export type VideoFilter = 'none' | 'bright' | 'contrast' | 'grayscale' | 'vintage' | 'cyberpunk' | 'warm';
export type CropPreset = 'free' | '16:9' | '9:16' | '1:1' | '4:3' | '21:9';

export interface CropConfig {
  enabled: boolean;
  x: number; // 0..1 relative percentage or pixels
  y: number;
  width: number;
  height: number;
  preset: CropPreset;
}

export interface ChromaKeyConfig {
  enabled: boolean;
  color: string; // Hex color e.g. #00ff00
  tolerance: number; // 0..100
  smoothness: number; // 0..100
  spillReduction: number; // 0..100
}

export interface PipConfig {
  enabled: boolean;
  shape: PipShape;
  position: PipPosition;
  customX: number; // 0..100%
  customY: number; // 0..100%
  size: number; // e.g. 240px
  mirror: boolean;
  filter: VideoFilter;
  chromaKey: ChromaKeyConfig;
  opacity: number; // 0..1
}

export interface RecorderSettings {
  resolution: ResolutionPreset;
  fps: FpsPreset;
  bitrateMbps: number; // e.g. 50 for 4K lossless
  codec: VideoCodec;
  audioMode: AudioMode;
  audioBitrateKbps: number; // 128, 192, 320
  micVolume: number; // 0..2
  systemVolume: number; // 0..2
  countdownSeconds: number; // 0, 3, 5
  showTouchRipples: boolean;
  losslessMode: boolean; // Ultra high bitrate & 0 frame drop optimization
  autoSaveToDevice: boolean;
}

export interface RecordedItem {
  id: string;
  title: string;
  duration: number; // seconds
  timestamp: number;
  type: 'video' | 'gif';
  blob: Blob;
  url: string;
  resolution: string;
  fps: number;
  sizeBytes: number;
  codec: string;
  thumbnailUrl?: string;
}

export interface RecordingStats {
  elapsedSeconds: number;
  estimatedBytes: number;
  actualFps: number;
  droppedFrames: number;
  audioLevel: number;
}
