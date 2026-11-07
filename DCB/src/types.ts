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

export type ClipType =
  | 'text'
  | 'code'
  | 'json'
  | 'image'
  | 'color'
  | 'jwt'
  | 'url'
  | 'sql'
  | 'markdown'
  | 'shell'
  | 'regex'
  | 'base64';

export interface ClipItem {
  id: string;
  type: ClipType;
  content: string;
  languageDetected?: string;
  timestamp: number;
  isPinned: boolean;
  tags: string[];
  note?: string;
  charCount: number;
  lineCount: number;
  width?: number;
  height?: number;
  hasSecret?: boolean;
  isMasked?: boolean;
  copyCount?: number;
}

export interface SnippetTemplate {
  id: string;
  title: string;
  description: string;
  category: 'api' | 'react' | 'git' | 'docker' | 'sql' | 'regex' | 'shell' | 'custom';
  code: string;
  language: string;
  tags: string[];
  isBuiltin?: boolean;
}

export type FilterCategory =
  | 'all'
  | 'pinned'
  | 'code'
  | 'json'
  | 'image'
  | 'color'
  | 'url'
  | 'library';

export type SortOption = 'newest' | 'oldest' | 'charCount' | 'copyCount';

export interface ElectronAPI {
  isElectron: boolean;
  getHistory: () => Promise<ClipItem[]>;
  saveHistory: (items: ClipItem[]) => Promise<boolean>;
  writeText: (text: string) => Promise<boolean>;
  writeImage: (dataUrl: string) => Promise<boolean>;
  readCurrent: () => Promise<{ type: string; content: string; width?: number; height?: number } | null>;
  setMonitoring: (enabled: boolean) => Promise<boolean>;
  getMonitoringStatus: () => Promise<boolean>;
  exportData: (data: string, format: string) => Promise<{ success: boolean; path?: string; canceled?: boolean }>;
  importData: () => Promise<{ success: boolean; data?: any; error?: string } | null>;
  openExternal: (url: string) => Promise<void>;
  closeApp: () => Promise<void>;
  minimizeApp: () => Promise<void>;
  maximizeApp: () => Promise<void>;
  onClipboardChanged: (callback: (clip: ClipItem) => void) => () => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
    __APP_VERSION__?: string;
  }
}
