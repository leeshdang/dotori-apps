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
  getHistory: () => ipcRenderer.invoke('clipboard:getHistory'),
  saveHistory: (items) => ipcRenderer.invoke('clipboard:saveHistory', items),
  writeText: (text) => ipcRenderer.invoke('clipboard:writeText', text),
  writeImage: (dataUrl) => ipcRenderer.invoke('clipboard:writeImage', dataUrl),
  readCurrent: () => ipcRenderer.invoke('clipboard:readCurrent'),
  setMonitoring: (enabled) => ipcRenderer.invoke('clipboard:setMonitoring', enabled),
  getMonitoringStatus: () => ipcRenderer.invoke('clipboard:getMonitoringStatus'),
  exportData: (data, format) => ipcRenderer.invoke('clipboard:exportData', { data, format }),
  importData: () => ipcRenderer.invoke('clipboard:importData'),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  closeApp: () => ipcRenderer.invoke('app:close'),
  minimizeApp: () => ipcRenderer.invoke('app:minimize'),
  maximizeApp: () => ipcRenderer.invoke('app:maximize'),
  onClipboardChanged: (callback) => {
    const listener = (_event, clip) => callback(clip);
    ipcRenderer.on('clipboard:changed', listener);
    return () => ipcRenderer.removeListener('clipboard:changed', listener);
  }
});
