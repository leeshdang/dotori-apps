export type Language = 'ko' | 'en' | 'ja' | 'zh';

export type AppTheme = 'dotori' | 'fresh-white';

export type ActiveTab = 'pages' | 'merge' | 'convert' | 'stamp' | 'compress';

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
  type: 'pdf' | 'image';
  data: Uint8Array;
  pageCount: number;
}

export interface StampItem {
  id: string;
  type: 'image' | 'draw' | 'text';
  dataUrl: string;
  pageIndex: number; // 0-based target page
  x: number; // percentage (0-100) or pt
  y: number;
  width: number;
  height: number;
}

