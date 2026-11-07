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

export type AspectRatioType = '9:16' | '1:1' | '16:9' | '4:5';

export type FilterEffectType =
  | 'none'
  | 'cyberpunk'
  | 'retro_vhs'
  | 'cinematic'
  | 'pastel'
  | 'bw'
  | 'vivid'
  | 'glitch'
  | 'film_grain'
  | 'vignette';

export type SubtitleAnimationType =
  | 'none'
  | 'fade'
  | 'pop'
  | 'slide_up'
  | 'typewriter'
  | 'bounce'
  | 'neon';

export interface VideoClip {
  id: string;
  name: string;
  url: string;
  file?: File;
  duration: number; // in seconds
  trimStart: number; // in seconds
  trimEnd: number; // in seconds
  speed: number; // 0.25, 0.5, 1, 1.5, 2, 3
  volume: number; // 0 ~ 1
  rotation: number; // 0, 90, 180, 270
  flipH: boolean;
  flipV: boolean;
  filters: {
    brightness: number; // 50 ~ 200 (100 normal)
    contrast: number; // 50 ~ 200 (100 normal)
    saturation: number; // 0 ~ 250 (100 normal)
    blur: number; // 0 ~ 20px
    warmth: number; // -100 ~ 100 (0 normal)
    exposure: number; // -100 ~ 100 (0 normal)
  };
  effect: FilterEffectType;
  chromaKey: {
    enabled: boolean;
    color: string; // hex, default #00ff00
    similarity: number; // 0 ~ 100
    smoothness: number; // 0 ~ 100
    bgType: 'color' | 'gradient' | 'image';
    bgColor: string;
    bgGradient: string;
    bgImageUrl?: string;
  };
}

export interface SubtitleTrack {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
  font: string;
  fontSize: number;
  color: string;
  strokeColor: string;
  strokeWidth: number;
  bgColor: string;
  bgPadding: number;
  hasBackground: boolean;
  posX: number; // 0 ~ 100 (%)
  posY: number; // 0 ~ 100 (%)
  animation: SubtitleAnimationType;
  textAlign: 'left' | 'center' | 'right';
}

export interface AudioTrack {
  id: string;
  name: string;
  url: string;
  type: 'bgm' | 'voiceover' | 'sfx';
  startTime: number;
  duration: number;
  volume: number; // 0 ~ 1
  fadeIn: number; // in seconds
  fadeOut: number; // in seconds
}

export interface StickerOverlay {
  id: string;
  name: string;
  type: 'emoji' | 'badge' | 'gif' | 'shape';
  content: string; // emoji character, svg string, or image URL
  posX: number; // 0 ~ 100 (%)
  posY: number; // 0 ~ 100 (%)
  scale: number; // 0.5 ~ 3
  rotation: number; // 0 ~ 360
  startTime: number;
  endTime: number;
  animation: 'none' | 'pulse' | 'bounce' | 'spin' | 'float';
}

export interface TemplatePreset {
  id: string;
  name: string;
  badge: string;
  category: string;
  iconName: string;
  description: string;
  aspectRatio: AspectRatioType;
  speed: number;
  filter: FilterEffectType;
  sampleSubtitles: Array<{ text: string; start: number; end: number; animation: SubtitleAnimationType }>;
  stickerPreset?: { content: string; name: string };
  bgmName: string;
}

export interface DVEProjectData {
  version: string;
  title: string;
  updatedAt: number;
  aspectRatio: AspectRatioType;
  clips: VideoClip[];
  subtitles: SubtitleTrack[];
  audioTracks: AudioTrack[];
  stickers: StickerOverlay[];
}

export type TabType =
  | 'edit'
  | 'filters'
  | 'subtitles'
  | 'audio'
  | 'templates'
  | 'stickers'
  | 'chromakey'
  | 'export';
