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


// [Dotori] Apply the language selected in the installer (dotori-lang.txt) on first launch.
function dotoriHookInstallLang(win, extraKeys) {
  win.webContents.on('did-finish-load', () => {
    let lang = null;
    try {
      lang = require('fs').readFileSync(path.join(process.resourcesPath, 'dotori-lang.txt'), 'utf8').trim();
    } catch (e) { return; }
    if (!/^(ko|en|ja|zh)$/.test(lang)) return;
    const keys = JSON.stringify(['dotori_lang'].concat(extraKeys || []));
    win.webContents.executeJavaScript(
      "(function(){try{if(localStorage.getItem('dotori_lang_installed')==='" + lang + "')return false;" +
      keys + ".forEach(function(k){localStorage.setItem(k,'" + lang + "')});" +
      "localStorage.setItem('dotori_lang_installed','" + lang + "');return true;}catch(e){return false;}})()"
    ).then((changed) => { if (changed) win.webContents.reload(); }).catch(() => {});
  });
}

const { app, BrowserWindow, ipcMain, clipboard, nativeImage, dialog, shell, Tray, Menu, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Enforce Dotori branding standard: AppUserModelId prevents generic icon
app.setAppUserModelId('com.dotori.clipboard');

let mainWindow = null;
let tray = null;
let isMonitoring = true;
let monitorInterval = null;
let lastCopiedText = '';
let lastImageHash = '';

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
const dataFilePath = path.join(app.getPath('userData'), 'dotori_clipboard_history.json');

function loadSavedHistory() {
  try {
    if (fs.existsSync(dataFilePath)) {
      const content = fs.readFileSync(dataFilePath, 'utf8');
      return JSON.parse(content);
    }
  } catch (e) {
    console.error('Failed to load history:', e);
  }
  return [];
}

function saveHistoryToDisk(items) {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(items, null, 2), 'utf8');
    return true;
  } catch (e) {
    console.error('Failed to save history:', e);
    return false;
  }
}

function startClipboardMonitor() {
  if (monitorInterval) clearInterval(monitorInterval);

  try {
    lastCopiedText = clipboard.readText();
    const curImg = clipboard.readImage();
    if (curImg && !curImg.isEmpty()) {
      lastImageHash = crypto.createHash('md5').update(curImg.toBitmap()).digest('hex');
    }
  } catch (e) {}

  monitorInterval = setInterval(() => {
    if (!isMonitoring || !mainWindow || mainWindow.isDestroyed()) return;

    try {
      const text = clipboard.readText();
      if (text && text.trim() && text !== lastCopiedText) {
        lastCopiedText = text;
        const newClip = {
          id: 'clip_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
          type: 'text',
          content: text,
          timestamp: Date.now(),
          isPinned: false,
          tags: [],
          charCount: text.length,
          lineCount: text.split('\n').length
        };
        mainWindow.webContents.send('clipboard:changed', newClip);
        return;
      }

      // Check image if no text
      const image = clipboard.readImage();
      if (image && !image.isEmpty()) {
        const bmp = image.toBitmap();
        const hash = crypto.createHash('md5').update(bmp).digest('hex');
        if (hash !== lastImageHash) {
          lastImageHash = hash;
          const size = image.getSize();
          const dataUrl = image.toDataURL();
          const newClip = {
            id: 'clip_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
            type: 'image',
            content: dataUrl,
            width: size.width,
            height: size.height,
            timestamp: Date.now(),
            isPinned: false,
            tags: ['image'],
            charCount: dataUrl.length,
            lineCount: 1
          };
          mainWindow.webContents.send('clipboard:changed', newClip);
        }
      }
    } catch (err) {
      // ignore transient clipboard read locks
    }
  }, 500);
}

function createWindow() {
  const iconPath = path.join(__dirname, '../build/icon.png');

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: '#090A10',
    icon: iconPath,
    autoHideMenuBar: true,
    title: 'Dotori Clip Board (DCB)',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false
    }
  });

  if (isDev) {
    mainWindow.loadURL('http://127.0.0.1:5173');
  } else {
      dotoriHookInstallLang(mainWindow);
  mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  startClipboardMonitor();
}

function createTray() {
  try {
    const iconPath = path.join(__dirname, '../build/icon.png');
    tray = new Tray(iconPath);
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Dotori Clip Board 열기',
        click: () => {
          if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
          } else {
            createWindow();
          }
        }
      },
      {
        label: isMonitoring ? '클립보드 감시 일시중지' : '클립보드 감시 재개',
        click: (item) => {
          isMonitoring = !isMonitoring;
          item.label = isMonitoring ? '클립보드 감시 일시중지' : '클립보드 감시 재개';
        }
      },
      { type: 'separator' },
      {
        label: '종료',
        click: () => {
          app.isQuitting = true;
          app.quit();
        }
      }
    ]);
    tray.setToolTip('Dotori Clip Board (DCB)');
    tray.setContextMenu(contextMenu);
    tray.on('double-click', () => {
      if (mainWindow) {
        mainWindow.show();
        mainWindow.focus();
      }
    });
  } catch (e) {
    console.log('Tray setup skipped:', e.message);
  }
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  try {
    globalShortcut.register('CommandOrControl+Alt+V', () => {
      if (mainWindow) {
        if (mainWindow.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow.show();
          mainWindow.focus();
        }
      }
    });
  } catch (e) {}

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (monitorInterval) clearInterval(monitorInterval);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC handlers
ipcMain.handle('clipboard:getHistory', async () => {
  return loadSavedHistory();
});

ipcMain.handle('clipboard:saveHistory', async (_e, items) => {
  return saveHistoryToDisk(items);
});

ipcMain.handle('clipboard:writeText', async (_e, text) => {
  lastCopiedText = text;
  clipboard.writeText(text);
  return true;
});

ipcMain.handle('clipboard:writeImage', async (_e, dataUrl) => {
  try {
    const img = nativeImage.createFromDataURL(dataUrl);
    lastImageHash = crypto.createHash('md5').update(img.toBitmap()).digest('hex');
    clipboard.writeImage(img);
    return true;
  } catch (e) {
    return false;
  }
});

ipcMain.handle('clipboard:readCurrent', async () => {
  const text = clipboard.readText();
  if (text) {
    return { type: 'text', content: text };
  }
  const img = clipboard.readImage();
  if (img && !img.isEmpty()) {
    return { type: 'image', content: img.toDataURL(), width: img.getSize().width, height: img.getSize().height };
  }
  return null;
});

ipcMain.handle('clipboard:setMonitoring', async (_e, enabled) => {
  isMonitoring = Boolean(enabled);
  return isMonitoring;
});

ipcMain.handle('clipboard:getMonitoringStatus', async () => {
  return isMonitoring;
});

ipcMain.handle('clipboard:exportData', async (_e, { data, format }) => {
  if (!mainWindow) return { success: false };
  const ext = format === 'markdown' ? 'md' : format === 'txt' ? 'txt' : 'json';
  const res = await dialog.showSaveDialog(mainWindow, {
    title: '클립보드 데이터 내보내기',
    defaultPath: `dotori-clipboard-export.${ext}`,
    filters: [
      { name: format.toUpperCase(), extensions: [ext] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (!res.canceled && res.filePath) {
    fs.writeFileSync(res.filePath, data, 'utf8');
    return { success: true, path: res.filePath };
  }
  return { success: false, canceled: true };
});

ipcMain.handle('clipboard:importData', async () => {
  if (!mainWindow) return null;
  const res = await dialog.showOpenDialog(mainWindow, {
    title: '클립보드 데이터 가져오기',
    filters: [{ name: 'JSON Files', extensions: ['json'] }]
  });

  if (!res.canceled && res.filePaths && res.filePaths[0]) {
    try {
      const content = fs.readFileSync(res.filePaths[0], 'utf8');
      const parsed = JSON.parse(content);
      return { success: true, data: parsed };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
  return null;
});

ipcMain.handle('shell:openExternal', async (_e, url) => {
  return shell.openExternal(url);
});

ipcMain.handle('app:close', async () => {
  if (mainWindow) mainWindow.close();
});

ipcMain.handle('app:minimize', async () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('app:maximize', async () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  }
});
