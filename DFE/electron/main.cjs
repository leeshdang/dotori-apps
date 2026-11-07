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

const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execSync, spawn } = require('child_process');

// Enforce Dotori branding standard: AppUserModelId prevents generic Electron icon in taskbar
app.setAppUserModelId('com.dotori.fileexplorer');

let mainWindow = null;
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function getWindowsDrives() {
  try {
    const stdout = execSync('powershell -NoProfile -Command "Get-PSDrive -PSProvider FileSystem | Select-Object -ExpandProperty Root"').toString();
    const lines = stdout.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (lines.length > 0) return lines;
  } catch (e) {}

  const drives = [];
  for (const letter of ['C', 'D', 'E', 'F', 'G']) {
    try {
      if (fs.existsSync(`${letter}:\\`)) drives.push(`${letter}:\\`);
    } catch {}
  }
  return drives.length > 0 ? drives : ['C:\\'];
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
    title: 'Dotori File Explorer (DFE)',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false // allow local media preview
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
}

// IPC Handlers
ipcMain.handle('fs:getDrives', async () => {
  return getWindowsDrives();
});

ipcMain.handle('fs:listDir', async (_event, targetDir) => {
  try {
    const dir = targetDir || process.cwd();
    if (!fs.existsSync(dir)) throw new Error('Directory does not exist');

    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const items = entries.map(entry => {
      const fullPath = path.join(dir, entry.name);
      let size = 0;
      let mtime = '';
      let ctime = '';
      let isDirectory = false;
      let isFile = false;
      let ext = '';

      try {
        const stat = fs.statSync(fullPath);
        isDirectory = stat.isDirectory();
        isFile = stat.isFile();
        size = stat.size;
        mtime = stat.mtime.toISOString();
        ctime = stat.birthtime.toISOString();
        ext = isFile ? path.extname(entry.name).toLowerCase() : '';
      } catch (e) {
        isDirectory = entry.isDirectory();
        isFile = entry.isFile();
        ext = isFile ? path.extname(entry.name).toLowerCase() : '';
      }

      return {
        name: entry.name,
        path: fullPath,
        isDirectory,
        isFile,
        size,
        mtime,
        ctime,
        ext
      };
    });

    return { dir, items };
  } catch (err) {
    return { dir: targetDir, items: [], error: err.message };
  }
});

ipcMain.handle('fs:readFileText', async (_event, filePath) => {
  try {
    const stat = fs.statSync(filePath);
    const MAX_SIZE = 5 * 1024 * 1024;
    if (stat.size > MAX_SIZE) {
      const buffer = Buffer.alloc(100 * 1024);
      const fd = fs.openSync(filePath, 'r');
      fs.readSync(fd, buffer, 0, buffer.length, 0);
      fs.closeSync(fd);
      return { content: buffer.toString('utf8'), truncated: true, totalSize: stat.size };
    }
    const content = fs.readFileSync(filePath, 'utf8');
    return { content, truncated: false, totalSize: stat.size };
  } catch (err) {
    return { error: err.message };
  }
});

ipcMain.handle('fs:batchRename', async (_event, operations) => {
  const results = [];
  const undoOperations = [];
  for (const op of operations) {
    try {
      if (fs.existsSync(op.oldPath)) {
        fs.renameSync(op.oldPath, op.newPath);
        results.push({ success: true, oldPath: op.oldPath, newPath: op.newPath });
        undoOperations.push({ oldPath: op.newPath, newPath: op.oldPath });
      } else {
        results.push({ success: false, oldPath: op.oldPath, error: 'Not found' });
      }
    } catch (err) {
      results.push({ success: false, oldPath: op.oldPath, error: err.message });
    }
  }
  return { results, undoOperations };
});

ipcMain.handle('fs:scanDuplicates', async (_event, options = {}) => {
  const searchDir = options.dir || process.cwd();
  const minSizeBytes = options.minSizeBytes || 1;
  const extensions = options.extensions || [];
  const allFiles = [];

  function scanFolder(dir, depth = 0) {
    if (depth > 8) return;
    try {
      const list = fs.readdirSync(dir, { withFileTypes: true });
      for (const item of list) {
        const full = path.join(dir, item.name);
        if (item.isDirectory()) {
          if (!['node_modules', '.git', '$RECYCLE.BIN', 'System Volume Information'].includes(item.name)) {
            scanFolder(full, depth + 1);
          }
        } else if (item.isFile()) {
          try {
            const stat = fs.statSync(full);
            if (stat.size >= minSizeBytes) {
              const ext = path.extname(item.name).toLowerCase();
              if (extensions.length === 0 || extensions.includes(ext)) {
                allFiles.push({ path: full, name: item.name, size: stat.size, mtime: stat.mtime.toISOString() });
              }
            }
          } catch {}
        }
      }
    } catch {}
  }

  scanFolder(searchDir);

  const sizeMap = {};
  for (const f of allFiles) {
    if (!sizeMap[f.size]) sizeMap[f.size] = [];
    sizeMap[f.size].push(f);
  }

  const duplicateGroups = [];
  for (const [sizeStr, files] of Object.entries(sizeMap)) {
    if (files.length > 1) {
      const hashMap = {};
      for (const f of files) {
        try {
          const fileBuf = fs.readFileSync(f.path);
          const hash = crypto.createHash('md5').update(fileBuf).digest('hex');
          if (!hashMap[hash]) hashMap[hash] = [];
          hashMap[hash].push(f);
        } catch {}
      }

      for (const [hash, matchingFiles] of Object.entries(hashMap)) {
        if (matchingFiles.length > 1) {
          duplicateGroups.push({
            hash,
            size: Number(sizeStr),
            files: matchingFiles
          });
        }
      }
    }
  }

  return { scannedCount: allFiles.length, duplicateGroupsCount: duplicateGroups.length, duplicateGroups };
});

ipcMain.handle('fs:deleteFiles', async (_event, paths, permanent = false) => {
  const results = [];
  for (const p of paths) {
    try {
      if (fs.existsSync(p)) {
        const stat = fs.statSync(p);
        if (stat.isDirectory()) {
          fs.rmSync(p, { recursive: true, force: true });
        } else {
          fs.unlinkSync(p);
        }
        results.push({ path: p, success: true });
      } else {
        results.push({ path: p, success: false, error: 'Not found' });
      }
    } catch (e) {
      results.push({ path: p, success: false, error: e.message });
    }
  }
  return { results };
});

ipcMain.handle('fs:calculateHash', async (_event, filePath) => {
  const fileBuffer = fs.readFileSync(filePath);
  const md5 = crypto.createHash('md5').update(fileBuffer).digest('hex');
  const sha1 = crypto.createHash('sha1').update(fileBuffer).digest('hex');
  const sha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex');
  return { md5, sha1, sha256 };
});

ipcMain.handle('fs:getDiskUsage', async (_event, targetDir) => {
  const dir = targetDir || process.cwd();
  if (!fs.existsSync(dir)) throw new Error('Not found');

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const items = [];

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    let totalBytes = 0;
    let fileCount = 0;

    if (entry.isDirectory()) {
      const getDirSize = (d, depth = 0) => {
        if (depth > 4) return { bytes: 0, count: 0 };
        let b = 0, c = 0;
        try {
          const subEntries = fs.readdirSync(d, { withFileTypes: true });
          for (const sub of subEntries) {
            const subPath = path.join(d, sub.name);
            if (sub.isDirectory()) {
              const res = getDirSize(subPath, depth + 1);
              b += res.bytes;
              c += res.count;
            } else {
              try {
                b += fs.statSync(subPath).size;
                c += 1;
              } catch {}
            }
          }
        } catch {}
        return { bytes: b, count: c };
      };
      const calc = getDirSize(full);
      totalBytes = calc.bytes;
      fileCount = calc.count;
    } else {
      try {
        totalBytes = fs.statSync(full).size;
        fileCount = 1;
      } catch {}
    }

    items.push({
      name: entry.name,
      path: full,
      isDirectory: entry.isDirectory(),
      size: totalBytes,
      fileCount
    });
  }

  items.sort((a, b) => b.size - a.size);
  const totalFolderSize = items.reduce((acc, curr) => acc + curr.size, 0);
  return { targetDir: dir, totalFolderSize, items };
});

ipcMain.handle('fs:shredFile', async (_event, filePath) => {
  const stat = fs.statSync(filePath);
  if (stat.isFile()) {
    const zeroBuffer = Buffer.alloc(Math.min(stat.size, 1024 * 1024));
    const fd = fs.openSync(filePath, 'r+');
    let written = 0;
    while (written < stat.size) {
      const toWrite = Math.min(zeroBuffer.length, stat.size - written);
      fs.writeSync(fd, zeroBuffer, 0, toWrite, written);
      written += toWrite;
    }
    fs.closeSync(fd);
    fs.unlinkSync(filePath);
  }
  return { success: true, path: filePath };
});

ipcMain.handle('fs:openExternal', async (_event, targetPath, selectInExplorer = false) => {
  if (selectInExplorer) {
    shell.showItemInFolder(targetPath);
  } else {
    shell.openPath(targetPath);
  }
  return { success: true };
});

ipcMain.handle('fs:mkdir', async (_event, dirPath) => {
  fs.mkdirSync(dirPath, { recursive: true });
  return { success: true, path: dirPath };
});

ipcMain.handle('dialog:selectFolder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('app:close', () => {
  app.quit();
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
