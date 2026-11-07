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

export interface FileItem {
  name: string;
  path: string;
  isDirectory: boolean;
  isFile: boolean;
  size: number;
  mtime: string;
  ctime: string;
  ext: string;
}

export interface DuplicateGroup {
  hash: string;
  size: number;
  files: Array<{
    path: string;
    name: string;
    size: number;
    mtime: string;
  }>;
}

export interface DuplicateScanResult {
  scannedCount: number;
  duplicateGroupsCount: number;
  duplicateGroups: DuplicateGroup[];
}

export interface RenameOperation {
  oldPath: string;
  newPath: string;
}

export interface BatchRenameResult {
  results: Array<{
    success: boolean;
    oldPath: string;
    newPath?: string;
    error?: string;
  }>;
  undoOperations: RenameOperation[];
}

export interface DiskUsageItem {
  name: string;
  path: string;
  isDirectory: boolean;
  size: number;
  fileCount: number;
}

export interface DiskUsageResult {
  targetDir: string;
  totalFolderSize: number;
  items: DiskUsageItem[];
}

export interface Bookmark {
  id: string;
  name: string;
  path: string;
  icon?: string;
}

export interface FavoriteFile {
  id: string;
  name: string;
  path: string;
  ext: string;
  size: number;
  addedAt: string;
}
