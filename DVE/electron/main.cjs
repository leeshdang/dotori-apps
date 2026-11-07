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

const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const fs = require('fs');

// Set Application User Model ID for Windows Taskbar grouping and official Dotori icon display
if (process.platform === 'win32') {
  app.setAppUserModelId('com.dotori.videoeditor');
}

let mainWindow;

function getIconPath() {
  const appRoot = app.getAppPath();
  const isWin = process.platform === 'win32';
  const candidates = isWin
    ? [
        path.join(appRoot, 'build', 'icon.ico'),
        path.join(appRoot, 'build', 'icon.png'),
        path.join(__dirname, '../build/icon.ico'),
        path.join(__dirname, '../build/icon.png'),
      ]
    : [
        path.join(appRoot, 'build', 'icon.png'),
        path.join(appRoot, 'build', 'icon.ico'),
        path.join(__dirname, '../build/icon.png'),
        path.join(__dirname, '../build/icon.ico'),
      ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return path.join(__dirname, '../build/icon.png');
}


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

function createWindow() {
  const iconPath = getIconPath();

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 900,
    minHeight: 600,
    title: 'Dotori Video Editor',
    icon: iconPath,
    autoHideMenuBar: true,
    backgroundColor: '#090a10',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  // Load the built local dist/index.html
  dotoriHookInstallLang(mainWindow, []);
  mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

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
    createWindow();
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
