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

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  platform: process.platform,
  getDrives: () => ipcRenderer.invoke('fs:getDrives'),
  listDir: (dir) => ipcRenderer.invoke('fs:listDir', dir),
  readFileText: (filePath) => ipcRenderer.invoke('fs:readFileText', filePath),
  batchRename: (operations) => ipcRenderer.invoke('fs:batchRename', operations),
  scanDuplicates: (options) => ipcRenderer.invoke('fs:scanDuplicates', options),
  deleteFiles: (paths, permanent) => ipcRenderer.invoke('fs:deleteFiles', paths, permanent),
  calculateHash: (filePath) => ipcRenderer.invoke('fs:calculateHash', filePath),
  getDiskUsage: (dir) => ipcRenderer.invoke('fs:getDiskUsage', dir),
  shredFile: (filePath) => ipcRenderer.invoke('fs:shredFile', filePath),
  openExternal: (targetPath, selectInExplorer) => ipcRenderer.invoke('fs:openExternal', targetPath, selectInExplorer),
  mkdir: (dirPath) => ipcRenderer.invoke('fs:mkdir', dirPath),
  selectFolderDialog: () => ipcRenderer.invoke('dialog:selectFolder'),
  closeApp: () => ipcRenderer.invoke('app:close')
});
