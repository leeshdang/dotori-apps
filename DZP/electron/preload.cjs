const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Dialogs
  openFiles: () => ipcRenderer.invoke('dialog:open-files'),
  openFolder: () => ipcRenderer.invoke('dialog:open-folder'),
  saveArchive: (options) => ipcRenderer.invoke('dialog:save-archive', options),
  selectExtractDir: (defaultPath) => ipcRenderer.invoke('dialog:select-extract-dir', defaultPath),

  // Archive operations
  listArchive: (archivePath, password) => ipcRenderer.invoke('archive:list', archivePath, password),
  compress: (options) => ipcRenderer.invoke('archive:compress', options),
  extract: (options) => ipcRenderer.invoke('archive:extract', options),
  testArchive: (archivePath, password) => ipcRenderer.invoke('archive:test', archivePath, password),
  previewFile: (options) => ipcRenderer.invoke('archive:preview-file', options),
  cancelOperation: () => ipcRenderer.invoke('archive:cancel'),

  // Shell & Utilities
  openFolderInExplorer: (path) => ipcRenderer.invoke('shell:open-folder', path),
  getSystemInfo: () => ipcRenderer.invoke('app:get-system-info'),

  // Windows Context Menu Registry
  checkRegistryStatus: () => ipcRenderer.invoke('reg:check-status'),
  installRegistry: () => ipcRenderer.invoke('reg:install'),
  uninstallRegistry: () => ipcRenderer.invoke('reg:uninstall'),

  // Events from main
  onProgress: (callback) => {
    const subscription = (event, data) => callback(data);
    ipcRenderer.on('archive:progress', subscription);
    return () => ipcRenderer.removeListener('archive:progress', subscription);
  },
  onCliAction: (callback) => {
    const subscription = (event, data) => callback(data);
    ipcRenderer.on('cli:action', subscription);
    return () => ipcRenderer.removeListener('cli:action', subscription);
  }
});
