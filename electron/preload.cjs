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

contextBridge.exposeInMainWorld('dotoriNative', {
  isElectron: true,
  writeClipboardImage: (dataUrl) => ipcRenderer.invoke('dotori:write-clipboard', dataUrl),
  readClipboardImage: () => ipcRenderer.invoke('dotori:read-clipboard'),
  hideWindow: () => ipcRenderer.invoke('dotori:hide-window'),
  showWindow: () => ipcRenderer.invoke('dotori:show-window'),
  maximizeWindow: () => ipcRenderer.invoke('dotori:maximize-window'),
  unmaximizeWindow: () => ipcRenderer.invoke('dotori:unmaximize-window'),
  isMaximized: () => ipcRenderer.invoke('dotori:is-maximized'),
});
