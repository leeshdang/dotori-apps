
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
    ).then((changed) => { if (changed) win.webContents.reload(); }).catch(() => { });
  });
}

const { app, BrowserWindow, shell, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn, execSync } = require('child_process');

let mainWindow = null;
let currentChildProcess = null;

// Determine 7z.exe path
function get7zPath() {
  // 1. 패키징된 환경: process.resourcesPath 아래 실제 바이너리 사용 (절대 asar 내부 금지)
  if (app.isPackaged) {
    const packagedPath = path.join(process.resourcesPath, 'bin', '7z.exe');
    if (fs.existsSync(packagedPath)) return packagedPath;

    const unpackedPath = path.join(process.resourcesPath, 'app.asar.unpacked', 'bin', '7z.exe');
    if (fs.existsSync(unpackedPath)) return unpackedPath;
  }

  // 2. 개발 환경: 프로젝트 루트의 bin/7z.exe
  const appPath = app.getAppPath();
  const devPath = path.join(appPath, 'bin', '7z.exe');
  if (fs.existsSync(devPath) && !devPath.includes('app.asar')) return devPath;

  const relPath = path.join(__dirname, '..', 'bin', '7z.exe');
  if (fs.existsSync(relPath) && !relPath.includes('app.asar')) return relPath;

  // 3. 7-Zip 시스템 설치 경로
  const sysPath = 'C:\\Program Files\\7-Zip\\7z.exe';
  if (fs.existsSync(sysPath)) return sysPath;

  return '7z.exe';
}

function cleanPath(p) {
  if (!p || typeof p !== 'string') return '';
  let s = p.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

function isValidTarget(p) {
  if (!p || typeof p !== 'string') return false;
  const s = cleanPath(p);
  if (!s) return false;
  if (s.startsWith('-')) return false; // 플래그 제외 (--allow-file-access-from-files 등)
  try {
    return fs.existsSync(s);
  } catch {
    return false;
  }
}

// Check initial CLI arguments
function parseCommandLineArgs(argv) {
  const result = {
    mode: 'normal', // 'normal' | 'compress' | 'quick-zip' | 'quick-7z' | 'extract' | 'extract-here' | 'extract-to-folder' | 'open'
    targets: []
  };

  if (!argv || argv.length <= 1) return result;

  const rawArgs = argv.slice(1);
  const modeCommands = [
    '--compress',
    '--quick-zip',
    '--quick-7z',
    '--extract',
    '--extract-here',
    '--extract-to-folder'
  ];

  let detectedMode = null;
  const validTargets = [];

  for (let i = 0; i < rawArgs.length; i++) {
    const arg = rawArgs[i];
    if (modeCommands.includes(arg)) {
      detectedMode = arg.replace(/^--/, '');
    } else if (isValidTarget(arg)) {
      validTargets.push(cleanPath(arg));
    }
  }

  if (validTargets.length > 0) {
    result.targets = Array.from(new Set(validTargets));
    if (detectedMode) {
      result.mode = detectedMode;
    } else {
      const ext = path.extname(result.targets[0]).toLowerCase();
      const archiveExts = ['.zip', '.7z', '.rar', '.tar', '.gz', '.tgz', '.bz2', '.tbz2', '.xz', '.txz', '.iso', '.cab', '.wim', '.alz', '.egg', '.z', '.001'];
      if (archiveExts.includes(ext) || result.targets[0].endsWith('.tar.gz') || result.targets[0].endsWith('.tar.bz2')) {
        result.mode = 'open';
      } else {
        result.mode = 'compress';
      }
    }
  }

  return result;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1240,
    height: 840,
    minWidth: 980,
    minHeight: 620,
    title: '도토리집 - Dotori Zip (DZP)',
    icon: path.join(__dirname, '../public/icon.png'),
    autoHideMenuBar: true,
    backgroundColor: '#090a10',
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

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    const indexPath = path.join(__dirname, '../dist/index.html');
    dotoriHookInstallLang(mainWindow);
    mainWindow.loadFile(indexPath);
  }

  mainWindow.webContents.once('did-finish-load', () => {
    const cliInfo = parseCommandLineArgs(process.argv);
    if (cliInfo.targets.length > 0) {
      mainWindow.webContents.send('cli:action', cliInfo);
    }
  });
}

// Single instance lock
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (event, argv) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();

      const cliInfo = parseCommandLineArgs(argv);
      if (cliInfo.targets.length > 0) {
        mainWindow.webContents.send('cli:action', cliInfo);
      }
    }
  });

  app.whenReady().then(() => {
    app.setAppUserModelId('com.dotori.zip');
    createWindow();
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// ================= IPC HANDLERS =================

// 1. File & Folder Picker
ipcMain.handle('dialog:open-files', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: '압축할 파일 또는 열기',
    properties: ['openFile', 'multiSelections'],
  });
  return res.filePaths;
});

ipcMain.handle('dialog:open-folder', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: '압축할 폴더 선택',
    properties: ['openDirectory'],
  });
  return res.filePaths;
});

ipcMain.handle('dialog:save-archive', async (event, { defaultName, ext }) => {
  const res = await dialog.showSaveDialog(mainWindow, {
    title: '압축 파일 저장 위치 지정',
    defaultPath: defaultName || `Archive.${ext || 'zip'}`,
    filters: [
      { name: '압축 파일', extensions: [ext || 'zip', '7z', 'tar'] },
      { name: '모든 파일', extensions: ['*'] }
    ]
  });
  return res.filePath;
});

ipcMain.handle('dialog:select-extract-dir', async (event, defaultPath) => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: '압축을 풀 대상 폴더 선택',
    defaultPath: defaultPath || undefined,
    properties: ['openDirectory', 'createDirectory']
  });
  if (res.canceled || !res.filePaths.length) return null;
  return res.filePaths[0];
});

// 2. Open Archive and List items
ipcMain.handle('archive:list', async (event, archivePath, password = '') => {
  return new Promise((resolve, reject) => {
    const bin7z = get7zPath();
    if (!fs.existsSync(archivePath)) {
      return reject(new Error('파일이 존재하지 않습니다: ' + archivePath));
    }

    const args = ['l', '-slt', '-sccUTF-8'];
    if (password) args.push(`-p${password}`);
    args.push('--');
    args.push(archivePath);
    const proc = spawn(bin7z, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdoutData = '';
    let stderrData = '';

    proc.stdout.on('data', chunk => { stdoutData += chunk.toString('utf8'); });
    proc.stderr.on('data', chunk => { stderrData += chunk.toString('utf8'); });

    proc.on('close', code => {
      if (code !== 0 && !stdoutData.includes('Path = ')) {
        return reject(new Error(stderrData || '아카이브 목록을 읽는 데 실패했습니다. 암호가 걸려있거나 손상된 파일일 수 있습니다.'));
      }

      // Parse 7z -slt output
      const items = [];
      const blocks = stdoutData.split(/\r?\n\r?\n/);
      let archiveInfo = {
        path: archivePath,
        size: fs.statSync(archivePath).size,
        type: 'Unknown',
        totalFiles: 0,
        totalSize: 0,
        totalPackedSize: 0,
      };

      for (const block of blocks) {
        if (!block.trim()) continue;
        const lines = block.split(/\r?\n/);
        const item = {};
        for (const line of lines) {
          const idx = line.indexOf(' = ');
          if (idx !== -1) {
            const k = line.substring(0, idx).trim();
            const v = line.substring(idx + 3).trim();
            item[k] = v;
          }
        }

        if (item.Type && !archiveInfo.type) {
          archiveInfo.type = item.Type;
        }

        if (item.Path && item.Path !== archivePath) {
          const isDir = item.Folder === '+' || item.Attributes?.includes('D') || item.Path.endsWith('\\') || item.Path.endsWith('/');
          const normPath = item.Path.replace(/\\/g, '/').replace(/\/+$/, '');
          const size = parseInt(item.Size || '0', 10);
          const packedSize = parseInt(item.PackedSize || '0', 10);

          items.push({
            path: normPath,
            name: path.posix.basename(normPath),
            isDir,
            size,
            packedSize,
            modified: item.Modified || '',
            attributes: item.Attributes || '',
            crc: item.CRC || '',
            encrypted: item.Encrypted === '+'
          });

          if (!isDir) {
            archiveInfo.totalFiles++;
            archiveInfo.totalSize += size;
            archiveInfo.totalPackedSize += packedSize;
          }
        }
      }

      resolve({ info: archiveInfo, items });
    });

    proc.on('error', err => reject(err));
  });
});

// 3. Compress files
ipcMain.handle('archive:compress', async (event, options) => {
  const {
    targetPath,
    sourcePaths,
    format = 'zip',
    compressionLevel = 5,
    splitSize = 'none',
    password = '',
    encryptionMethod = 'aes256',
    encryptHeader = false,
    cpuThreads = 0,
  } = options;

  return new Promise((resolve, reject) => {
    const bin7z = get7zPath();
    if (!fs.existsSync(bin7z)) {
      return reject(new Error(`7-Zip 엔진을 찾을 수 없습니다: ${bin7z}`));
    }

    // 타겟 디렉터리 자동 생성
    try {
      const targetDir = path.dirname(targetPath);
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
    } catch (e) {
      console.warn('Target dir create warning:', e);
    }

    // 대상 파일 목록 필터링 (플래그 제외, 실제 존재하는 파일만)
    const cleanSources = (sourcePaths || [])
      .map(s => cleanPath(s))
      .filter(s => s && !s.startsWith('-') && fs.existsSync(s));

    if (cleanSources.length === 0) {
      return reject(new Error('압축할 대상 파일이 유효하지 않거나 존재하지 않습니다.'));
    }

    // UTF-8 임시 listfile 작성 (공백, 한글, 특수문자, 대량 파일 완벽 지원)
    const tempDir = os.tmpdir();
    const listFilePath = path.join(tempDir, `dzp_list_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.txt`);
    try {
      fs.writeFileSync(listFilePath, cleanSources.join('\r\n'), 'utf8');
    } catch (err) {
      return reject(new Error('임시 파일 목록 생성 실패: ' + err.message));
    }

    const args = ['a', '-bsp1', '-sccUTF-8', '-scsUTF-8', '-y'];

    // Format & compression level
    args.push(`-t${format}`);
    args.push(`-mx=${compressionLevel}`);

    // Multithreading
    if (cpuThreads > 0) {
      args.push(`-mmt=${cpuThreads}`);
    } else {
      args.push('-mmt=on');
    }

    // Split volume (e.g. 10m, 100m, 4700m)
    if (splitSize && splitSize !== 'none') {
      args.push(`-v${splitSize}`);
    }

    // Password & Header encryption
    if (password) {
      args.push(`-p${password}`);
      if (format === 'zip') {
        args.push(encryptionMethod === 'zipcrypto' ? '-mem=ZipCrypto' : '-mem=AES256');
      }
      if (format === '7z' && encryptHeader) {
        args.push('-mhe=on');
      }
    }

    // Output target
    args.push(targetPath);

    // Sources via UTF-8 List file
    args.push(`@${listFilePath}`);

    const proc = spawn(bin7z, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    currentChildProcess = proc;

    let lastProgress = 0;

    proc.stdout.on('data', chunk => {
      const text = chunk.toString('utf8');
      // 7z -bsp1 emits progress like: " 45% 123 + filename"
      const match = text.match(/([0-9]{1,3})%/);
      if (match) {
        const percent = parseInt(match[1], 10);
        if (percent !== lastProgress) {
          lastProgress = percent;
          mainWindow?.webContents.send('archive:progress', {
            percent,
            raw: text.trim()
          });
        }
      }
    });

    let stderrMsg = '';
    proc.stderr.on('data', chunk => { stderrMsg += chunk.toString('utf8'); });

    const cleanup = () => {
      try { if (fs.existsSync(listFilePath)) fs.unlinkSync(listFilePath); } catch { }
    };

    proc.on('close', code => {
      currentChildProcess = null;
      cleanup();
      if (code === 0) {
        resolve({ success: true, targetPath });
      } else {
        reject(new Error(stderrMsg || `압축 중 오류가 발생했습니다. (Code: ${code})`));
      }
    });

    proc.on('error', err => {
      currentChildProcess = null;
      cleanup();
      reject(err);
    });
  });
});

// 4. Extract archive
ipcMain.handle('archive:extract', async (event, options) => {
  const {
    archivePath,
    outputDir,
    password = '',
    overwriteMode = 'overwrite' // overwrite | skip | rename
  } = options;

  return new Promise((resolve, reject) => {
    const bin7z = get7zPath();
    const args = ['x', '-bsp1', '-sccUTF-8', '-y'];

    // Overwrite mode
    if (overwriteMode === 'skip') {
      args.push('-aos');
    } else if (overwriteMode === 'rename') {
      args.push('-aou');
    } else {
      args.push('-aoa');
    }

    // Password
    if (password) {
      args.push(`-p${password}`);
    }

    // Output dir
    args.push(`-o${outputDir}`);

    // Multithreading
    args.push('-mmt=on');

    // Archive path
    args.push('--');
    args.push(archivePath);

    const proc = spawn(bin7z, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    currentChildProcess = proc;

    let lastProgress = 0;

    proc.stdout.on('data', chunk => {
      const text = chunk.toString('utf8');
      const match = text.match(/([0-9]{1,3})%/);
      if (match) {
        const percent = parseInt(match[1], 10);
        if (percent !== lastProgress) {
          lastProgress = percent;
          mainWindow?.webContents.send('archive:progress', {
            percent,
            raw: text.trim()
          });
        }
      }
    });

    let stderrMsg = '';
    proc.stderr.on('data', chunk => { stderrMsg += chunk.toString('utf8'); });

    proc.on('close', code => {
      currentChildProcess = null;
      if (code === 0) {
        resolve({ success: true, outputDir });
      } else {
        reject(new Error(stderrMsg || `압축 풀기 중 오류가 발생했습니다. (Code: ${code})`));
      }
    });

    proc.on('error', err => {
      currentChildProcess = null;
      reject(err);
    });
  });
});

// 5. Cancel current operation
ipcMain.handle('archive:cancel', async () => {
  if (currentChildProcess) {
    try {
      currentChildProcess.kill('SIGKILL');
      currentChildProcess = null;
      return true;
    } catch {
      return false;
    }
  }
  return false;
});

// 6. Test archive integrity
ipcMain.handle('archive:test', async (event, archivePath, password = '') => {
  return new Promise((resolve, reject) => {
    const bin7z = get7zPath();
    const args = ['t', '-sccUTF-8', '-y'];
    if (password) args.push(`-p${password}`);
    args.push('--');
    args.push(archivePath);

    const proc = spawn(bin7z, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', chunk => { stdout += chunk.toString('utf8'); });
    proc.stderr.on('data', chunk => { stderr += chunk.toString('utf8'); });

    proc.on('close', code => {
      if (code === 0) {
        resolve({ success: true, message: '아카이브 무결성 검사 완료: 오류가 발견되지 않았습니다.' });
      } else {
        reject(new Error(stderr || stdout || '무결성 검사 실패'));
      }
    });
  });
});

const BLOCKED_PREVIEW_EXTS = new Set([
  '.exe', '.bat', '.cmd', '.com', '.msi', '.msp', '.ps1', '.psm1', '.vbs', '.vbe',
  '.js', '.jse', '.wsf', '.wsh', '.scr', '.pif', '.hta', '.lnk', '.reg', '.dll',
  '.cpl', '.jar', '.inf', '.msc', '.vb', '.vba'
]);

// 7. Preview a specific file inside archive
ipcMain.handle('archive:preview-file', async (event, { archivePath, itemPath, password = '' }) => {
  const itemExt = path.extname(itemPath || '').toLowerCase();
  if (itemExt && BLOCKED_PREVIEW_EXTS.has(itemExt)) {
    throw new Error(`보안상 실행 파일 또는 스크립트(${itemExt})는 미리보기로 바로 실행할 수 없습니다. 압축을 푼 뒤 안전한지 확인하고 실행해 주세요.`);
  }

  const tempDir = path.join(os.tmpdir(), 'dotorizip_preview', Date.now().toString());
  fs.mkdirSync(tempDir, { recursive: true });

  const bin7z = get7zPath();
  const args = ['e', '-y', '-sccUTF-8', `-o${tempDir}`];
  if (password) args.push(`-p${password}`);
  args.push('--');
  args.push(archivePath);
  args.push(itemPath);

  return new Promise((resolve, reject) => {
    const proc = spawn(bin7z, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    proc.on('close', code => {
      if (code === 0) {
        const extractedFile = path.join(tempDir, path.basename(itemPath));
        if (fs.existsSync(extractedFile)) {
          shell.openPath(extractedFile);
          resolve({ success: true, path: extractedFile });
        } else {
          reject(new Error('추출된 파일을 찾을 수 없습니다.'));
        }
      } else {
        reject(new Error('미리보기 추출 실패'));
      }
    });
  });
});

app.on('before-quit', () => {
  try {
    const previewRoot = path.join(os.tmpdir(), 'dotorizip_preview');
    if (fs.existsSync(previewRoot)) fs.rmSync(previewRoot, { recursive: true, force: true });
  } catch {}
});

// 8. Open folder in Explorer
ipcMain.handle('shell:open-folder', async (event, targetPath) => {
  if (fs.existsSync(targetPath)) {
    if (fs.statSync(targetPath).isDirectory()) {
      shell.openPath(targetPath);
    } else {
      shell.showItemInFolder(targetPath);
    }
    return true;
  }
  return false;
});

// 9. Windows Registry Context Menu Registration
ipcMain.handle('reg:check-status', async () => {
  try {
    const res = execSync('reg query "HKCU\\Software\\Classes\\*\\shell\\DotoriZip.Compress" /ve', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
    return res.includes('도토리집');
  } catch {
    return false;
  }
});

ipcMain.handle('reg:install', async () => {
  try {
    const exePath = app.getPath('exe');
    const iconPath = path.join(path.dirname(exePath), 'build', 'icon.ico');
    const iconArg = fs.existsSync(iconPath) ? ` /d "${iconPath}"` : '';

    // Helper command runner
    const runReg = (cmd) => execSync(cmd, { stdio: 'ignore' });

    // 1. Files (*) context menu
    runReg(`reg add "HKCU\\Software\\Classes\\*\\shell\\DotoriZip.Compress" /ve /d "도토리집으로 압축하기(&A)..." /f`);
    runReg(`reg add "HKCU\\Software\\Classes\\*\\shell\\DotoriZip.Compress" /v "Icon" /d "${exePath}" /f`);
    runReg(`reg add "HKCU\\Software\\Classes\\*\\shell\\DotoriZip.Compress\\command" /ve /d "\\"${exePath}\\" --compress \\"%1\\"" /f`);

    runReg(`reg add "HKCU\\Software\\Classes\\*\\shell\\DotoriZip.QuickZip" /ve /d "도토리집으로 \\"%1.zip\\" 압축" /f`);
    runReg(`reg add "HKCU\\Software\\Classes\\*\\shell\\DotoriZip.QuickZip" /v "Icon" /d "${exePath}" /f`);
    runReg(`reg add "HKCU\\Software\\Classes\\*\\shell\\DotoriZip.QuickZip\\command" /ve /d "\\"${exePath}\\" --quick-zip \\"%1\\"" /f`);

    // 2. Directory context menu
    runReg(`reg add "HKCU\\Software\\Classes\\Directory\\shell\\DotoriZip.Compress" /ve /d "도토리집으로 압축하기(&A)..." /f`);
    runReg(`reg add "HKCU\\Software\\Classes\\Directory\\shell\\DotoriZip.Compress" /v "Icon" /d "${exePath}" /f`);
    runReg(`reg add "HKCU\\Software\\Classes\\Directory\\shell\\DotoriZip.Compress\\command" /ve /d "\\"${exePath}\\" --compress \\"%1\\"" /f`);

    runReg(`reg add "HKCU\\Software\\Classes\\Directory\\shell\\DotoriZip.QuickZip" /ve /d "도토리집으로 \\"%1.zip\\" 압축" /f`);
    runReg(`reg add "HKCU\\Software\\Classes\\Directory\\shell\\DotoriZip.QuickZip" /v "Icon" /d "${exePath}" /f`);
    runReg(`reg add "HKCU\\Software\\Classes\\Directory\\shell\\DotoriZip.QuickZip\\command" /ve /d "\\"${exePath}\\" --quick-zip \\"%1\\"" /f`);

    // 3. Supported Archive Extensions extraction context menu
    const exts = ['.zip', '.7z', '.rar', '.tar', '.gz', '.tgz', '.bz2', '.tbz2', '.xz', '.iso', '.cab', '.wim', '.alz', '.egg', '.001'];
    for (const ext of exts) {
      const baseKey = `HKCU\\Software\\Classes\\SystemFileAssociations\\${ext}\\shell`;
      runReg(`reg add "${baseKey}\\DotoriZip.Extract" /ve /d "도토리집으로 압축풀기(&E)..." /f`);
      runReg(`reg add "${baseKey}\\DotoriZip.Extract" /v "Icon" /d "${exePath}" /f`);
      runReg(`reg add "${baseKey}\\DotoriZip.Extract\\command" /ve /d "\\"${exePath}\\" --extract \\"%1\\"" /f`);

      runReg(`reg add "${baseKey}\\DotoriZip.ExtractHere" /ve /d "여기에 압축풀기(&H)" /f`);
      runReg(`reg add "${baseKey}\\DotoriZip.ExtractHere" /v "Icon" /d "${exePath}" /f`);
      runReg(`reg add "${baseKey}\\DotoriZip.ExtractHere\\command" /ve /d "\\"${exePath}\\" --extract-here \\"%1\\"" /f`);

      runReg(`reg add "${baseKey}\\DotoriZip.ExtractToFolder" /ve /d "각각의 폴더에 압축풀기(&F)" /f`);
      runReg(`reg add "${baseKey}\\DotoriZip.ExtractToFolder" /v "Icon" /d "${exePath}" /f`);
      runReg(`reg add "${baseKey}\\DotoriZip.ExtractToFolder\\command" /ve /d "\\"${exePath}\\" --extract-to-folder \\"%1\\"" /f`);
    }

    return true;
  } catch (err) {
    console.error('Registry install failed:', err);
    return false;
  }
});

ipcMain.handle('reg:uninstall', async () => {
  try {
    const runReg = (cmd) => {
      try { execSync(cmd, { stdio: 'ignore' }); } catch { }
    };

    runReg('reg delete "HKCU\\Software\\Classes\\*\\shell\\DotoriZip.Compress" /f');
    runReg('reg delete "HKCU\\Software\\Classes\\*\\shell\\DotoriZip.QuickZip" /f');
    runReg('reg delete "HKCU\\Software\\Classes\\Directory\\shell\\DotoriZip.Compress" /f');
    runReg('reg delete "HKCU\\Software\\Classes\\Directory\\shell\\DotoriZip.QuickZip" /f');

    const exts = ['.zip', '.7z', '.rar', '.tar', '.gz', '.tgz', '.bz2', '.tbz2', '.xz', '.iso', '.cab', '.wim', '.alz', '.egg', '.001'];
    for (const ext of exts) {
      const baseKey = `HKCU\\Software\\Classes\\SystemFileAssociations\\${ext}\\shell`;
      runReg(`reg delete "${baseKey}\\DotoriZip.Extract" /f`);
      runReg(`reg delete "${baseKey}\\DotoriZip.ExtractHere" /f`);
      runReg(`reg delete "${baseKey}\\DotoriZip.ExtractToFolder" /f`);
    }

    return true;
  } catch (err) {
    console.error('Registry uninstall failed:', err);
    return false;
  }
});

ipcMain.handle('app:get-system-info', () => {
  return {
    cpus: os.cpus().length,
    platform: process.platform,
    arch: process.arch,
    totalMem: os.totalmem(),
    freeMem: os.freemem(),
    version: app.getVersion()
  };
});
