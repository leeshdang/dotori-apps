const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('dotoriNative', {
  isElectron: true,
  isWebView2: false,
  saveFilePrompt: (options) => ipcRenderer.invoke('dan:save-file', options || {}),
  openFilePrompt: (options) => ipcRenderer.invoke('dan:open-file', options || {}),
});
