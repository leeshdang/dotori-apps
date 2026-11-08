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

const { app, BrowserWindow, shell, session, desktopCapturer, ipcMain, clipboard, nativeImage } = require('electron');
const path = require('path');

let mainWindow;

// Native Clipboard & Window Management IPC Handlers
ipcMain.handle('dotori:write-clipboard', async (event, dataUrl) => {
  try {
    if (!dataUrl) return false;
    const img = nativeImage.createFromDataURL(dataUrl);
    clipboard.writeImage(img);
    return true;
  } catch (err) {
    console.error('Failed to write image to native clipboard:', err);
    return false;
  }
});

ipcMain.handle('dotori:read-clipboard', async () => {
  try {
    const img = clipboard.readImage();
    if (!img.isEmpty()) {
      return img.toDataURL();
    }
    return null;
  } catch (err) {
    return null;
  }
});

ipcMain.handle('dotori:hide-window', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.hide();
    return true;
  }
  return false;
});

ipcMain.handle('dotori:show-window', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.show();
    mainWindow.focus();
    return true;
  }
  return false;
});

ipcMain.handle('dotori:maximize-window', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.maximize();
    return true;
  }
  return false;
});

ipcMain.handle('dotori:unmaximize-window', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.unmaximize();
    return true;
  }
  return false;
});

ipcMain.handle('dotori:is-maximized', () => {
  return mainWindow && !mainWindow.isDestroyed() ? mainWindow.isMaximized() : false;
});

// [Dotori] Apply installer-selected language on first launch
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

function createWindow() {
  const iconPath = process.platform === 'win32'
    ? path.join(__dirname, '../build/icon.ico')
    : path.join(__dirname, '../public/icon.png');

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 980,
    minHeight: 680,
    title: 'Dotori Image Converter (DIC)',
    icon: iconPath,
    autoHideMenuBar: true,
    backgroundColor: '#090a10',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  // Enable getDisplayMedia request handler for high-resolution desktop screen capture
  session.defaultSession.setDisplayMediaRequestHandler((request, callback) => {
    desktopCapturer.getSources({ types: ['screen', 'window'] })
      .then((sources) => {
        const primaryScreen = sources.find(s => s.id.startsWith('screen:0')) 
          || sources.find(s => s.id.startsWith('screen')) 
          || sources[0];
        callback({ video: primaryScreen });
      })
      .catch((err) => {
        console.error('Error selecting screen source:', err);
        callback({});
      });
  });

  // Handle external link clicks safely in system browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  const indexPath = path.join(__dirname, '../dist/index.html');
  dotoriHookInstallLang(mainWindow, []);
  
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(indexPath);
  }
}

// Single instance lock
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    app.setAppUserModelId('com.dotori.imageconverter');
    createWindow();
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
