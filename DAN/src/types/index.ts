import { DanDocument } from '../engine';

export type Language = 'ko' | 'en' | 'ja' | 'zh';
export type Theme = 'dotori' | 'fresh-white';
export type AppStatus = 'ready' | 'busy' | 'done' | 'failed';

export interface DocumentTab {
  id: string;
  doc: DanDocument;
  isDirty: boolean;
  openedFileDir?: string;
}
