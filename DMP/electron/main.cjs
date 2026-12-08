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

const { app, BrowserWindow, shell, Tray, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

if (process.platform === 'win32') {
  app.setAppUserModelId('com.dotori.mp3player');
}

let mainWindow = null;
let tray = null;
let isQuitting = false;
let currentTrackTitle = '재생 중인 곡 없음';
let isPlaying = false;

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

function dotoriHookInstallLang(win, extraKeys) {
  win.webContents.on('did-finish-load', () => {
    let lang = null;
    try {
      lang = fs.readFileSync(path.join(process.resourcesPath, 'dotori-lang.txt'), 'utf8').trim();
    } catch (e) {
      return;
    }
    if (!/^(ko|en|ja|zh)$/.test(lang)) return;
    const keys = JSON.stringify(['dotori_lang'].concat(extraKeys || []));
    win.webContents
      .executeJavaScript(
        "(function(){try{if(localStorage.getItem('dotori_lang_installed')==='" +
          lang +
          "')return false;" +
          keys +
          ".forEach(function(k){localStorage.setItem(k,'" +
          lang +
          "')});" +
          "localStorage.setItem('dotori_lang_installed','" +
          lang +
          "');return true;}catch(e){return false;}})()"
      )
      .then((changed) => {
        if (changed) win.webContents.reload();
      })
      .catch(() => {});
  });
}

function updateTrayMenu() {
  if (!tray) return;

  const contextMenu = Menu.buildFromTemplate([
    {
      label: `🎵 ${currentTrackTitle.length > 25 ? currentTrackTitle.slice(0, 25) + '...' : currentTrackTitle}`,
      enabled: false,
    },
    { type: 'separator' },
    {
      label: isPlaying ? '⏸ 일시정지 (Pause)' : '▶ 재생 (Play)',
      click: () => {
        if (mainWindow) {
          mainWindow.webContents.send('tray-action', 'toggle-play');
        }
      },
    },
    {
      label: '⏮ 이전 곡 (Previous)',
      click: () => {
        if (mainWindow) {
          mainWindow.webContents.send('tray-action', 'prev');
        }
      },
    },
    {
      label: '⏭ 다음 곡 (Next)',
      click: () => {
        if (mainWindow) {
          mainWindow.webContents.send('tray-action', 'next');
        }
      },
    },
    { type: 'separator' },
    {
      label: '창 열기 (Open Window)',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    {
      label: '종료 (Quit)',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
  tray.setToolTip(`Dotori MP3 Player - ${currentTrackTitle}`);
}

function createTray() {
  if (tray) return;
  const iconPath = getIconPath();
  tray = new Tray(iconPath);

  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.focus();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });

  updateTrayMenu();
}

function createWindow() {
  const iconPath = getIconPath();

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 800,
    minHeight: 600,
    title: 'Dotori MP3 Player',
    icon: iconPath,
    autoHideMenuBar: true,
    backgroundColor: '#090a10',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  });

  dotoriHookInstallLang(mainWindow, []);
  mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // 사용자가 화면을 내리거나(최소화) 창 닫기를 누르면 트레이로 숨김
  mainWindow.on('minimize', (event) => {
    event.preventDefault();
    mainWindow.hide();
    if (tray) {
      tray.displayBalloon?.({
        title: 'Dotori MP3 Player',
        content: '백그라운드 트레이에서 음악이 계속 재생됩니다.',
      });
    }
  });

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      if (tray) {
        tray.displayBalloon?.({
          title: 'Dotori MP3 Player',
          content: '창이 닫혀도 시스템 트레이에서 계속 실행됩니다. 완전히 끄려면 트레이 메뉴의 [종료]를 누르세요.',
        });
      }
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  createTray();
}

// IPC Handlers
ipcMain.on('minimize-to-tray', () => {
  if (mainWindow) {
    mainWindow.hide();
  }
});

ipcMain.on('close-to-tray', () => {
  if (mainWindow) {
    mainWindow.hide();
  }
});

ipcMain.on('quit-app', () => {
  isQuitting = true;
  app.quit();
});

ipcMain.on('update-track-info', (_event, { title, playing }) => {
  if (title) currentTrackTitle = title;
  if (typeof playing === 'boolean') isPlaying = playing;
  updateTrayMenu();
});

ipcMain.handle('open-audio-files', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'MP3 오디오 파일 선택',
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Audio Files', extensions: ['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });
  if (result.canceled) return [];
  return result.filePaths;
});

ipcMain.handle('open-audio-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: '오디오 폴더 선택',
    properties: ['openDirectory'],
  });
  if (result.canceled || !result.filePaths.length) return [];
  const folder = result.filePaths[0];

  function getAudioFilesRecursive(dir) {
    let results = [];
    try {
      const list = fs.readdirSync(dir, { withFileTypes: true });
      for (const item of list) {
        const fullPath = path.join(dir, item.name);
        if (item.isDirectory()) {
          results = results.concat(getAudioFilesRecursive(fullPath));
        } else {
          const ext = path.extname(item.name).toLowerCase();
          if (['.mp3', '.wav', '.ogg', '.m4a', '.flac', '.aac'].includes(ext)) {
            results.push(fullPath);
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
    return results;
  }

  return getAudioFilesRecursive(folder);
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show();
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
    // 트레이가 있으면 창이 다 닫혀도 유지, isQuitting 시만 종료
    if (isQuitting) {
      app.quit();
    }
  }
});

app.on('before-quit', () => {
  isQuitting = true;
});
