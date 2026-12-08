export type Language = 'ko' | 'en' | 'ja' | 'zh';

export interface ArchiveItem {
  path: string;
  name: string;
  isDir: boolean;
  size: number;
  packedSize: number;
  modified: string;
  attributes: string;
  crc: string;
  encrypted: boolean;
}

export interface ArchiveInfo {
  path: string;
  size: number;
  type: string;
  totalFiles: number;
  totalSize: number;
  totalPackedSize: number;
}

export interface CompressOptions {
  targetPath: string;
  sourcePaths: string[];
  format: 'zip' | '7z' | 'tar' | 'gzip' | 'bzip2' | 'xz';
  compressionLevel: number; // 0, 1, 5, 7, 9
  splitSize: string; // 'none' | '10m' | '25m' | '100m' | '650m' | '700m' | '4700m' | '8500m' | custom
  password?: string;
  encryptionMethod?: 'aes256' | 'zipcrypto';
  encryptHeader?: boolean;
  cpuThreads?: number;
}

export interface ExtractOptions {
  archivePath: string;
  outputDir: string;
  password?: string;
  overwriteMode?: 'overwrite' | 'skip' | 'rename';
}

export interface SystemInfo {
  cpus: number;
  platform: string;
  arch: string;
  totalMem: number;
  freeMem: number;
  version: string;
}

export interface CliActionData {
  mode: 'normal' | 'compress' | 'compress-dialog' | 'quick-zip' | 'quick-7z' | 'extract' | 'extract-here' | 'extract-to-folder' | 'open';
  targets: string[];
}

declare const __APP_VERSION__: string;

declare global {
  interface Window {
    electronAPI?: {
      openFiles: () => Promise<string[]>;
      openFolder: () => Promise<string[]>;
      saveArchive: (options: { defaultName?: string; ext?: string }) => Promise<string | undefined>;
      selectExtractDir: (defaultPath?: string) => Promise<string | null>;
      listArchive: (archivePath: string, password?: string) => Promise<{ info: ArchiveInfo; items: ArchiveItem[] }>;
      compress: (options: CompressOptions) => Promise<{ success: boolean; targetPath: string }>;
      extract: (options: ExtractOptions) => Promise<{ success: boolean; outputDir: string }>;
      testArchive: (archivePath: string, password?: string) => Promise<{ success: boolean; message: string }>;
      previewFile: (options: { archivePath: string; itemPath: string; password?: string }) => Promise<{ success: boolean; path: string }>;
      cancelOperation: () => Promise<boolean>;
      openFolderInExplorer: (path: string) => Promise<boolean>;
      getSystemInfo: () => Promise<SystemInfo>;
      checkRegistryStatus: () => Promise<boolean>;
      installRegistry: () => Promise<boolean>;
      uninstallRegistry: () => Promise<boolean>;
      onProgress: (callback: (data: { percent: number; raw: string }) => void) => () => void;
      onCliAction: (callback: (data: CliActionData) => void) => () => void;
    };
    __APP_VERSION__?: string;
  }
}
