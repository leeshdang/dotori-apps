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

import { FileItem, DuplicateScanResult, RenameOperation, BatchRenameResult, DiskUsageResult } from '../types';

declare global {
  interface Window {
    electronAPI?: {
      isElectron: boolean;
      platform: string;
      getDrives: () => Promise<string[]>;
      listDir: (dir: string) => Promise<{ dir: string; items: FileItem[]; error?: string }>;
      readFileText: (filePath: string) => Promise<{ content?: string; truncated?: boolean; totalSize?: number; error?: string }>;
      batchRename: (operations: RenameOperation[]) => Promise<BatchRenameResult>;
      scanDuplicates: (options: any) => Promise<DuplicateScanResult>;
      deleteFiles: (paths: string[], permanent?: boolean) => Promise<{ results: Array<{ path: string; success: boolean; error?: string }> }>;
      calculateHash: (filePath: string) => Promise<{ md5: string; sha1: string; sha256: string }>;
      getDiskUsage: (dir: string) => Promise<DiskUsageResult>;
      shredFile: (filePath: string) => Promise<{ success: boolean; path: string }>;
      openExternal: (targetPath: string, selectInExplorer?: boolean) => Promise<{ success: boolean }>;
      mkdir: (dirPath: string) => Promise<{ success: boolean; path: string }>;
      selectFolderDialog: () => Promise<string | null>;
      closeApp: () => Promise<void>;
    };
  }
}

export const isElectron = typeof window !== 'undefined' && !!window.electronAPI?.isElectron;

export const fsService = {
  async getDrives(): Promise<string[]> {
    if (isElectron && window.electronAPI) {
      return await window.electronAPI.getDrives();
    }
    const res = await fetch('/api/fs/drives');
    const data = await res.json();
    return data.drives || ['C:\\'];
  },

  async listDir(dir: string): Promise<{ dir: string; items: FileItem[]; error?: string }> {
    if (isElectron && window.electronAPI) {
      return await window.electronAPI.listDir(dir);
    }
    const res = await fetch(`/api/fs/list?dir=${encodeURIComponent(dir)}`);
    return await res.json();
  },

  getFileUrl(filePath: string): string {
    return `/api/fs/file?path=${encodeURIComponent(filePath)}`;
  },

  async readFileText(filePath: string): Promise<{ content?: string; truncated?: boolean; totalSize?: number; error?: string }> {
    if (isElectron && window.electronAPI) {
      return await window.electronAPI.readFileText(filePath);
    }
    const res = await fetch(`/api/fs/text?path=${encodeURIComponent(filePath)}`);
    return await res.json();
  },

  async batchRename(operations: RenameOperation[]): Promise<BatchRenameResult> {
    if (isElectron && window.electronAPI) {
      return await window.electronAPI.batchRename(operations);
    }
    const res = await fetch('/api/fs/batch-rename', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operations })
    });
    return await res.json();
  },

  async scanDuplicates(options: { dir: string; minSizeBytes?: number; extensions?: string[] }): Promise<DuplicateScanResult> {
    if (isElectron && window.electronAPI) {
      return await window.electronAPI.scanDuplicates(options);
    }
    const res = await fetch('/api/fs/duplicate-scan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(options)
    });
    return await res.json();
  },

  async deleteFiles(paths: string[], permanent: boolean = false): Promise<{ results: Array<{ path: string; success: boolean; error?: string }> }> {
    if (isElectron && window.electronAPI) {
      return await window.electronAPI.deleteFiles(paths, permanent);
    }
    const res = await fetch('/api/fs/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paths, permanent })
    });
    return await res.json();
  },

  async calculateHash(filePath: string): Promise<{ md5: string; sha1: string; sha256: string }> {
    if (isElectron && window.electronAPI) {
      return await window.electronAPI.calculateHash(filePath);
    }
    const res = await fetch('/api/fs/hash', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: filePath })
    });
    return await res.json();
  },

  async getDiskUsage(dir: string): Promise<DiskUsageResult> {
    if (isElectron && window.electronAPI) {
      return await window.electronAPI.getDiskUsage(dir);
    }
    const res = await fetch('/api/fs/disk-usage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dir })
    });
    return await res.json();
  },

  async shredFile(filePath: string): Promise<{ success: boolean; path: string }> {
    if (isElectron && window.electronAPI) {
      return await window.electronAPI.shredFile(filePath);
    }
    const res = await fetch('/api/fs/shred', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: filePath })
    });
    return await res.json();
  },

  async openExternal(targetPath: string, selectInExplorer: boolean = false): Promise<void> {
    if (isElectron && window.electronAPI) {
      await window.electronAPI.openExternal(targetPath, selectInExplorer);
      return;
    }
    await fetch('/api/fs/open-external', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: targetPath, selectInExplorer })
    });
  },

  async mkdir(dirPath: string): Promise<void> {
    if (isElectron && window.electronAPI) {
      await window.electronAPI.mkdir(dirPath);
      return;
    }
    await fetch('/api/fs/mkdir', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: dirPath })
    });
  },

  async closeApp(): Promise<void> {
    if (isElectron && window.electronAPI) {
      await window.electronAPI.closeApp();
    } else {
      window.close();
    }
  }
};
