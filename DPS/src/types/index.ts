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

export type AppTheme = 'dotori' | 'fresh-white';

export type ActiveTab =
  | 'viewer'
  | 'editor'
  | 'pages'
  | 'convert'
  | 'ocr'
  | 'forms'
  | 'security'
  | 'share';

export type ViewMode = 'single' | 'continuous' | 'two-page';
export type SidebarMode = 'thumbnails' | 'bookmarks' | 'search';

export type PaperSize = 'A4' | 'A3' | 'A5' | 'B5' | 'Letter' | 'Legal';
export type PaperPattern = 'blank' | 'lined' | 'grid' | 'dotted' | 'manuscript';

export interface CreatePdfConfig {
  pageSize: PaperSize;
  orientation: 'portrait' | 'landscape';
  pattern: PaperPattern;
  pageCount: number;
  title: string;
  bodyText: string;
  fontSize: number;
}

export type EditorToolType =
  | 'select'
  | 'text'
  | 'replace-text'
  | 'highlight'
  | 'underline'
  | 'strikeout'
  | 'note'
  | 'pen'
  | 'rect'
  | 'circle'
  | 'line'
  | 'arrow'
  | 'image'
  | 'link'
  | 'stamp';

export interface EditorAnnotation {
  id: string;
  pageIndex: number; // 0-based index in current pages array
  type: Exclude<EditorToolType, 'select'>;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  width: number; // percentage 0..100
  height: number; // percentage 0..100
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  bold?: boolean;
  italic?: boolean;
  color: string;
  bgColor?: string;
  opacity?: number;
  strokeWidth?: number;
  points?: Array<{ x: number; y: number }>; // percentage coordinates 0..100
  imageDataUrl?: string;
  linkType?: 'url' | 'page';
  linkUrl?: string;
  linkPageIndex?: number; // 1-based display page
  noteAuthor?: string;
  noteTitle?: string;
}

export interface HeaderFooterConfig {
  enabled: boolean;
  headerLeft: string;
  headerCenter: string;
  headerRight: string;
  footerLeft: string;
  footerCenter: string;
  footerRight: string;
  startNumber: number;
  fontSize: number;
  color: string;
}

export interface WatermarkConfig {
  enabled: boolean;
  mode: 'text' | 'image';
  text: string;
  imageDataUrl?: string;
  opacity: number;
  fontSize: number;
  angle: number;
  color: string;
  tiled: boolean;
}

export interface BackgroundConfig {
  enabled: boolean;
  color: string;
  opacity: number;
}

export type FormFieldType =
  | 'text'
  | 'checkbox'
  | 'radio'
  | 'dropdown'
  | 'optionlist'
  | 'button'
  | 'signature';

export interface CustomFormField {
  id: string;
  pageIndex: number; // 0-based
  type: FormFieldType;
  name: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  width: number; // percentage 0..100
  height: number; // percentage 0..100
  defaultValue?: string;
  checked?: boolean;
  options?: string[];
  multiline?: boolean;
  required?: boolean;
  readOnly?: boolean;
  fontSize?: number;
  groupName?: string;
  buttonLabel?: string;
  signatureDataUrl?: string;
}

export interface DetectedFormField {
  name: string;
  type: 'text' | 'checkbox' | 'radio' | 'dropdown' | 'optionlist' | 'button' | 'unknown';
  value: string;
  checked: boolean;
  options: string[];
  readOnly: boolean;
}

export interface RedactionBox {
  id: string;
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  label?: string;
}

export interface OcrWordBox {
  text: string;
  x: number; // percentage 0..100
  y: number;
  width: number;
  height: number;
  confidence: number;
}

export interface OcrPageResult {
  pageIndex: number;
  text: string;
  confidence: number;
  words: OcrWordBox[];
  source: 'ocr' | 'embedded';
}

export interface PdfMetadataInfo {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
}

export interface BookmarkNode {
  title: string;
  pageIndex: number | null; // 0-based
  url?: string;
  children?: BookmarkNode[];
}

export interface PDFPageInfo {
  id: string; // unique page id
  fileId: string;
  fileName: string;
  originalPageIndex: number; // 0-based
  displayPageNumber: number;
  rotation: number; // 0, 90, 180, 270
  thumbnailUrl: string; // data URL of thumbnail image
  width: number;
  height: number;
  selected: boolean;
}

export interface LoadedFile {
  id: string;
  name: string;
  size: number;
  type: 'pdf' | 'image' | 'doc';
  data: Uint8Array;
  pageCount: number;
  password?: string;
}

export interface StampItem {
  id: string;
  type: 'image' | 'draw' | 'text';
  dataUrl: string;
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}
