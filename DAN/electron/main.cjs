const { app, BrowserWindow, shell, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let lastSavedDir = '';
let lastOpenedDir = '';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 960,
    minHeight: 620,
    title: '도토리 올노트 - Dotori All Note (DAN)',
    icon: path.join(__dirname, '../public/icon.png'),
    autoHideMenuBar: true,
    backgroundColor: '#f8fafc',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  const indexPath = path.join(__dirname, '../dist/index.html');
  mainWindow.loadFile(indexPath);
}

function parseWinFilterToElectron(filterStr) {
  if (!filterStr || typeof filterStr !== 'string') {
    return [{ name: 'All Files', extensions: ['*'] }];
  }
  const parts = filterStr.split('|');
  const out = [];
  for (let i = 0; i + 1 < parts.length; i += 2) {
    const name = parts[i].trim() || 'Files';
    const exts = parts[i + 1]
      .split(';')
      .map((s) => s.trim().replace(/^\*\./, '').replace(/^\*/, '*'))
      .filter(Boolean);
    if (exts.length > 0) {
      out.push({ name, extensions: exts });
    }
  }
  return out.length > 0 ? out : [{ name: 'All Files', extensions: ['*'] }];
}

ipcMain.handle('dan:save-file', async (_event, options = {}) => {
  try {
    const defaultName = path.basename(options.defaultName || 'document.hwpx');
    let dir = options.initialDirectory;
    if (!dir || !fs.existsSync(dir)) {
      dir = lastSavedDir && fs.existsSync(lastSavedDir)
        ? lastSavedDir
        : (lastOpenedDir && fs.existsSync(lastOpenedDir) ? lastOpenedDir : app.getPath('documents'));
    }

    const res = await dialog.showSaveDialog(mainWindow, {
      title: '다른 이름으로 저장',
      defaultPath: path.join(dir, defaultName),
      filters: parseWinFilterToElectron(options.filter),
    });

    if (res.canceled || !res.filePath) {
      return { cancelled: true };
    }

    const dataStr = options.data || '';
    if (dataStr.startsWith('data:') && dataStr.includes(',')) {
      const b64 = dataStr.slice(dataStr.indexOf(',') + 1);
      fs.writeFileSync(res.filePath, Buffer.from(b64, 'base64'));
    } else {
      fs.writeFileSync(res.filePath, dataStr, 'utf8');
    }

    lastSavedDir = path.dirname(res.filePath);
    return { success: true, filePath: res.filePath };
  } catch (err) {
    return { error: err.message || String(err) };
  }
});

ipcMain.handle('dan:open-file', async (_event, options = {}) => {
  try {
    let dir = options.initialDirectory;
    if (!dir || !fs.existsSync(dir)) {
      dir = lastSavedDir && fs.existsSync(lastSavedDir)
        ? lastSavedDir
        : (lastOpenedDir && fs.existsSync(lastOpenedDir) ? lastOpenedDir : app.getPath('documents'));
    }

    const res = await dialog.showOpenDialog(mainWindow, {
      title: options.title || '파일 열기',
      defaultPath: dir,
      filters: parseWinFilterToElectron(options.filter),
      properties: ['openFile'],
    });

    if (res.canceled || !res.filePaths || res.filePaths.length === 0) {
      return { cancelled: true };
    }

    const chosenPath = res.filePaths[0];
    const dirPath = path.dirname(chosenPath);
    lastOpenedDir = dirPath;
    const bytes = fs.readFileSync(chosenPath);
    const dataUrl = `data:application/octet-stream;base64,${bytes.toString('base64')}`;

    return {
      success: true,
      filePath: chosenPath,
      fileName: path.basename(chosenPath),
      directory: dirPath,
      data: dataUrl,
    };
  } catch (err) {
    return { error: err.message || String(err) };
  }
});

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
    app.setAppUserModelId('com.dotori.allnote');
    createWindow();
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
